import {
  buildNumericOptions,
  buildShuffledOptions,
  createSyntheticQuestion,
  fmt,
  texFrac,
  type SyntheticArshadQuestion,
} from './types';

/**
 * Generates exactly 180 authentic Engineering Mathematics & ODE questions
 * matching the official Sanjesh Code 1264 syllabus & trap patterns (18 archetypes × 10 instances).
 */
export function buildSyntheticMathBank(): SyntheticArshadQuestion[] {
  const qs: SyntheticArshadQuestion[] = [];
  let seq = 1;
  const nextId = () => `syn_math_${String(seq++).padStart(3, '0')}`;

  // 1. Taylor-expansion limit trap: lim_{x->0} (sin(ax) - ax) / (b x^3) = -a^3 / (6b) (10 Qs)
  const lim1Params = [
    [2, 1], [3, 2], [4, 3], [6, 4], [3, 1], [2, 3], [5, 2], [4, 1], [6, 5], [3, 4],
  ] as const;
  for (const [a, b] of lim1Params) {
    const id = nextId();
    const num = -(a * a * a);
    const den = 6 * b;
    const ans = `$${texFrac(num, den)}$`;
    const d1 = `$${texFrac(-num, den)}$`;
    const d2 = `$${texFrac(-(a * a), 2 * b)}$`;
    const d3 = `$${texFrac(num, 2 * b)}$`;
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_limit_taylor',
        patternFa: 'حد با بسط تیلور (تلهٔ علامت و فاکتوریل)',
        patternEn: 'Taylor expansion limit trap',
        difficulty: 2,
        lessonId: 'f12_a1',
        promptFa: `حاصل حد $\\lim_{x \\to 0} \\frac{\\sin(${a}x) - ${a}x}{${b === 1 ? '' : b}x^3}$ کدام است؟`,
        promptEn: `Evaluate $\\lim_{x \\to 0} \\frac{\\sin(${a}x) - ${a}x}{${b === 1 ? '' : b}x^3}$.`,
        ...opts,
        solutionFa: `با بسط مکلورن $\\sin(u) = u - \\frac{u^3}{6} + O(u^5)$ برای $u = ${a}x$ داریم: $\\sin(${a}x) - ${a}x \\sim -\\frac{(${a}x)^3}{6} = -\\frac{${a * a * a}x^3}{6}$. پس نسبت برابر $${texFrac(num, den)}$ است.`,
        solutionEn: `Using $\\sin(u) = u - u^3/6 + O(u^5)$ with $u=${a}x$, the numerator behaves as $-${a * a * a}x^3/6$, giving $${texFrac(num, den)}$.`,
        examTipFa: `در $\\sin(ax)-ax$ همیشه ضریب $x^3$ برابر $-a^3/6$ است؛ فراموش نکردن علامت منفی و $3!=6$ کلید تست است.`,
        examTipEn: `For $\\sin(ax)-ax$, remember the leading term is $-a^3 x^3 / 6$ (watch both the minus sign and $3!=6$).`,
      })
    );
  }

  // 2. Exponential limit 1^∞: lim_{x->∞} ((x + a)/(x - b))^(c x) = e^(c(a+b)) (10 Qs)
  const lim2Params = [
    [2, 1, 2], [3, 2, 1], [1, 4, 2], [4, 1, 3], [2, 3, 2],
    [5, 1, 1], [3, 4, 2], [1, 2, 4], [4, 3, 1], [2, 5, 2],
  ] as const;
  for (const [a, b, c] of lim2Params) {
    const id = nextId();
    const exp = c * (a + b);
    const ans = `$e^{${exp}}$`;
    const d1 = `$e^{${c * Math.abs(a - b) || c * a}}$`;
    const d2 = `$e^{${a + b}}$`;
    const d3 = `$e^{${-exp}}$`;
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_limit_exp',
        patternFa: 'حد ابهام $1^\\infty$',
        patternEn: 'Indeterminate 1^∞ limit',
        difficulty: 1,
        lessonId: 'f12_a1',
        promptFa: `حاصل حد $\\lim_{x \\to \\infty} \\left(\\frac{x + ${a}}{x - ${b}}\\right)^{${c === 1 ? '' : c}x}$ برابر با کدام گزینه است؟`,
        promptEn: `Compute $\\lim_{x \\to \\infty} \\left(\\frac{x + ${a}}{x - ${b}}\\right)^{${c === 1 ? '' : c}x}$.`,
        ...opts,
        solutionFa: `برای ابهام $1^\\infty$ داریم $\\exp\\left(\\lim_{x\\to\\infty} ${c === 1 ? '' : c}x\\left(\\frac{x+${a}}{x-${b}} - 1\\right)\\right) = \\exp\\left(\\lim_{x\\to\\infty} \\frac{${c}(${a + b})x}{x-${b}}\\right) = e^{${exp}}$.`,
        solutionEn: `For $1^\\infty$, $\\exp(\\lim ${c}x(\\frac{x+${a}}{x-${b}}-1)) = \\exp(${c}(${a}+${b})) = e^{${exp}}$.`,
        examTipFa: `در $\\left(\\frac{x+a}{x-b}\\right)^{cx}$ توان نهایی $e$ فوراً برابر $c(a+b)$ است.`,
        examTipEn: `For $((x+a)/(x-b))^{cx}$, the exponent of $e$ is immediately $c(a+b)$.`,
      })
    );
  }

  // 3. Parametric derivative d^2y/dx^2 or dy/dx at t = t0 (10 Qs)
  const paramDeriv = [
    [2, 3, 1], [3, 2, 2], [4, 1, 1], [2, 5, 2], [5, 2, 1],
    [3, 4, 1], [2, 4, 3], [6, 3, 1], [4, 3, 2], [3, 5, 2],
  ] as const;
  for (const [a, b, t0] of paramDeriv) {
    const id = nextId();
    // x = a t^2, y = b t^3 => dy/dx = (3b t^2)/(2a t) = (3b/(2a)) t; d2y/dx2 = (3b/(2a)) / (2a t) = 3b / (4 a^2 t)
    const num = 3 * b;
    const den = 4 * a * a * t0;
    const ans = `$${texFrac(num, den)}$`;
    const d1 = `$${texFrac(3 * b, 2 * a)}$`; // forgot to divide by dx/dt!
    const d2 = `$${texFrac(3 * b * t0, 2 * a)}$`; // computed dy/dx instead
    const d3 = `$${texFrac(6 * b * t0, 2 * a)}$`; // d2y/dt2 / d2x/dt2 trap
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_parametric_d2',
        patternFa: 'مشتق دوم پارامتری (تلهٔ تقسیم بر $dx/dt$)',
        patternEn: 'Second parametric derivative trap',
        difficulty: 2,
        lessonId: 'f12_a3',
        promptFa: `اگر منحنی به صورت پارامتری $x = ${a}t^2$ و $y = ${b}t^3$ تعریف شود، مقدار $\\frac{d^2y}{dx^2}$ در $t = ${t0}$ چقدر است؟`,
        promptEn: `Given $x = ${a}t^2$ and $y = ${b}t^3$, find $\\frac{d^2y}{dx^2}$ at $t = ${t0}$.`,
        ...opts,
        solutionFa: `$\\frac{dy}{dx} = \\frac{3(${b})t^2}{2(${a})t} = ${texFrac(3 * b, 2 * a)}t$. سپس $\\frac{d^2y}{dx^2} = \\frac{d/dt(dy/dx)}{dx/dt} = \\frac{${texFrac(3 * b, 2 * a)}}{${2 * a}t}$. با قرار دادن $t=${t0}$ حاصل $${texFrac(num, den)}$ می‌شود.`,
        solutionEn: `$dy/dx = (${3 * b}/${2 * a})t$. Dividing $d(dy/dx)/dt$ by $dx/dt = ${2 * a}t$ at $t=${t0}$ yields $${texFrac(num, den)}$.`,
        examTipFa: `مشتق دوم پارامتری هرگز $y''/x''$ نیست؛ همیشه پس از مشتق‌گیری از $dy/dx$ نسبت به $t$ دوباره بر $dx/dt$ تقسیم کن.`,
        examTipEn: `Never compute $y''/x''$! Always divide $\\frac{d}{dt}(dy/dx)$ by $dx/dt$.`,
      })
    );
  }

  // 4. King's property & symmetry definite integral: ∫_0^(π/2) sin^n(x)/(sin^n(x)+cos^n(x)) dx = π/4 scaled (10 Qs)
  const kingParams = [
    [2, 4], [3, 8], [4, 12], [5, 16], [6, 20], [7, 24], [8, 28], [9, 32], [10, 36], [11, 40],
  ] as const;
  for (const [n, k] of kingParams) {
    const id = nextId();
    // ∫_0^(π/2) k * sin^n(x)/(sin^n(x)+cos^n(x)) dx = k * π / 4
    const ans = `$${texFrac(k, 4)}\\pi$`;
    const d1 = `$${texFrac(k, 2)}\\pi$`;
    const d2 = `$${texFrac(k, 8)}\\pi$`;
    const d3 = `$${k}\\pi$`;
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_king_integral',
        patternFa: 'انتگرال معین با خاصیت تقارن (King)',
        patternEn: 'King property symmetry integral',
        difficulty: 1,
        lessonId: 'f12_a4',
        promptFa: `مقدار انتگرال معین $I = \\int_0^{\\pi/2} \\frac{${k}\\sin^{${n}} x}{\\sin^{${n}} x + \\cos^{${n}} x}\\,dx$ کدام است؟`,
        promptEn: `Evaluate $I = \\int_0^{\\pi/2} \\frac{${k}\\sin^{${n}} x}{\\sin^{${n}} x + \\cos^{${n}} x}\\,dx$.`,
        ...opts,
        solutionFa: `با تغییر متغیر $u = \\frac{\\pi}{2} - x$، $\\sin$ و $\\cos$ جایگزین می‌شوند؛ بنابراین $2I = \\int_0^{\\pi/2} ${k}\\,dx = ${k}\\cdot\\frac{\\pi}{2}$ و لذا $I = ${texFrac(k, 4)}\\pi$.`,
        solutionEn: `Substituting $u = \\pi/2 - x$ swaps sine and cosine, so $2I = ${k}(\\pi/2)$ and $I = ${texFrac(k, 4)}\\pi$.`,
        examTipFa: `برای هر توان $n$، انتگرال $\\frac{\\sin^n x}{\\sin^n x + \\cos^n x}$ روی $[0, \\pi/2]$ دقیقاً $\\pi/4$ است.`,
        examTipEn: `For any power $n$, $\\int_0^{\\pi/2} \\frac{\\sin^n x}{\\sin^n x + \\cos^n x}dx = \\pi/4$.`,
      })
    );
  }

  // 5. Improper integral p-test: ∫_1^∞ dx / x^(a p - b) converges iff a p - b > 1 (10 Qs)
  const impParams = [
    [2, 1], [3, 2], [2, 3], [4, 1], [3, 4], [5, 2], [2, 5], [4, 3], [3, 5], [5, 4],
  ] as const;
  for (const [a, b] of impParams) {
    const id = nextId();
    // a p - b > 1 => p > (b+1)/a
    const ans = `$p > ${texFrac(b + 1, a)}$`;
    const d1 = `$p \\ge ${texFrac(b + 1, a)}$`;
    const d2 = `$p > ${texFrac(b, a)}$`;
    const d3 = `$p < ${texFrac(b + 1, a)}$`;
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_improper_ptest',
        patternFa: 'همگرایی انتگرال ناسره نوع اول (آزمون p)',
        patternEn: 'Improper integral p-test convergence',
        difficulty: 2,
        lessonId: 'f12_a4',
        promptFa: `انتگرال ناسره $\\int_1^{\\infty} \\frac{dx}{x^{${a}p - ${b}}}$ به ازای کدام مقادیر $p$ همگرا است؟`,
        promptEn: `For which values of $p$ does $\\int_1^{\\infty} \\frac{dx}{x^{${a}p - ${b}}}$ converge?`,
        ...opts,
        solutionFa: `انتگرال $\\int_1^\\infty x^{-q}\\,dx$ دقیقاً زمانی همگراست که $q > 1$ باشد. پس ${a}p - ${b} > 1 \\Rightarrow p > ${texFrac(b + 1, a)}$.`,
        solutionEn: `$\\int_1^\\infty x^{-q}\\,dx$ converges iff $q > 1$, so ${a}p - ${b} > 1 \\Rightarrow p > ${texFrac(b + 1, a)}$.`,
        examTipFa: `در کران بی‌نهایت، شرط همگرایی اکیداً بزرگ‌تر از ۱ است ($q > 1$) و تساوی $q=1$ واگراست.`,
        examTipEn: `At $\\infty$, convergence requires strictly $q > 1$; $q = 1$ diverges logarithmically.`,
      })
    );
  }

  // 6. Radius of convergence of power series Σ (a^n / n^k) (x - c)^n => R = 1/a, or Σ (x-c)^n / (a^n) => R = a (10 Qs)
  const radParams = [
    [2, 3, 2], [3, 1, 3], [4, 2, 1], [5, 4, 2], [2, 5, 3],
    [3, 4, 1], [6, 1, 2], [4, 3, 3], [5, 2, 1], [7, 1, 2],
  ] as const;
  for (const [a, c, k] of radParams) {
    const id = nextId();
    // Σ ((x - c)^n) / (a^n * n^k) => R = a, interval centered at c
    const ans = `$R = ${a}$`;
    const d1 = `$R = ${texFrac(1, a)}$`;
    const d2 = `$R = ${a * k}$`;
    const d3 = `$R = ${a + c}$`;
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_series_radius',
        patternFa: 'شعاع همگرایی سری توانی (آزمون نسبت)',
        patternEn: 'Power series radius of convergence',
        difficulty: 1,
        lessonId: 'f12_b3',
        promptFa: `شعاع همگرایی سری توانی $\\sum_{n=1}^{\\infty} \\frac{(x - ${c})^n}{${a}^n \\cdot n^{${k}}}$ چقدر است؟`,
        promptEn: `Find the radius of convergence of $\\sum_{n=1}^{\\infty} \\frac{(x - ${c})^n}{${a}^n \\cdot n^{${k}}}$.`,
        ...opts,
        solutionFa: `با آزمون نسبت: $L = \\lim_{n\\to\\infty}\\left|\\frac{a_{n+1}}{a_n}\\right| = \\lim_{n\\to\\infty} \\frac{1}{${a}} \\left(\\frac{n}{n+1}\\right)^{${k}} = \\frac{1}{${a}}$. بنابراین $R = \\frac{1}{L} = ${a}$.`,
        solutionEn: `By the Ratio Test, $L = 1/${a}$ since $(n/(n+1))^{${k}} \\to 1$, so $R = 1/L = ${a}$.`,
        examTipFa: `عوامل چندجمله‌ای مثل $n^k$ در شعاع همگرایی نقشی ندارند و فقط در بررسی دو سر بازه مؤثرند.`,
        examTipEn: `Polynomial factors like $n^k$ never affect the radius $R$—only the endpoints.`,
      })
    );
  }

  // 7. Maclaurin coefficient of x^k in e^(a x) or 1/(1 - a x) (10 Qs)
  const macParams = [
    [2, 3], [3, 3], [2, 4], [4, 3], [3, 4], [5, 2], [2, 5], [3, 2], [4, 2], [6, 3],
  ] as const;
  for (const [a, k] of macParams) {
    const id = nextId();
    // f(x) = e^(a x) => coeff of x^k is a^k / k!
    const fact = k === 2 ? 2 : k === 3 ? 6 : k === 4 ? 24 : 120;
    const ak = Math.pow(a, k);
    const ans = `$${texFrac(ak, fact)}$`;
    const d1 = `$${ak}$`; // forgot k!
    const d2 = `$${texFrac(a, fact)}$`; // forgot a^k
    const d3 = `$${texFrac(ak, k)}$`; // divided by k instead of k!
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_maclaurin_coeff',
        patternFa: 'ضریب جملهٔ بسط مکلورن',
        patternEn: 'Maclaurin series coefficient',
        difficulty: 1,
        lessonId: 'f12_b3',
        promptFa: `ضریب $x^{${k}}$ در بسط مکلورن تابع $f(x) = e^{${a}x}$ کدام است؟`,
        promptEn: `What is the coefficient of $x^{${k}}$ in the Maclaurin series of $f(x) = e^{${a}x}$?`,
        ...opts,
        solutionFa: `در بسط $e^u = \\sum_{n=0}^\\infty \\frac{u^n}{n!}$ با $u=${a}x$، ضریب $x^{${k}}$ برابر $\\frac{${a}^{${k}}}{${k}!} = \\frac{${ak}}{${fact}} = ${texFrac(ak, fact)}$ است.`,
        solutionEn: `From $e^{${a}x} = \\sum (${a}x)^n/n!$, the $x^{${k}}$ coefficient is ${a}^{${k}}/${k}! = ${texFrac(ak, fact)}.`,
        examTipFa: `ضریب $x^k$ با مقدار مشتق $k$ام فرق دارد: $c_k = f^{(k)}(0) / k!$.`,
        examTipEn: `Do not confuse $f^{(k)}(0)$ with the series coefficient $c_k = f^{(k)}(0)/k!$.`,
      })
    );
  }

  // 8. Directional derivative D_u f(P) along vector v (10 Qs)
  const dirParams = [
    [2, 1, 1, 2, 3, 4], [1, 3, 2, 1, 4, 3], [3, 2, 1, 1, 3, 4], [2, 2, 1, 3, 5, 12],
    [1, 2, 2, 2, 4, 3], [3, 1, 2, 1, 12, 5], [2, 3, 1, 2, 3, 4], [4, 1, 1, 1, 4, 3],
    [1, 4, 2, 1, 5, 12], [2, 2, 2, 1, 8, 6],
  ] as const;
  for (const [a, b, x0, y0, vx, vy] of dirParams) {
    const id = nextId();
    // f(x,y) = a x^2 + b y^2 => grad f = (2a x0, 2b y0)
    const gx = 2 * a * x0;
    const gy = 2 * b * y0;
    const norm = Math.round(Math.hypot(vx, vy));
    const dot = gx * vx + gy * vy;
    const ans = `$${texFrac(dot, norm)}$`;
    const d1 = `$${dot}$`; // forgot to normalize v!
    const d2 = `$${texFrac(gx * vy + gy * vx, norm)}$`; // swapped components
    const d3 = `$${texFrac(a * x0 * vx + b * y0 * vy, norm)}$`; // forgot factor 2 in derivative
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_directional_deriv',
        patternFa: 'مشتق جهتی و گرادیان (تلهٔ یکه‌سازی بردار)',
        patternEn: 'Directional derivative & unit-vector trap',
        difficulty: 2,
        lessonId: 'f12_b4',
        promptFa: `مشتق جهتی تابع $f(x,y) = ${a}x^2 + ${b}y^2$ در نقطهٔ $(${x0},${y0})$ در امتداد بردار $\\vec{v} = (${vx}, ${vy})$ کدام است؟`,
        promptEn: `Find the directional derivative of $f(x,y) = ${a}x^2 + ${b}y^2$ at $(${x0},${y0})$ in the direction of $\\vec{v} = (${vx}, ${vy})$.`,
        ...opts,
        solutionFa: `$\\nabla f = (${2 * a}x, ${2 * b}y) \\Rightarrow \\nabla f(${x0},${y0}) = (${gx}, ${gy})$. طول بردار $|\\vec{v}| = \\sqrt{${vx}^2+${vy}^2} = ${norm}$ است. پس $D_{\\hat{u}}f = \\frac{(${gx})(${vx}) + (${gy})(${vy})}{${norm}} = ${texFrac(dot, norm)}$.`,
        solutionEn: `$\\nabla f(${x0},${y0}) = (${gx}, ${gy})$ and $|\\vec{v}| = ${norm}$. Thus $D_{\\hat{u}}f = \\nabla f \\cdot (\\vec{v}/|\\vec{v}|) = ${texFrac(dot, norm)}$.`,
        examTipFa: `مهم‌ترین تلهٔ کنکور در مشتق جهتی، فراموش کردن تقسیم بر اندازهٔ بردار جهت $|\\vec{v}|$ است!`,
        examTipEn: `Classic Sanjesh trap: always divide the dot product by $|\\vec{v}|$ to make it a unit vector.`,
      })
    );
  }

  // 9. Double integral in polar coordinates: ∬_{x^2+y^2<=R^2} k (x^2+y^2) dA = k * π R^4 / 2 (10 Qs)
  const polarParams = [
    [2, 1], [2, 2], [3, 2], [2, 3], [4, 1], [3, 4], [2, 5], [4, 2], [3, 1], [2, 4],
  ] as const;
  for (const [R, k] of polarParams) {
    const id = nextId();
    // ∫_0^(2π) ∫_0^R k r^2 * r dr dθ = 2π * k * R^4 / 4 = k π R^4 / 2
    const num = k * Math.pow(R, 4);
    const ans = `$${texFrac(num, 2)}\\pi$`;
    const d1 = `$${texFrac(k * Math.pow(R, 3), 3)} \\cdot 2\\pi$`.replace(' \\cdot 2\\pi', '') === ''
      ? `$${texFrac(2 * k * Math.pow(R, 3), 3)}\\pi$`
      : `$${texFrac(2 * k * Math.pow(R, 3), 3)}\\pi$`; // forgot Jacobian r!
    const d2 = `$${num}\\pi$`;
    const d3 = `$${texFrac(num, 4)}\\pi$`;
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_polar_double_int',
        patternFa: 'انتگرال دوگانه قطبی (تلهٔ ژاکوبین $r$)',
        patternEn: 'Polar double integral Jacobian trap',
        difficulty: 2,
        lessonId: 'f12_b5',
        promptFa: `حاصل انتگرال دوگانه $\\iint_D ${k === 1 ? '' : k}(x^2 + y^2)\\,dA$ روی قرص $D: x^2 + y^2 \\le ${R * R}$ کدام است؟`,
        promptEn: `Evaluate $\\iint_D ${k === 1 ? '' : k}(x^2 + y^2)\\,dA$ over the disk $D: x^2 + y^2 \\le ${R * R}$.`,
        ...opts,
        solutionFa: `در مختصات قطبی $dA = r\\,dr\\,d\\theta$ و $x^2+y^2 = r^2$ است: $\\int_0^{2\\pi} d\\theta \\int_0^{${R}} ${k}r^3\\,dr = 2\\pi \\cdot ${k} \\cdot \\frac{${R}^4}{4} = ${texFrac(num, 2)}\\pi$.`,
        solutionEn: `In polar coordinates ($dA = r\\,dr\\,d\\theta$), $2\\pi \\int_0^{${R}} ${k}r^3\\,dr = ${texFrac(num, 2)}\\pi$.`,
        examTipFa: `در تبدیل به مختصات قطبی، هرگز عامل ژاکوبین $r$ در $r\\,dr\\,d\\theta$ را فراموش نکن.`,
        examTipEn: `Never forget the polar Jacobian $r$ inside $dA = r\\,dr\\,d\\theta$.`,
      })
    );
  }

  // 10. Green's theorem around circle x^2+y^2=R^2: ∮ (a y dx + b x dy) = (b - a) π R^2 (10 Qs)
  const greenParams = [
    [1, 4, 2], [2, 5, 3], [3, 7, 2], [1, 6, 3], [2, 8, 2],
    [4, 9, 1], [1, 5, 4], [3, 6, 3], [2, 7, 4], [5, 8, 2],
  ] as const;
  for (const [a, b, R] of greenParams) {
    const id = nextId();
    const areaCoeff = (b - a) * R * R;
    const ans = `$${areaCoeff}\\pi$`;
    const d1 = `$${(a + b) * R * R}\\pi$`; // Q_x + P_y trap
    const d2 = `$${-areaCoeff}\\pi$`; // reversed orientation
    const d3 = `$${(b - a) * 2 * R}\\pi$`; // circumference instead of area
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_greens_theorem',
        patternFa: 'قضیه گرین روی منحنی بسته (پادساعتگرد)',
        patternEn: "Green's theorem on closed contour",
        difficulty: 2,
        lessonId: 'f12_b5',
        promptFa: `با استفاده از قضیه گرین، مقدار انتگرال خطی $\\oint_C (${a}y\\,dx + ${b}x\\,dy)$ روی دایرهٔ $x^2 + y^2 = ${R * R}$ در جهت مثبت (پادساعتگرد) چقدر است؟`,
        promptEn: `Using Green's theorem, evaluate $\\oint_C (${a}y\\,dx + ${b}x\\,dy)$ counterclockwise along $x^2 + y^2 = ${R * R}$.`,
        ...opts,
        solutionFa: `طبق قضیه گرین $\\oint_C (P\\,dx + Q\\,dy) = \\iint_D (Q_x - P_y)\\,dA = (${b} - ${a}) \\cdot \\pi (${R})^2 = ${areaCoeff}\\pi$.`,
        solutionEn: `By Green's theorem, $\\iint_D (Q_x - P_y)\\,dA = (${b} - ${a})\\pi(${R})^2 = ${areaCoeff}\\pi$.`,
        examTipFa: `در قضیه گرین ترتیب همیشه $Q_x - P_y$ است (مشتق ضریب $dy$ منهای مشتق ضریب $dx$).`,
        examTipEn: `Remember the order is strictly $\\partial Q/\\partial x - \\partial P/\\partial y$ for counterclockwise paths.`,
      })
    );
  }

  // 11. Gauss Divergence theorem flux through sphere of radius R: F = (a x, b y, c z) => Flux = (a+b+c) * 4/3 π R^3 (10 Qs)
  const divParams = [
    [1, 1, 1, 2], [2, 1, 3, 1], [1, 2, 3, 2], [2, 2, 2, 3], [3, 2, 1, 3],
    [1, 4, 1, 2], [3, 3, 3, 1], [2, 3, 4, 2], [1, 2, 6, 1], [4, 2, 3, 2],
  ] as const;
  for (const [a, b, c, R] of divParams) {
    const id = nextId();
    const divF = a + b + c;
    const num = divF * 4 * R * R * R;
    const ans = `$${texFrac(num, 3)}\\pi$`;
    const d1 = `$${divF * 4 * R * R}\\pi$`; // surface area 4πR^2 trap
    const d2 = `$${texFrac(num, 6)}\\pi$`;
    const d3 = `$${divF * R * R * R}\\pi$`;
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_divergence_flux',
        patternFa: 'شار برداری با قضیه دیورژانس گاوس',
        patternEn: 'Gauss divergence theorem flux',
        difficulty: 2,
        lessonId: 'f12_b5',
        promptFa: `شار خروجی میدان برداری $\\vec{F} = ${a}x\\hat{i} + ${b}y\\hat{j} + ${c}z\\hat{k}$ از سطح بستهٔ کرهٔ $x^2 + y^2 + z^2 = ${R * R}$ کدام است؟`,
        promptEn: `Find the outward flux of $\\vec{F} = ${a}x\\hat{i} + ${b}y\\hat{j} + ${c}z\\hat{k}$ across the sphere $x^2 + y^2 + z^2 = ${R * R}$.`,
        ...opts,
        solutionFa: `$\\nabla \\cdot \\vec{F} = ${a} + ${b} + ${c} = ${divF}$. طبق قضیه دیورژانس، شار برابر $\\iiint_V ${divF}\\,dV = ${divF} \\cdot \\frac{4}{3}\\pi (${R})^3 = ${texFrac(num, 3)}\\pi$ است.`,
        solutionEn: `$\\nabla\\cdot\\vec{F} = ${divF}$, so Flux $= ${divF} \\times \\frac{4}{3}\\pi ${R}^3 = ${texFrac(num, 3)}\\pi$.`,
        examTipFa: `وقتی دیورژانس میدان عدد ثابت است، شار کل خیلی سریع برابر $(\\nabla\\cdot\\vec{F}) \\times V$ می‌شود.`,
        examTipEn: `When $\\nabla\\cdot\\vec{F}$ is constant, outward flux is instantly $(\\nabla\\cdot\\vec{F}) \\times \\text{Volume}$.`,
      })
    );
  }

  // 12. Exact ODE parameter k: (a x + k y) dx + (b x + c y) dy = 0 => exact iff k = b (10 Qs)
  const exactParams = [
    [2, 5, 3, 1], [3, 4, 2, 2], [4, 7, 5, 1], [1, 6, 4, 2], [5, 8, 3, 1],
    [2, 9, 4, 3], [6, 3, 2, 1], [3, 7, 6, 2], [4, 5, 1, 1], [2, 8, 5, 2],
  ] as const;
  for (const [a, b, c, m] of exactParams) {
    const id = nextId();
    // (a x^2 + k x y) dx + (b x^2 + c y^2) dy = 0 => M_y = k x, N_x = 2 b x => k = 2b
    const kVal = 2 * b;
    const opts = buildNumericOptions(id, kVal, [b, b / 2, a + b], '', 1);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_exact_ode',
        patternFa: 'شرط کامل بودن معادله دیفرانسیل ($M_y = N_x$)',
        patternEn: 'Exact differential equation condition',
        difficulty: 1,
        lessonId: 'f12_c1',
        promptFa: `معادله دیفرانسیل $(${a}x^2 + kxy)\\,dx + (${b}x^2 + ${c + m}y^2)\\,dy = 0$ به ازای کدام مقدار $k$ کامل (Exact) است؟`,
        promptEn: `For what value of $k$ is $(${a}x^2 + kxy)\\,dx + (${b}x^2 + ${c + m}y^2)\\,dy = 0$ exact?`,
        ...opts,
        solutionFa: `شرط کامل بودن $\\frac{\\partial M}{\\partial y} = \\frac{\\partial N}{\\partial x}$ است: $kx = ${2 * b}x \\Rightarrow k = ${kVal}$.`,
        solutionEn: `Exactness requires $M_y = N_x$, giving $kx = ${2 * b}x \\Rightarrow k = ${kVal}$.`,
        examTipFa: `در بررسی $M_y = N_x$ حواست به توان‌های $x$ در $N$ باشد (مشتق $bx^2$ برابر $2bx$ است نه $b$).`,
        examTipEn: `Watch the derivative of $x^2$ inside $N(x,y)$: $\\partial(${b}x^2)/\\partial x = ${2 * b}x$.`,
      })
    );
  }

  // 13. 2nd-order linear ODE characteristic roots & solution form: y'' - (r1+r2)y' + r1*r2 y = 0 (10 Qs)
  const ode2Params = [
    [1, 3], [2, 4], [1, 5], [2, 5], [3, 4], [-1, 3], [-2, 4], [1, 4], [-1, 4], [2, 3],
  ] as const;
  for (const [r1, r2] of ode2Params) {
    const id = nextId();
    const sum = r1 + r2;
    const prod = r1 * r2;
    const midTerm = sum > 0 ? `- ${sum}y'` : `+ ${-sum}y'`;
    const lastTerm = prod > 0 ? `+ ${prod}y` : `- ${-prod}y`;
    const ans = `$y = c_1 e^{${r1}x} + c_2 e^{${r2}x}$`;
    const d1 = `$y = c_1 e^{${-r1}x} + c_2 e^{${-r2}x}$`;
    const d2 = `$y = (c_1 + c_2 x)e^{${r1}x}$`;
    const d3 = `$y = e^{${r1}x}(c_1\\cos ${Math.abs(r2)}x + c_2\\sin ${Math.abs(r2)}x)$`;
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_ode2_char',
        patternFa: 'معادله مشخصهٔ دیفرانسیل مرتبه دوم ضرایب ثابت',
        patternEn: 'Second-order constant-coefficient ODE',
        difficulty: 1,
        lessonId: 'f12_c2',
        promptFa: `جواب عمومی معادله دیفرانسیل $y'' ${midTerm} ${lastTerm} = 0$ کدام است؟`,
        promptEn: `Find the general solution of $y'' ${midTerm} ${lastTerm} = 0$.`,
        ...opts,
        solutionFa: `معادله مشخصه $r^2 ${sum > 0 ? `- ${sum}r` : `+ ${-sum}r`} ${prod > 0 ? `+ ${prod}` : `- ${-prod}`} = (r ${r1 > 0 ? `- ${r1}` : `+ ${-r1}`})(r - ${r2}) = 0$ دو ریشهٔ حقیقی متمایز $r_1=${r1}$ و $r_2=${r2}$ دارد؛ پس $y = c_1 e^{${r1}x} + c_2 e^{${r2}x}$.`,
        solutionEn: `The characteristic equation factors into roots $r_1 = ${r1}, r_2 = ${r2}$, giving $y = c_1 e^{${r1}x} + c_2 e^{${r2}x}$.`,
        examTipFa: `مجموع ریشه‌ها قرینهٔ ضریب $y'$ و حاصل‌ضرب ریشه‌ها برابر ضریب $y$ است.`,
        examTipEn: `Check Vieta's formulas: $r_1+r_2$ is minus the $y'$ coefficient and $r_1 r_2$ is the $y$ coefficient.`,
      })
    );
  }

  // 14. Cauchy-Euler ODE: x^2 y'' + a x y' + b y = 0 => r(r-1) + a r + b = 0 (10 Qs)
  const ceParams = [
    [2, 3], [1, 4], [2, 5], [-1, 3], [1, 3], [-2, 3], [3, 4], [-1, 2], [2, 4], [1, 5],
  ] as const;
  for (const [r1, r2] of ceParams) {
    const id = nextId();
    // r^2 + (a - 1) r + b = 0 => a - 1 = -(r1+r2) => a = 1 - (r1+r2); b = r1*r2
    const a = 1 - (r1 + r2);
    const b = r1 * r2;
    const aStr = a === 0 ? '' : a > 0 ? `+ ${a}xy'` : `- ${-a}xy'`;
    const bStr = b > 0 ? `+ ${b}y` : `- ${-b}y`;
    const ans = `$y = c_1 x^{${r1}} + c_2 x^{${r2}}$`;
    const d1 = `$y = c_1 e^{${r1}x} + c_2 e^{${r2}x}$`; // forgot Cauchy-Euler uses x^r!
    const d2 = `$y = c_1 x^{${r1 + 1}} + c_2 x^{${r2 + 1}}$`; // forgot r(r-1) shift!
    const d3 = `$y = (c_1 + c_2 \\ln x)x^{${r1}}$`;
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_cauchy_euler',
        patternFa: 'معادله کوشی-اویلر (تلهٔ $r(r-1)$)',
        patternEn: 'Cauchy-Euler ODE r(r-1) trap',
        difficulty: 2,
        lessonId: 'f12_c3',
        promptFa: `جواب عمومی معادله کوشی–اویلر $x^2 y'' ${aStr} ${bStr} = 0$ برای $x > 0$ کدام است؟`,
        promptEn: `Solve the Cauchy-Euler ODE $x^2 y'' ${aStr} ${bStr} = 0$ for $x > 0$.`,
        ...opts,
        solutionFa: `با قرار دادن $y = x^r$ معادله مشخصه $r(r-1) ${a >= 0 ? `+ ${a}r` : `- ${-a}r`} ${bStr.replace('y', '')} = 0$ به $r^2 ${-(r1 + r2) >= 0 ? `+ ${-(r1 + r2)}r` : `- ${r1 + r2}r`} ${b >= 0 ? `+ ${b}` : `- ${-b}`} = 0$ تبدیل می‌شود که ریشه‌های $r_1=${r1}, r_2=${r2}$ می‌دهد.`,
        solutionEn: `Trying $y=x^r$ gives $r(r-1) + (${a})r + (${b}) = 0$, whose roots are $r=${r1}, ${r2}$, so $y = c_1 x^{${r1}} + c_2 x^{${r2}}$.`,
        examTipFa: `در کوشی-اویلر ضریب $r$ برابر $(a - 1)$ است، نه $a$! و پایه‌ها $x^r$ هستند نه $e^{rx}$.`,
        examTipEn: `In Cauchy-Euler equations, the linear coefficient is $(a-1)$, not $a$, and basis functions are $x^r$.`,
      })
    );
  }

  // 15. Laplace transform with first shifting theorem: L{e^(at) sin(bt)} or L{t^n e^(at)} (10 Qs)
  const lapParams = [
    [2, 3], [3, 4], [1, 5], [4, 2], [2, 5], [-2, 3], [-3, 2], [5, 3], [-1, 4], [3, 5],
  ] as const;
  for (const [a, b] of lapParams) {
    const id = nextId();
    const shift = a > 0 ? `s - ${a}` : `s + ${-a}`;
    const wrongShift = a > 0 ? `s + ${a}` : `s - ${-a}`;
    const ans = `$\\frac{${b}}{(${shift})^2 + ${b * b}}$`;
    const d1 = `$\\frac{${shift}}{(${shift})^2 + ${b * b}}$`; // cos trap
    const d2 = `$\\frac{${b}}{(${wrongShift})^2 + ${b * b}}$`; // sign shift trap
    const d3 = `$\\frac{${b}}{(${shift})^2 - ${b * b}}$`; // sinh trap
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_laplace_shift',
        patternFa: 'تبدیل لاپلاس با قضیه انتقال اول',
        patternEn: 'Laplace transform first shifting theorem',
        difficulty: 1,
        lessonId: 'f12_c4',
        promptFa: `تبدیل لاپلاس تابع $f(t) = e^{${a}t}\\sin(${b}t)$ کدام است؟`,
        promptEn: `Compute the Laplace transform $\\mathcal{L}\\{e^{${a}t}\\sin(${b}t)\\}$.`,
        ...opts,
        solutionFa: `چون $\\mathcal{L}\\{\\sin(${b}t)\\} = \\frac{${b}}{s^2+${b * b}}$ است، با قضیه انتقال اول ($s \\to ${shift}$) حاصل $\\frac{${b}}{(${shift})^2 + ${b * b}}$ می‌شود.`,
        solutionEn: `Since $\\mathcal{L}\\{\\sin(${b}t)\\} = ${b}/(s^2+${b * b})$, shifting $s \\to ${shift}$ gives $\\frac{${b}}{(${shift})^2 + ${b * b}}$.`,
        examTipFa: `در $\\sin(bt)$ صورت عدد ثابت $b$ و در $\\cos(bt)$ صورت متغیر $s$ است؛ همچنین $e^{at}$ همیشه $s$ را به $s-a$ منتقل می‌کند.`,
        examTipEn: `Sine has constant $b$ in the numerator (cosine has $s$), and $e^{at}$ always replaces $s$ with $s - a$.`,
      })
    );
  }

  // 16. Laplace initial-value problem y' + a y = b, y(0) = y0 => find Y(s) or y(t) (10 Qs)
  const ivpParams = [
    [2, 6, 1], [3, 9, 2], [4, 8, 5], [2, 10, 3], [5, 15, 1],
    [3, 12, 2], [4, 12, 1], [2, 8, 6], [5, 20, 2], [3, 6, 4],
  ] as const;
  for (const [a, b, y0] of ivpParams) {
    const id = nextId();
    // y' + a y = b => y_ss = b/a, y(t) = b/a + (y0 - b/a) e^(-a t)
    const yss = b / a;
    const c0 = y0 - yss;
    const c0Str = c0 >= 0 ? `+ ${c0}` : `- ${-c0}`;
    const ans = `$y(t) = ${yss} ${c0Str}e^{-${a}t}$`;
    const d1 = `$y(t) = ${yss} ${c0 >= 0 ? `- ${c0}` : `+ ${-c0}`}e^{-${a}t}$`;
    const d2 = `$y(t) = ${yss} ${c0Str}e^{${a}t}$`;
    const d3 = `$y(t) = ${b} + ${y0}e^{-${a}t}$`;
    const opts = buildShuffledOptions(id, [ans, ans], [[d1, d1], [d2, d2], [d3, d3]]);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_laplace_ivp',
        patternFa: 'حل مسئله مقدار اولیه با لاپلاس (آزمون شرط $t=0$)',
        patternEn: 'Laplace IVP solution with initial condition check',
        difficulty: 2,
        lessonId: 'f12_c4',
        promptFa: `جواب مسئله مقدار اولیه $y' + ${a}y = ${b}$ با شرط $y(0) = ${y0}$ کدام است؟`,
        promptEn: `Solve the IVP $y' + ${a}y = ${b}$ with $y(0) = ${y0}$.`,
        ...opts,
        solutionFa: `با تبدیل لاپلاس $(s+${a})Y(s) - ${y0} = \\frac{${b}}{s} \\Rightarrow Y(s) = \\frac{${yss}}{s} ${c0 >= 0 ? `+ \\frac{${c0}}{s+${a}}` : `- \\frac{${-c0}}{s+${a}}`}$. با لاپلاس معکوس داریم $y(t) = ${yss} ${c0Str}e^{-${a}t}$.`,
        solutionEn: `Taking Laplace transforms and partial fractions gives $Y(s) = ${yss}/s + (${c0})/(s+${a})$, so $y(t) = ${yss} ${c0Str}e^{-${a}t}$.`,
        examTipFa: `در کنکور دو چک ۲ ثانیه‌ای بزن: در $t=0$ باید $y(0)=${y0}$ شود و در $t\\to\\infty$ باید $y\\to b/a = ${yss}$ شود!`,
        examTipEn: `2-second Sanjesh check: verify $y(0)=${y0}$ and steady-state $y(\\infty)=b/a=${yss}$.`,
      })
    );
  }

  // 17. Fourier series Dirichlet jump convergence at discontinuity x0 (10 Qs)
  const fourParams = [
    [2, 8], [1, 7], [-2, 6], [4, 10], [-3, 9], [0, 6], [3, 11], [-4, 12], [5, 13], [-1, 9],
  ] as const;
  for (const [leftVal, rightVal] of fourParams) {
    const id = nextId();
    const avg = (leftVal + rightVal) / 2;
    const opts = buildNumericOptions(id, avg, [leftVal, rightVal, rightVal - leftVal], '', 1);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_fourier_dirichlet',
        patternFa: 'قضیه دیریکله در نقطه ناپیوستگی سری فوریه',
        patternEn: 'Fourier series Dirichlet jump convergence',
        difficulty: 1,
        lessonId: 'f12_c5',
        promptFa: `تابع متناوب $f(x)$ با دوره $2\\pi$ در $(-\\pi, 0)$ برابر $${leftVal}$ و در $(0, \\pi)$ برابر $${rightVal}$ است. سری فوریهٔ آن در نقطهٔ $x = 0$ به چه عددی همگرا می‌شود؟`,
        promptEn: `A $2\\pi$-periodic function equals $${leftVal}$ on $(-\\pi, 0)$ and $${rightVal}$ on $(0, \\pi)$. To what value does its Fourier series converge at $x = 0$?`,
        ...opts,
        solutionFa: `طبق قضیه دیریکله، در نقطه ناپیوستگی پرشی، سری فوریه به میانگین حد چپ و راست همگرا می‌شود: $\\frac{f(0^-) + f(0^+)}{2} = \\frac{${leftVal} + ${rightVal}}{2} = ${fmt(avg, 1)}$.`,
        solutionEn: `By Dirichlet's theorem, at a jump discontinuity the Fourier series converges to $(f(0^-) + f(0^+))/2 = (${leftVal}+${rightVal})/2 = ${fmt(avg, 1)}$.`,
        examTipFa: `در هر نقطه ناپیوستگی (حتی $x=\\pm\\pi$)، سری فوریه دقیقاً به میانگین حد چپ و راست همگراست.`,
        examTipEn: `At every jump discontinuity (including endpoints $\\pm\\pi$), Fourier series converge to the average of left and right limits.`,
      })
    );
  }

  // 18. Matrix eigenvalues & trace/determinant trap: 2x2 matrix [[a, b],[c, d]] (10 Qs)
  const matParams = [
    [5, 2, 2, 2], [4, 1, 2, 3], [6, 2, 1, 5], [3, 4, 1, 3], [7, 2, 3, 2],
    [5, 3, 2, 4], [6, 4, 1, 6], [4, 2, 3, 5], [8, 3, 2, 3], [5, 1, 4, 5],
  ] as const;
  for (const [a, b, c, d] of matParams) {
    const id = nextId();
    // Trace = a + d, Det = ad - bc. Ask for sum of squares of eigenvalues λ1^2 + λ2^2 = (λ1+λ2)^2 - 2 λ1 λ2 = tr^2 - 2 det!
    const tr = a + d;
    const det = a * d - b * c;
    const sumSq = tr * tr - 2 * det;
    const opts = buildNumericOptions(id, sumSq, [tr * tr, tr * tr + 2 * det, a * a + d * d], '', 0);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'math',
        patternId: 'math_eigen_trace_det',
        patternFa: 'مقادیر ویژه ماتریس با اثر (Trace) و دترمینان',
        patternEn: 'Matrix eigenvalues via trace & determinant',
        difficulty: 2,
        lessonId: 'f12_e1',
        promptFa: `اگر $\\lambda_1$ و $\\lambda_2$ مقادیر ویژهٔ ماتریس $A = \\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}$ باشند، مقدار $\\lambda_1^2 + \\lambda_2^2$ چقدر است؟`,
        promptEn: `If $\\lambda_1, \\lambda_2$ are the eigenvalues of $A = \\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}$, find $\\lambda_1^2 + \\lambda_2^2$.`,
        ...opts,
        solutionFa: `مجموع مقادیر ویژه برابر اثر ماتریس ($\\text{tr}(A)=${a}+${d}=${tr}$) و حاصل‌ضرب آن‌ها برابر دترمینان ($\\det(A)=${a * d}-${b * c}=${det}$) است. پس $\\lambda_1^2+\\lambda_2^2 = (\\lambda_1+\\lambda_2)^2 - 2\\lambda_1\\lambda_2 = ${tr}^2 - 2(${det}) = ${sumSq}$.`,
        solutionEn: `$\\lambda_1+\\lambda_2 = \\text{tr}(A) = ${tr}$ and $\\lambda_1\\lambda_2 = \\det(A) = ${det}$, so $\\lambda_1^2+\\lambda_2^2 = ${tr}^2 - 2(${det}) = ${sumSq}$.`,
        examTipFa: `نیازی به حل معادله مشخصه نیست! اتحاد $(\\text{tr})^2 - 2\\det$ در ۱۰ ثانیه جواب را می‌دهد.`,
        examTipEn: `No need to solve for $\\lambda_1, \\lambda_2$ individually: use $(\\text{tr}\\,A)^2 - 2\\det A$.`,
      })
    );
  }

  return qs;
}
