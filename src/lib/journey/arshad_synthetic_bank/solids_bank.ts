import {
  buildNumericOptions,
  buildShuffledOptions,
  createSyntheticQuestion,
  fmt,
  texFrac,
  type SyntheticArshadQuestion,
} from './types';

/**
 * Generates exactly 230 authentic Solid Mechanics & Structural Analysis I questions
 * matching the official Sanjesh Code 1264 syllabus & trap patterns (23 archetypes × 10 instances).
 */
export function buildSyntheticSolidsBank(): SyntheticArshadQuestion[] {
  const qs: SyntheticArshadQuestion[] = [];
  let seq = 1;
  const nextId = () => `syn_sol_${String(seq++).padStart(3, '0')}`;

  // 1. Axial deformation δ = PL / (EA) with unit conversion trap (kN, m, mm^2, GPa -> mm) (10 Qs)
  const axParams = [
    [100, 2, 500, 200], [150, 3, 750, 200], [80, 2.5, 400, 200], [120, 4, 600, 200],
    [200, 1.5, 1000, 200], [90, 2, 600, 100], [160, 2.5, 800, 200], [140, 3, 700, 200],
    [180, 2, 900, 200], [60, 3.5, 300, 200],
  ] as const;
  for (const [P, L, A, E] of axParams) {
    const id = nextId();
    // P(kN)*1e3 N * L(m)*1e3 mm / (A(mm^2) * E(GPa)*1e3 N/mm^2) = P*L*1000 / (A*E) mm
    const delta = (P * L * 1000) / (A * E);
    const opts = buildNumericOptions(id, delta, [delta * 10, delta / 10, delta * 2], 'mm', 2);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_axial_delta',
        patternFa: 'تغییرطول محوری با تلهٔ تبدیل واحد SI',
        patternEn: 'Axial elongation with SI unit conversion',
        difficulty: 1,
        lessonId: 'f1_axial',
        promptFa: `میله‌ای به طول $${L}\\,\\text{m}$، سطح مقطع $${A}\\,\\text{mm}^2$ و مدول الاستیسیته $E = ${E}\\,\\text{GPa}$ تحت نیروی کششی $P = ${P}\\,\\text{kN}$ است. افزایش طول آن چقدر است؟`,
        promptEn: `A bar of length $${L}\\,\\text{m}$, area $${A}\\,\\text{mm}^2$, and $E = ${E}\\,\\text{GPa}$ carries tension $P = ${P}\\,\\text{kN}$. Find its elongation.`,
        ...opts,
        solutionFa: `$\\delta = \\frac{PL}{EA} = \\frac{(${P}\\times 10^3\\,\\text{N})(${L}\\times 10^3\\,\\text{mm})}{(${E}\\times 10^3\\,\\text{MPa})(${A}\\,\\text{mm}^2)} = ${fmt(delta)}\\,\\text{mm}$.`,
        solutionEn: `$\\delta = PL/(EA) = (${P}\\times 10^3 \\cdot ${L}\\times 10^3)/(${E}\\times 10^3 \\cdot ${A}) = ${fmt(delta)}\\,\\text{mm}$.`,
        examTipFa: `تبدیل سریع بی‌قلم: $P(\\text{kN})\\cdot L(\\text{m})\\cdot 1000 / (E(\\text{GPa})\\cdot A(\\text{mm}^2))$ مستقیم برحسب $\\text{mm}$ می‌دهد.`,
        examTipEn: `Unit shortcut: $P(\\text{kN}) L(\\text{m}) \\times 1000 / (E(\\text{GPa}) A(\\text{mm}^2))$ directly yields mm.`,
      })
    );
  }

  // 2. Thermal stress in fully restrained bar σ = E α ΔT (10 Qs)
  const thParams = [
    [200, 12, 50], [200, 12, 40], [200, 10, 60], [100, 20, 45], [210, 12, 50],
    [200, 12, 25], [150, 16, 50], [200, 15, 30], [120, 15, 40], [200, 12, 75],
  ] as const;
  for (const [E, alphaMicro, dT] of thParams) {
    const id = nextId();
    // E(GPa)=E*10^3 MPa, alpha = alphaMicro*10^-6 => σ(MPa) = E * alphaMicro * dT * 1e-3
    const sigma = (E * alphaMicro * dT) / 1000;
    const opts = buildNumericOptions(id, sigma, [sigma * 10, sigma / 2, sigma * 2], 'MPa', 1);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_thermal_stress',
        patternFa: 'تنش حرارتی در میله مهارشده',
        patternEn: 'Restrained thermal stress',
        difficulty: 1,
        lessonId: 'f1_axial',
        promptFa: `میله‌ای با $E = ${E}\\,\\text{GPa}$ و ضریب انبساط حرارتی $\\alpha = ${alphaMicro}\\times 10^{-6}\\,/^\\circ\\text{C}$ بین دو تکیه‌گاه صلب مهار شده است. اگر دما $${dT}^\\circ\\text{C}$ افزایش یابد، تنش فشاری ایجادشده چقدر است؟`,
        promptEn: `A bar ($E=${E}\\,\\text{GPa}$, $\\alpha=${alphaMicro}\\times 10^{-6}/^\\circ\\text{C}$) is rigidly fixed at both ends. Find the compressive stress for $\\Delta T = ${dT}^\\circ\\text{C}$.`,
        ...opts,
        solutionFa: `$\\sigma = E\\alpha\\Delta T = (${E}\\times 10^3)(${alphaMicro}\\times 10^{-6})(${dT}) = ${fmt(sigma, 1)}\\,\\text{MPa}$ (مستقل از طول و سطح مقطع).`,
        solutionEn: `$\\sigma = E\\alpha\\Delta T = (${E}\\times 10^3)(${alphaMicro}\\times 10^{-6})(${dT}) = ${fmt(sigma, 1)}\\,\\text{MPa}$ (independent of $L$ and $A$).`,
        examTipFa: `در میلهٔ همگن با دو سر گیردار، تنش حرارتی کاملاً مستقل از طول $L$ و سطح مقطع $A$ است.`,
        examTipEn: `For a uniform restrained bar, thermal stress $E\\alpha\\Delta T$ is independent of both $L$ and $A$.`,
      })
    );
  }

  // 3. Generalized Hooke's Law: Shear modulus G = E / (2(1+ν)) (10 Qs)
  const hookeParams = [
    [200, 0.25], [210, 0.4], [195, 0.3], [150, 0.25], [130, 0.3],
    [120, 0.2], [260, 0.3], [180, 0.2], [100, 0.25], [240, 0.2],
  ] as const;
  for (const [E, nu] of hookeParams) {
    const id = nextId();
    const G = E / (2 * (1 + nu));
    const K = E / (3 * (1 - 2 * nu));
    const opts = buildNumericOptions(id, G, [E / (2 * (1 - nu)), K, E / (1 + nu)], 'GPa', 1);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_elastic_constants',
        patternFa: 'رابطهٔ ثوابت الاستیک ($E, G, \\nu, K$)',
        patternEn: 'Elastic constants relation',
        difficulty: 1,
        lessonId: 'f1_hooke',
        promptFa: `برای ماده‌ای همسانگرد با مدول الاستیسیته $E = ${E}\\,\\text{GPa}$ و نسبت پواسون $\\nu = ${nu}$، مقدار مدول برشی $G$ چقدر است؟`,
        promptEn: `For an isotropic material with $E = ${E}\\,\\text{GPa}$ and $\\nu = ${nu}$, compute the shear modulus $G$.`,
        ...opts,
        solutionFa: `$G = \\frac{E}{2(1+\\nu)} = \\frac{${E}}{2(1+${nu})} = ${fmt(G, 1)}\\,\\text{GPa}$.`,
        solutionEn: `$G = E / [2(1+\\nu)] = ${E} / [2(1+${nu})] = ${fmt(G, 1)}\\,\\text{GPa}$.`,
        examTipFa: `تلهٔ رایج جابه‌جایی $1+\\nu$ با $1-\\nu$ یا $1-2\\nu$ است؛ همیشه $G < E/2$ برای $\\nu > 0$.`,
        examTipEn: `Sanity check: for $\\nu > 0$, shear modulus $G$ is always strictly less than $E/2$.`,
      })
    );
  }

  // 4. Max Bending Moment of Simply Supported Beam with UDL w and central load P: Mmax = wL^2/8 + PL/4 (10 Qs)
  const bmParams = [
    [10, 4, 20], [12, 6, 30], [8, 4, 16], [16, 4, 24], [20, 6, 40],
    [10, 8, 20], [15, 4, 30], [12, 8, 36], [24, 4, 12], [18, 6, 20],
  ] as const;
  for (const [w, L, P] of bmParams) {
    const id = nextId();
    const Mmax = (w * L * L) / 8 + (P * L) / 4;
    const opts = buildNumericOptions(
      id,
      Mmax,
      [(w * L * L) / 2 + P * L, (w * L * L) / 8 + (P * L) / 2, (w * L * L) / 12 + (P * L) / 8],
      'kN\\cdot m',
      1
    );
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_beam_mmax',
        patternFa: 'حداکثر لنگر خمشی تیر ساده با جمع آثار',
        patternEn: 'Simply supported beam max moment by superposition',
        difficulty: 1,
        lessonId: 'f1_vm',
        promptFa: `تیر ساده‌ای به دهانه $L = ${L}\\,\\text{m}$ تحت بار گسترده یکنواخت $w = ${w}\\,\\text{kN/m}$ و بار متمرکز $P = ${P}\\,\\text{kN}$ در وسط دهانه است. حداکثر لنگر خمشی تیر چقدر است؟`,
        promptEn: `A simply supported beam ($L=${L}\\,\\text{m}$) carries UDL $w=${w}\\,\\text{kN/m}$ plus midspan point load $P=${P}\\,\\text{kN}$. Find $M_{\\max}$.`,
        ...opts,
        solutionFa: `با اصل جمع آثار در وسط دهانه: $M_{\\max} = \\frac{wL^2}{8} + \\frac{PL}{4} = \\frac{${w}\\times ${L}^2}{8} + \\frac{${P}\\times ${L}}{4} = ${fmt(Mmax, 1)}\\,\\text{kN}\\cdot\\text{m}$.`,
        solutionEn: `By superposition at midspan: $M_{\\max} = wL^2/8 + PL/4 = ${fmt(Mmax, 1)}\\,\\text{kN}\\cdot\\text{m}$.`,
        examTipFa: `برای تیر دو سر مفصل متقارن، هر دو لنگر در وسط دهانه ماکزیمم می‌شوند و مستقیماً جمع می‌گردند.`,
        examTipEn: `Both load cases peak at midspan, so $M_{\\max}$ is simply their direct sum.`,
      })
    );
  }

  // 5. Flexural stress in rectangular beam: σ_max = 6M / (b h^2) (10 Qs)
  const flexParams = [
    [24, 200, 300], [36, 200, 300], [48, 250, 400], [30, 150, 300], [64, 200, 400],
    [18, 150, 200], [50, 250, 500], [72, 300, 400], [45, 200, 300], [80, 200, 400],
  ] as const;
  for (const [M, b, h] of flexParams) {
    const id = nextId();
    // M(kN.m)*1e6 N.mm => σ = 6 M * 1e6 / (b h^2) MPa
    const sigma = (6 * M * 1e6) / (b * h * h);
    const opts = buildNumericOptions(id, sigma, [sigma / 2, sigma * 2, (12 * M * 1e6) / (b * h * h)], 'MPa', 2);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_flexural_stress',
        patternFa: 'تنش خمشی ماکزیمم در مقطع مستطیلی ($6M/bh^2$)',
        patternEn: 'Maximum flexural stress in rectangular beam',
        difficulty: 1,
        lessonId: 'f1_bending',
        promptFa: `تیر با مقطع مستطیلی به عرض $b = ${b}\\,\\text{mm}$ و ارتفاع $h = ${h}\\,\\text{mm}$ تحت لنگر خمشی $M = ${M}\\,\\text{kN}\\cdot\\text{m}$ است. بیشینهٔ تنش خمشی چقدر است؟`,
        promptEn: `A rectangular beam ($b=${b}\\,\\text{mm}$, $h=${h}\\,\\text{mm}$) resists $M=${M}\\,\\text{kN}\\cdot\\text{m}$. Compute $\\sigma_{\\max}$.`,
        ...opts,
        solutionFa: `$\\sigma_{\\max} = \\frac{Mc}{I} = \\frac{6M}{bh^2} = \\frac{6 \\times ${M}\\times 10^6}{${b} \\times ${h}^2} = ${fmt(sigma, 2)}\\,\\text{MPa}$.`,
        solutionEn: `$\\sigma_{\\max} = 6M/(bh^2) = (6\\times ${M}\\times 10^6)/(${b}\\times ${h}^2) = ${fmt(sigma, 2)}\\,\\text{MPa}$.`,
        examTipFa: `تلهٔ کنکور: $S = bh^2/6$ است نه $bh^2/12$ (مقدار ۱۲ برای ممان اینرسی $I$ است، نه مدول مقطع $S$).`,
        examTipEn: `Section modulus is $S = bh^2/6$, not $bh^2/12$ (12 belongs to $I$, 6 belongs to $S$).`,
      })
    );
  }

  // 6. Transverse shear stress in rectangular beam τ_max = 1.5 V/A vs circular 4/3 V/A (10 Qs)
  const shParams = [
    [60, 200, 300], [80, 200, 400], [90, 150, 300], [120, 200, 300], [100, 250, 400],
    [45, 150, 200], [150, 250, 300], [160, 200, 400], [72, 200, 300], [180, 300, 400],
  ] as const;
  for (const [V, b, h] of shParams) {
    const id = nextId();
    // V(kN)*1000 N / (b*h mm^2) * 1.5 => MPa
    const tau = (1.5 * V * 1000) / (b * h);
    const avg = (V * 1000) / (b * h);
    const opts = buildNumericOptions(id, tau, [avg, (4 / 3) * avg, 2 * avg], 'MPa', 2);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_transverse_shear',
        patternFa: 'تنش برشی ماکزیمم مقطع مستطیلی ($1.5\\,V/A$)',
        patternEn: 'Maximum transverse shear stress in rectangle',
        difficulty: 1,
        lessonId: 'f1_bending',
        promptFa: `تیر با مقطع مستطیلی $${b}\\times ${h}\\,\\text{mm}$ تحت نیروی برشی $V = ${V}\\,\\text{kN}$ قرار دارد. بیشینهٔ تنش برشی در تار خنثی چقدر است؟`,
        promptEn: `A $${b}\\times ${h}\\,\\text{mm}$ rectangular beam carries shear $V = ${V}\\,\\text{kN}$. Find the maximum shear stress at the neutral axis.`,
        ...opts,
        solutionFa: `در مقطع مستطیلی $\\tau_{\\max} = \\frac{3}{2}\\frac{V}{A} = 1.5 \\times \\frac{${V}\\times 10^3}{${b}\\times ${h}} = ${fmt(tau, 2)}\\,\\text{MPa}$.`,
        solutionEn: `For a rectangle, $\\tau_{\\max} = 1.5\\,V/A = 1.5(${V}\\times 10^3)/(${b}\\times ${h}) = ${fmt(tau, 2)}\\,\\text{MPa}$.`,
        examTipFa: `ضریب شکل برشی: مستطیل $3/2$، دایره توپر $4/3$ و لولهٔ جدارنازک $2$ است.`,
        examTipEn: `Shear peak factors: rectangle $3/2$, solid circle $4/3$, thin circular tube $2$.`,
      })
    );
  }

  // 7. Circular shaft torsion ratio: same torque & length, diameter ratio k => τ ratio 1/k^3, φ ratio 1/k^4 (10 Qs)
  const torParams = [
    [2, 'stress'], [3, 'stress'], [2, 'twist'], [3, 'twist'], [4, 'stress'],
    [4, 'twist'], [1.5, 'stress'], [1.5, 'twist'], [5, 'stress'], [2.5, 'stress'],
  ] as const;
  for (const [k, kind] of torParams) {
    const id = nextId();
    const isTwist = kind === 'twist';
    const ratio = isTwist ? Math.pow(k, 4) : Math.pow(k, 3);
    const opts = buildNumericOptions(
      id,
      ratio,
      [isTwist ? Math.pow(k, 3) : Math.pow(k, 4), k * k, k],
      '',
      2
    );
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_torsion_scaling',
        patternFa: 'نسبت پارامتری پیچش محور دایره‌ای ($d^3$ در برابر $d^4$)',
        patternEn: 'Circular shaft torsion parametric scaling',
        difficulty: 2,
        lessonId: 'f1_torsion',
        promptFa: `اگر قطر یک محور دایره‌ای توپر تحت لنگر پیچشی ثابت $${k}$ برابر شود، ${
          isTwist ? 'سختی پیچشی (عکس زاویه پیچش)' : 'ظرفیت لنگر پیچشی الاستیک (تنش مجاز ثابت)'
        } آن چند برابر می‌شود؟`,
        promptEn: `If a solid circular shaft's diameter increases by a factor of $${k}$, by what factor does its ${
          isTwist ? 'torsional stiffness ($1/\\phi$)' : 'elastic torque capacity (at fixed $\\tau_{\\text{all}}$)'
        } increase?`,
        ...opts,
        solutionFa: isTwist
          ? `چون $J = \\frac{\\pi d^4}{32}$، سختی پیچشی $GJ/L \\propto d^4$ است؛ پس $${k}^4 = ${fmt(ratio, 2)}$ برابر می‌شود.`
          : `چون $\\tau_{\\max} = \\frac{16T}{\\pi d^3}$، پس $T \\propto d^3$ و ظرفیت $${k}^3 = ${fmt(ratio, 2)}$ برابر می‌شود.`,
        solutionEn: isTwist
          ? `Since $J \\propto d^4$, torsional stiffness scales as $${k}^4 = ${fmt(ratio, 2)}$.`
          : `Since $T = \\tau_{\\text{all}}(\\pi d^3/16) \\propto d^3$, torque capacity scales as $${k}^3 = ${fmt(ratio, 2)}$.`,
        examTipFa: `تلهٔ کلاسیک طراحان: تنش و ظرفیت پیچشی با $d^3$، اما زاویه پیچش و سختی با $d^4$ تغییر می‌کنند!`,
        examTipEn: `Classic trap: torque/stress scale with $d^3$, whereas twist/stiffness scale with $d^4$.`,
      })
    );
  }

  // 8. Thin-walled closed tube torsion (Bredt's formula): τ = T / (2 t A_m) (10 Qs)
  const bredtParams = [
    [12, 5, 100, 120], [16, 4, 100, 100], [20, 5, 100, 200], [18, 6, 150, 100], [24, 4, 150, 100],
    [30, 5, 150, 200], [10, 5, 100, 100], [28, 7, 100, 200], [36, 6, 150, 200], [15, 5, 120, 125],
  ] as const;
  for (const [T, t, a, b] of bredtParams) {
    const id = nextId();
    // T(kN.m)*1e6 N.mm / (2 * t * a * b) MPa
    const tau = (T * 1e6) / (2 * t * a * b);
    const opts = buildNumericOptions(id, tau, [tau * 2, tau / 2, (T * 1e6) / (t * (a + b) * 100)], 'MPa', 2);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_bredt_torsion',
        patternFa: 'پیچش مقاطع بسته جدارنازک (فرمول برت)',
        patternEn: "Thin-walled closed-section torsion (Bredt's formula)",
        difficulty: 2,
        lessonId: 'f1_torsion',
        promptFa: `مقطع قوطی مستطیلی جدارنازک با ابعاد خط مرکزی $${a}\\times ${b}\\,\\text{mm}$ و ضخامت جدار $t = ${t}\\,\\text{mm}$ تحت لنگر پیچشی $T = ${T}\\,\\text{kN}\\cdot\\text{m}$ است. تنش برشی جدار چقدر است؟`,
        promptEn: `A thin-walled rectangular box (centerline $${a}\\times ${b}\\,\\text{mm}$, wall thickness $t=${t}\\,\\text{mm}$) carries $T=${T}\\,\\text{kN}\\cdot\\text{m}$. Find the shear stress.`,
        ...opts,
        solutionFa: `مساحت محصور خط مرکزی $A_m = ${a}\\times ${b} = ${a * b}\\,\\text{mm}^2$ است. طبق فرمول برت $\\tau = \\frac{T}{2 t A_m} = \\frac{${T}\\times 10^6}{2(${t})(${a * b})} = ${fmt(tau, 2)}\\,\\text{MPa}$.`,
        solutionEn: `Enclosed median area $A_m = ${a * b}\\,\\text{mm}^2$. By Bredt's formula, $\\tau = T/(2tA_m) = ${fmt(tau, 2)}\\,\\text{MPa}$.`,
        examTipFa: `در فرمول برت ($\\tau = T / 2tA_m$) ضریب ۲ مخرج را فراموش نکن و $A_m$ را بر اساس خط مرکزی جدار حساب کن.`,
        examTipEn: `Remember the factor of 2 in $\\tau = T/(2tA_m)$ with $A_m$ enclosed by the wall centerline.`,
      })
    );
  }

  // 9. Kern of rectangular section / no-tension eccentricity: e_max = h/6 (10 Qs)
  const kernParams = [
    [300, 180], [360, 240], [420, 300], [480, 300], [540, 360],
    [600, 400], [240, 180], [660, 300], [720, 420], [900, 600],
  ] as const;
  for (const [h, b] of kernParams) {
    const id = nextId();
    const emax = h / 6;
    const opts = buildNumericOptions(id, emax, [h / 3, h / 4, b / 6], 'mm', 1);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_kern_eccentricity',
        patternFa: 'هسته مرکزی مقطع مستطیلی (عدم ایجاد کشش)',
        patternEn: 'Kern of rectangular section (zero-tension limit)',
        difficulty: 1,
        lessonId: 'f1_bending',
        promptFa: `ستون کوتاه مستطیلی با عرض $b = ${b}\\,\\text{mm}$ و ارتفاع $h = ${h}\\,\\text{mm}$ تحت بار فشاری خارج از مرکز در راستای ارتفاع $h$ است. حداکثر خروج از مرکزیت مجاز برای آنکه هیچ‌گونه تنش کششی در مقطع ایجاد نشود چقدر است؟`,
        promptEn: `A short rectangular column ($b=${b}\\,\\text{mm}$, $h=${h}\\,\\text{mm}$) is loaded eccentrically along $h$. Find the maximum eccentricity for zero tension.`,
        ...opts,
        solutionFa: `شرط عدم کشش $\\frac{P}{A} - \\frac{P e (h/2)}{I} \\ge 0 \\Rightarrow e \\le \\frac{h}{6} = \\frac{${h}}{6} = ${fmt(emax, 1)}\\,\\text{mm}$.`,
        solutionEn: `Zero tension requires $P/A \\ge Pe/S \\Rightarrow e \\le h/6 = ${h}/6 = ${fmt(emax, 1)}\\,\\text{mm}$.`,
        examTipFa: `هسته مرکزی: برای مستطیل $h/6$ (یک‌سوم میانی) و برای دایرهٔ توپر $D/8$ است.`,
        examTipEn: `Kern limit: $h/6$ (middle third) for rectangles and $D/8$ for solid circles.`,
      })
    );
  }

  // 10. Mohr's Circle: Principal stress σ_1 & max in-plane shear τ_max using Pythagorean triples (10 Qs)
  const mohrParams = [
    [50, 10, 15], [80, 20, 40], [100, 40, 40], [70, 10, 40], [90, 30, 40],
    [60, -20, 30], [110, 10, 120], [50, -30, 30], [120, 20, 120], [40, -20, 40],
  ] as const;
  for (const [sx, sy, txy] of mohrParams) {
    const id = nextId();
    const avg = (sx + sy) / 2;
    const diff = (sx - sy) / 2;
    const R = Math.hypot(diff, txy);
    const s1 = avg + R;
    const opts = buildNumericOptions(id, s1, [avg - R, R, sx + txy], 'MPa', 1);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_mohr_principal',
        patternFa: 'دایره مور و تنش اصلی ماکزیمم ($\\sigma_1$)',
        patternEn: "Mohr's circle maximum principal stress",
        difficulty: 2,
        lessonId: 'f1_mohr',
        promptFa: `در حالت تنش صفحه‌ای $\\sigma_x = ${sx}\\,\\text{MPa}$، $\\sigma_y = ${sy}\\,\\text{MPa}$ و $\\tau_{xy} = ${txy}\\,\\text{MPa}$ است. بیشینهٔ تنش اصلی صفحه‌ای ($\\sigma_1$) چقدر است؟`,
        promptEn: `For plane stress $\\sigma_x=${sx}\\,\\text{MPa}$, $\\sigma_y=${sy}\\,\\text{MPa}$, and $\\tau_{xy}=${txy}\\,\\text{MPa}$, determine $\\sigma_1$.`,
        ...opts,
        solutionFa: `مرکز دایره مور $\\sigma_{\\text{avg}} = \\frac{${sx}+(${sy})}{2} = ${fmt(avg, 1)}$ و شعاع $R = \\sqrt{(${fmt(diff, 1)})^2 + ${txy}^2} = ${fmt(R, 1)}\\,\\text{MPa}$. پس $\\sigma_1 = \\sigma_{\\text{avg}} + R = ${fmt(s1, 1)}\\,\\text{MPa}$.`,
        solutionEn: `Center $\\sigma_{\\text{avg}}=${fmt(avg, 1)}$, radius $R=${fmt(R, 1)}\\,\\text{MPa}$, hence $\\sigma_1 = ${fmt(s1, 1)}\\,\\text{MPa}$.`,
        examTipFa: `با اعداد فیثاغورثی ($3,4,5$ یا $5,12,13$) شعاع دایره مور را بدون ماشین‌حساب در ۵ ثانیه پیدا کن!`,
        examTipEn: `Spot Pythagorean triples ($3,4,5$ or $5,12,13$) in $((\\sigma_x-\\sigma_y)/2, \\tau_{xy})$ for instant mental radius.`,
      })
    );
  }

  // 11. Thin-walled pressure vessels: hoop σ_h = p r / t (cyl) vs p r / (2t) (sphere) (10 Qs)
  const pvParams = [
    [2, 500, 10], [3, 400, 12], [1.5, 600, 10], [4, 300, 15], [2.5, 400, 10],
    [1.2, 500, 6], [3.5, 400, 14], [2, 600, 15], [4.5, 400, 18], [3, 500, 10],
  ] as const;
  for (const [p, r, t] of pvParams) {
    const id = nextId();
    const hoop = (p * r) / t;
    const longi = hoop / 2;
    const opts = buildNumericOptions(id, hoop, [longi, hoop * 2, (p * r) / (4 * t)], 'MPa', 1);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_pressure_vessel',
        patternFa: 'مخزن جدارنازک استوانه‌ای (تنش محیطی در برابر محوری)',
        patternEn: 'Thin-walled cylindrical pressure vessel hoop stress',
        difficulty: 1,
        lessonId: 'f1_mohr',
        promptFa: `مخزن استوانه‌ای جدارنازکی به شعاع داخلی $r = ${r}\\,\\text{mm}$ و ضخامت جدار $t = ${t}\\,\\text{mm}$ تحت فشار داخلی $p = ${p}\\,\\text{MPa}$ قرار دارد. تنش محیطی (حلقوی) آن چقدر است؟`,
        promptEn: `A thin cylindrical vessel ($r=${r}\\,\\text{mm}$, $t=${t}\\,\\text{mm}$) holds internal pressure $p=${p}\\,\\text{MPa}$. Find the hoop stress.`,
        ...opts,
        solutionFa: `در استوانه جدارنازک $\\sigma_h = \\frac{pr}{t} = \\frac{${p}\\times ${r}}{${t}} = ${fmt(hoop, 1)}\\,\\text{MPa}$ (دوبرابر تنش محوری $\\sigma_l = ${fmt(longi, 1)}\\,\\text{MPa}$).`,
        solutionEn: `Hoop stress $\\sigma_h = pr/t = (${p}\\times ${r})/${t} = ${fmt(hoop, 1)}\\,\\text{MPa}$ (twice longitudinal stress).`,
        examTipFa: `حواست به شعاع $r$ در برابر قطر $D$ باشد: $\\sigma_h = \\frac{pr}{t} = \\frac{pD}{2t}$.`,
        examTipEn: `Watch radius vs diameter: $\\sigma_h = pr/t = pD/(2t)$; for spheres it is $pr/(2t)$.`,
      })
    );
  }

  // 12. Euler Column Buckling Ratio by boundary conditions (fixed-fixed K=0.5, fixed-pinned K=0.7, pinned-pinned K=1, cantilever K=2) (10 Qs)
  const buckCases = [
    ['دوسر گیردار ($K=0.5$)', 'fixed-fixed ($K=0.5$)', 0.5, 4],
    ['یک‌سر گیردار–یک‌سر آزاد ($K=2$)', 'cantilever ($K=2$)', 2, 0.25],
    ['دوسر مفصل با مهار میانی در وسط ارتفاع ($L_e=0.5L$)', 'pinned-pinned with mid-height brace ($L_e=0.5L$)', 0.5, 4],
    ['دوسر مفصل با دو مهار مساوی در طول ($L_e=L/3$)', 'pinned-pinned braced at third points ($L_e=L/3$)', 1 / 3, 9],
    ['ستون با طول دو برابر و شرایط مرزی یکسان ($2L$)', 'same end conditions with doubled length ($2L$)', 2, 0.25],
    ['ستون با طول نصف و شرایط مرزی یکسان ($0.5L$)', 'same end conditions with halved length ($0.5L$)', 0.5, 4],
    ['دوسر گیردار با طول ۲ برابر ($L_e = L$)', 'fixed-fixed with doubled length ($L_e = L$)', 1, 1],
    ['یک‌سر گیردار–آزاد با طول نصف ($L_e = L$)', 'cantilever with halved length ($L_e = L$)', 1, 1],
    ['دوسر مفصل با مقطع دارای ممان اینرسی ۲ برابر ($2I$)', 'pinned-pinned with doubled inertia ($2I$)', 1 / Math.SQRT2, 2],
    ['دوسر گیردار با ممان اینرسی ۲ برابر ($K=0.5, 2I$)', 'fixed-fixed with doubled inertia ($K=0.5, 2I$)', 0.5 / Math.SQRT2, 8],
  ] as const;
  for (const [descFa, descEn, , factor] of buckCases) {
    const id = nextId();
    const opts = buildNumericOptions(id, factor, [factor * 2, factor / 2, Math.sqrt(factor)], '', 2);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_euler_buckling',
        patternFa: 'نسبت بار کمانش اویلر ($P_{cr} = \\pi^2 EI/(KL)^2$)',
        patternEn: 'Euler column buckling ratio',
        difficulty: 2,
        lessonId: 'f1_axial',
        promptFa: `بار کمانش اویلر یک ستون دوسر مفصل به طول $L$ برابر $P_0$ است. اگر ستون به حالت «${descFa}» تبدیل شود، بار کمانش جدید چند برابر $P_0$ خواهد بود؟`,
        promptEn: `A pinned-pinned column of length $L$ has Euler load $P_0$. Changing it to "${descEn}" multiplies $P_{cr}$ by what factor?`,
        ...opts,
        solutionFa: `طبق فرمول اویلر $P_{cr} = \\frac{\\pi^2 EI}{(KL)^2}$، نسبت بار جدید به $P_0$ دقیقاً برابر $${fmt(factor, 2)}$ است.`,
        solutionEn: `From $P_{cr} = \\pi^2 EI / (KL)^2$, the new buckling load equals $${fmt(factor, 2)} P_0$.`,
        examTipFa: `بار کمانش با مجذور طول مؤثر ($1/(KL)^2$) رابطه عکس دارد؛ مثلاً دوسر گیردار ۴ برابر و طره یک‌چهارم دوسر مفصل است.`,
        examTipEn: `Remember $P_{cr} \\propto 1/(KL)^2$: fixed-fixed is $4\\times$ pinned-pinned; cantilever is $1/4\\times$.`,
      })
    );
  }

  // 13. Cantilever & Simply Supported Beam Deflection Ratio (10 Qs)
  const deflParams = [
    ['طره تحت بار متمرکز انتهایی $P$', 'cantilever with tip load $P$', 'PL^3/(3EI)', 2, 8],
    ['طره تحت بار گسترده $w$', 'cantilever with UDL $w$', 'wL^4/(8EI)', 2, 16],
    ['تیر ساده تحت بار متمرکز میانی $P$', 'simply supported beam with midspan $P$', 'PL^3/(48EI)', 2, 8],
    ['تیر ساده تحت بار گسترده $w$', 'simply supported beam with UDL $w$', '5wL^4/(384EI)', 2, 16],
    ['تیر دوسر گیردار تحت بار میانی $P$', 'fixed-fixed beam with midspan $P$', 'PL^3/(192EI)', 3, 27],
    ['طره تحت لنگر انتهایی $M_0$', 'cantilever with tip moment $M_0$', 'M_0L^2/(2EI)', 2, 4],
    ['طره تحت لنگر انتهایی $M_0$', 'cantilever with tip moment $M_0$', 'M_0L^2/(2EI)', 3, 9],
    ['طره تحت بار متمرکز انتهایی $P$', 'cantilever with tip load $P$', 'PL^3/(3EI)', 3, 27],
    ['تیر دوسر گیردار تحت بار گسترده $w$', 'fixed-fixed beam with UDL $w$', 'wL^4/(384EI)', 2, 16],
    ['تیر ساده تحت بار متمرکز میانی $P$', 'simply supported beam with midspan $P$', 'PL^3/(48EI)', 1.5, 3.38],
  ] as const;
  for (const [descFa, descEn, formula, Lmult, ratio] of deflParams) {
    const id = nextId();
    const opts = buildNumericOptions(id, ratio, [Lmult * Lmult, Lmult, ratio / 2], '', 2);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_beam_deflection_scale',
        patternFa: 'مقیاس خیز تیر ($L^2$ / $L^3$ / $L^4$)',
        patternEn: 'Beam deflection length scaling',
        difficulty: 2,
        lessonId: 'f1_deflection',
        promptFa: `در یک ${descFa}، اگر دهانه $L$ به اندازه $${Lmult}$ برابر شود (با ثابت ماندن $EI$ و شدت بار)، بیشینهٔ خیز تیر چند برابر می‌شود؟`,
        promptEn: `For a ${descEn}, if span $L$ increases by $${Lmult}\\times$ (constant $EI$ and load intensity), by what factor does max deflection increase?`,
        ...opts,
        solutionFa: `فرمول خیز ماکزیمم $\\Delta = ${formula}$ است؛ بنابراین با $${Lmult}$ برابر شدن دهانه، خیز $${fmt(ratio, 2)}$ برابر می‌شود.`,
        solutionEn: `Since $\\Delta = ${formula}$, scaling $L$ by $${Lmult}$ multiplies deflection by $${fmt(ratio, 2)}$.`,
        examTipFa: `قانون طلایی توان $L$ در خیز: بار لنگر متمرکز $\\to L^2$، بار متمرکز $\\to L^3$، بار گسترده $\\to L^4$.`,
        examTipEn: `Deflection scaling rule: concentrated moment $\\propto L^2$, point load $\\propto L^3$, UDL $\\propto L^4$.`,
      })
    );
  }

  // 14. Strain Energy & Castigliano: Cantilever bending strain energy U = P^2 L^3 / (6 EI) (10 Qs)
  const castParams = [
    [10, 3, 2], [12, 2, 4], [20, 3, 6], [6, 4, 2], [15, 2, 5],
    [18, 2, 3], [8, 3, 4], [24, 2, 8], [9, 4, 6], [30, 2, 10],
  ] as const;
  for (const [P, L, EI_MNm2] of castParams) {
    const id = nextId();
    // P in kN, L in m, EI in MN.m^2 = 1000 kN.m^2 => delta = P L^3 / (3 EI_kNm2) in m = P L^3 / (3 EI_MNm2) mm!
    const deltaMm = (P * L * L * L) / (3 * EI_MNm2);
    const opts = buildNumericOptions(id, deltaMm, [deltaMm / 2, deltaMm * 2, (P * L * L) / (2 * EI_MNm2)], 'mm', 2);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_castigliano_delta',
        patternFa: 'انرژی کرنشی و قضیه کاستیلیانو',
        patternEn: "Strain energy & Castigliano's theorem",
        difficulty: 2,
        lessonId: 'f2_energy_methods',
        promptFa: `تیر طره‌ای به طول $L = ${L}\\,\\text{m}$ و سختی خمشی $EI = ${EI_MNm2}\\,\\text{MN}\\cdot\\text{m}^2$ تحت بار انتهایی $P = ${P}\\,\\text{kN}$ است. با قضیه کاستیلیانو خیز انتهای آزاد چقدر است؟`,
        promptEn: `A cantilever ($L=${L}\\,\\text{m}$, $EI=${EI_MNm2}\\,\\text{MN}\\cdot\\text{m}^2$) carries tip load $P=${P}\\,\\text{kN}$. Find tip deflection via Castigliano.`,
        ...opts,
        solutionFa: `$U = \\int_0^L \\frac{(Px)^2}{2EI}\\,dx = \\frac{P^2 L^3}{6EI} \\Rightarrow \\Delta = \\frac{\\partial U}{\\partial P} = \\frac{PL^3}{3EI} = \\frac{${P}\\times ${L}^3}{3\\times ${EI_MNm2}} = ${fmt(deltaMm, 2)}\\,\\text{mm}$.`,
        solutionEn: `$\\Delta = \\partial U/\\partial P = PL^3/(3EI) = (${P}\\times ${L}^3)/(3\\times ${EI_MNm2}) = ${fmt(deltaMm, 2)}\\,\\text{mm}$.`,
        examTipFa: `وقتی $P$ برحسب $\\text{kN}$ و $EI$ برحسب $\\text{MN}\\cdot\\text{m}^2$ است، نسبت $PL^3/(3EI)$ مستقیم برحسب میلی‌متر به دست می‌آید!`,
        examTipEn: `With $P$ in kN, $L$ in m, and $EI$ in $\\text{MN}\\cdot\\text{m}^2$, $PL^3/(3EI)$ gives mm directly.`,
      })
    );
  }

  // 15. Virtual Work: Axial truss member contribution δ = Σ (N_P * N_u * L) / (EA) (10 Qs)
  const vwParams = [
    [40, 1.5, 4, 200], [60, 2, 3, 180], [50, 1.2, 5, 250], [80, 0.75, 4, 200], [100, 1, 3, 150],
    [45, 2, 4, 180], [70, 1.5, 2, 210], [90, 1, 4, 180], [60, 1.5, 5, 225], [120, 0.5, 4, 240],
  ] as const;
  for (const [Np, Nu, L, EA_MN] of vwParams) {
    const id = nextId();
    // Np(kN) * Nu * L(m) / EA(MN = 1000 kN) => in m * 1000 = mm => Np * Nu * L / EA_MN mm!
    const contrib = (Np * Nu * L) / EA_MN;
    const opts = buildNumericOptions(id, contrib, [contrib * 2, contrib / 2, (Np * L) / EA_MN], 'mm', 2);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_virtual_work_truss',
        patternFa: 'کار مجازی در خرپا ($\\frac{N_P N_u L}{EA}$)',
        patternEn: 'Virtual work truss member contribution',
        difficulty: 2,
        lessonId: 'f2_energy_methods',
        promptFa: `در یک عضو خرپا با طول $L = ${L}\\,\\text{m}$ و سختی محوری $EA = ${EA_MN}\\,\\text{MN}$، نیروی واقعی $N_P = ${Np}\\,\\text{kN}$ و نیروی ناشی از بار واحد مجازی $N_u = ${Nu}$ است. سهم این عضو در تغییرمکان موردنظر چقدر است؟`,
        promptEn: `A truss bar ($L=${L}\\,\\text{m}$, $EA=${EA_MN}\\,\\text{MN}$) has real force $N_P=${Np}\\,\\text{kN}$ and unit virtual force $N_u=${Nu}$. Find its deflection contribution.`,
        ...opts,
        solutionFa: `$\\Delta_i = \\frac{N_P N_u L}{EA} = \\frac{${Np}\\times ${Nu}\\times ${L}}{${EA_MN}\\times 10^3}\\,\\text{m} = ${fmt(contrib, 2)}\\,\\text{mm}$.`,
        solutionEn: `$\\Delta_i = N_P N_u L / (EA) = (${Np}\\times ${Nu}\\times ${L})/${EA_MN} = ${fmt(contrib, 2)}\\,\\text{mm}$.`,
        examTipFa: `در کار مجازی خرپا، علامت هم‌جهت $N_P$ و $N_u$ سهم مثبت و خلاف‌جهت سهم منفی ایجاد می‌کند.`,
        examTipEn: `Same sign for $N_P$ and $N_u$ gives a positive contribution; opposite signs subtract.`,
      })
    );
  }

  // 16. Static Indeterminacy of 2D Frames: SI = 3m + r - 3j - c (10 Qs)
  const siParams = [
    [6, 6, 5, 1], [8, 9, 6, 0], [10, 6, 7, 2], [9, 9, 7, 1], [12, 9, 9, 2],
    [7, 6, 6, 0], [11, 8, 8, 1], [14, 12, 10, 2], [5, 6, 4, 1], [15, 9, 10, 3],
  ] as const;
  for (const [m, r, j, c] of siParams) {
    const id = nextId();
    const si = 3 * m + r - 3 * j - c;
    const opts = buildNumericOptions(id, si, [si + c, si + 1, Math.max(0, si - 1)], '', 0);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_frame_indeterminacy',
        patternFa: 'درجه نامعینی استاتیکی قاب صفحه‌ای ($3m+r-3j-c$)',
        patternEn: '2D frame static indeterminacy',
        difficulty: 2,
        lessonId: 'f2_frame_analysis',
        promptFa: `قاب صفحه‌ای پایداری دارای $m = ${m}$ عضو، $j = ${j}$ گره، $r = ${r}$ مؤلفهٔ عکس‌العمل تکیه‌گاهی و $c = ${c}$ معادلهٔ شرط مفصل داخلی است. درجه نامعینی استاتیکی کل ($SI$) آن کدام است؟`,
        promptEn: `A stable 2D frame has $m=${m}$ members, $j=${j}$ joints, $r=${r}$ support reactions, and $c=${c}$ internal hinge condition equations. Find its static indeterminacy $SI$.`,
        ...opts,
        solutionFa: `$SI = 3m + r - 3j - c = 3(${m}) + ${r} - 3(${j}) - ${c} = ${si}$.`,
        solutionEn: `$SI = 3m + r - 3j - c = 3(${m}) + ${r} - 3(${j}) - ${c} = ${si}$.`,
        examTipFa: `در یک مفصل داخلی که $n$ عضو به هم می‌رسند، تعداد معادلات شرط برابر $c = n - 1$ است.`,
        examTipEn: `At an internal hinge connecting $n$ members, the number of condition equations is $c = n - 1$.`,
      })
    );
  }

  // 17. Truss bar force at diagonal with 3-4-5 geometry (method of joints/sections) (10 Qs)
  const trParams = [
    [30, 3, 4], [60, 3, 4], [45, 3, 4], [80, 4, 3], [40, 4, 3],
    [50, 5, 12], [100, 5, 12], [24, 3, 4], [75, 3, 4], [90, 3, 4],
  ] as const;
  for (const [V, h, a] of trParams) {
    const id = nextId();
    // Diagonal carries vertical shear V => F_diag * (h / hyp) = V => F_diag = V * hyp / h
    const hyp = Math.round(Math.hypot(h, a));
    const Fdiag = (V * hyp) / h;
    const opts = buildNumericOptions(id, Fdiag, [(V * a) / h, (V * h) / hyp, V], 'kN', 1);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_truss_section',
        patternFa: 'نیروی عضو قطری خرپا با روش مقطع (مثلث قائم)',
        patternEn: 'Truss diagonal force by method of sections',
        difficulty: 2,
        lessonId: 'f2_frame_analysis',
        promptFa: `در یک پانل خرپای افقی با ارتفاع $h = ${h}\\,\\text{m}$ و عرض پانل $a = ${a}\\,\\text{m}$، نیروی برشی کل پانل $V = ${V}\\,\\text{kN}$ است و تنها یک عضو قطری این برش را تحمل می‌کند. اندازهٔ نیروی محوری عضو قطری چقدر است؟`,
        promptEn: `In a horizontal truss panel (height $h=${h}\\,\\text{m}$, panel width $a=${a}\\,\\text{m}$), a single diagonal resists panel shear $V=${V}\\,\\text{kN}$. Find the diagonal bar force.`,
        ...opts,
        solutionFa: `طول قطر $\\sqrt{${h}^2+${a}^2} = ${hyp}\\,\\text{m}$ است. از $\\sum F_y = 0$: $F_d \\cdot \\frac{${h}}{${hyp}} = ${V} \\Rightarrow F_d = ${fmt(Fdiag, 1)}\\,\\text{kN}$.`,
        solutionEn: `Diagonal length is ${hyp} m. Vertical equilibrium gives $F_d(${h}/${hyp}) = ${V} \\Rightarrow F_d = ${fmt(Fdiag, 1)}\\,\\text{kN}$.`,
        examTipFa: `در پانل‌های با یال موازی، کل نیروی برشی پانل صرفاً توسط مؤلفهٔ قائم عضو قطری تحمل می‌شود.`,
        examTipEn: `In parallel-chord trusses, panel shear is resisted entirely by the vertical component of the diagonal.`,
      })
    );
  }

  // 18. Influence line max bending moment at point x = a from left on simply supported span L: IL peak = a(L-a)/L (10 Qs)
  const ilParams = [
    [10, 4, 50], [12, 4, 60], [8, 2, 40], [10, 5, 40], [12, 3, 80],
    [9, 3, 30], [15, 5, 60], [10, 2, 50], [12, 6, 40], [16, 4, 40],
  ] as const;
  for (const [L, a, P] of ilParams) {
    const id = nextId();
    const b = L - a;
    const peak = (a * b) / L;
    const Mmax = P * peak;
    const opts = buildNumericOptions(id, Mmax, [(P * L) / 4, (P * a) / L, P * (a / 2)], 'kN\\cdot m', 1);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_influence_line_moment',
        patternFa: 'خط تأثیر لنگر خمشی (اصل مولر–برسلائو)',
        patternEn: 'Influence line for bending moment',
        difficulty: 2,
        lessonId: 'f2_influence_lines',
        promptFa: `تیر ساده‌ای به دهانه $L = ${L}\\,\\text{m}$ تحت بار متمرکز متحرک $P = ${P}\\,\\text{kN}$ است. بیشینهٔ لنگر خمشی ایجادشده در مقطع $C$ به فاصله $a = ${a}\\,\\text{m}$ از تکیه‌گاه چپ چقدر است؟`,
        promptEn: `A simply supported beam ($L=${L}\\,\\text{m}$) carries a moving point load $P=${P}\\,\\text{kN}$. Find the maximum moment at section $C$, $a=${a}\\,\\text{m}$ from the left support.`,
        ...opts,
        solutionFa: `مقدار ماکزیمم خط تأثیر لنگر در فاصله $a$ از چپ برابر $\\frac{ab}{L} = \\frac{${a}\\times ${b}}{${L}} = ${fmt(peak, 2)}\\,\\text{m}$ است. پس $M_{C,\\max} = ${P}\\times ${fmt(peak, 2)} = ${fmt(Mmax, 1)}\\,\\text{kN}\\cdot\\text{m}$.`,
        solutionEn: `The moment influence-line ordinate at $C$ is $ab/L = ${fmt(peak, 2)}\\,\\text{m}$, giving $M_{C,\\max} = ${fmt(Mmax, 1)}\\,\\text{kN}\\cdot\\text{m}$.`,
        examTipFa: `مختصه قله خط تأثیر لنگر در تیر ساده همیشه $ab/L$ و مساحت مثلث آن برابر $ab/2$ است.`,
        examTipEn: `Peak ordinate of $IL(M_C)$ is $ab/L$ and the total area under the triangle is $ab/2$.`,
      })
    );
  }

  // 19. Three-hinged parabolic arch / cable horizontal thrust H = w L^2 / (8 h) (10 Qs)
  const archParams = [
    [10, 20, 5], [12, 16, 4], [15, 20, 6], [8, 24, 6], [20, 16, 4],
    [16, 20, 8], [10, 24, 4], [18, 20, 5], [12, 20, 3], [24, 16, 6],
  ] as const;
  for (const [w, L, h] of archParams) {
    const id = nextId();
    const H = (w * L * L) / (8 * h);
    const opts = buildNumericOptions(id, H, [H * 2, H / 2, (w * L) / 2], 'kN', 1);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_three_hinged_arch',
        patternFa: 'قوس سه‌مفصلی و کابل سهموی ($H = wL^2/8h$)',
        patternEn: 'Three-hinged arch & parabolic cable thrust',
        difficulty: 2,
        lessonId: 'f2_frame_analysis',
        promptFa: `قوس سه‌مفصلی متقارنی به دهانه $L = ${L}\\,\\text{m}$ و خیز $h = ${h}\\,\\text{m}$ تحت بار گسترده یکنواخت قائم $w = ${w}\\,\\text{kN/m}$ روی کل دهانه است. مؤلفه افقی عکس‌العمل تکیه‌گاه‌ها ($H$) چقدر است؟`,
        promptEn: `A symmetric three-hinged arch (span $L=${L}\\,\\text{m}$, rise $h=${h}\\,\\text{m}$) carries uniform vertical load $w=${w}\\,\\text{kN/m}$. Find the horizontal thrust $H$.`,
        ...opts,
        solutionFa: `با لنگرگیری حول مفصل تاج: $H \\cdot h = \\frac{wL^2}{8} \\Rightarrow H = \\frac{${w}\\times ${L}^2}{8\\times ${h}} = ${fmt(H, 1)}\\,\\text{kN}$.`,
        solutionEn: `Summing moments at the crown hinge: $H = wL^2/(8h) = (${w}\\times ${L}^2)/(8\\times ${h}) = ${fmt(H, 1)}\\,\\text{kN}$.`,
        examTipFa: `در قوس سهموی تحت بار گسترده یکنواخت روی کل دهانه، لنگر خمشی در تمام نقاط قوس دقیقاً صفر است!`,
        examTipEn: `A parabolic three-hinged arch under full-span UDL has zero bending moment everywhere.`,
      })
    );
  }

  // 20. Force Method: Propped cantilever reaction under UDL R_B = 3/8 w L (10 Qs)
  const fmParams = [
    [16, 4], [24, 5], [32, 3], [8, 6], [40, 4],
    [16, 6], [24, 4], [32, 5], [20, 4], [48, 3],
  ] as const;
  for (const [w, L] of fmParams) {
    const id = nextId();
    const Rb = (3 * w * L) / 8;
    const Ra = (5 * w * L) / 8;
    const opts = buildNumericOptions(id, Rb, [Ra, (w * L) / 2, (w * L) / 4], 'kN', 1);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_propped_cantilever',
        patternFa: 'روش نیرو در تیر یک‌سر گیردار–یک‌سر غلتکی ($3/8\\,wL$)',
        patternEn: 'Propped cantilever roller reaction by force method',
        difficulty: 2,
        lessonId: 'f2_force_method',
        promptFa: `تیر یک‌سر گیردار و یک‌سر مفصل (غلتکی) به دهانه $L = ${L}\\,\\text{m}$ تحت بار گسترده یکنواخت $w = ${w}\\,\\text{kN/m}$ است. عکس‌العمل تکیه‌گاه غلتکی انتهای آزاد چقدر است؟`,
        promptEn: `A propped cantilever ($L=${L}\\,\\text{m}$) carries UDL $w=${w}\\,\\text{kN/m}$. Find the vertical reaction at the roller support.`,
        ...opts,
        solutionFa: `با سازگاری خیز در انتهای غلتکی: $\\frac{wL^4}{8EI} = \\frac{R_B L^3}{3EI} \\Rightarrow R_B = \\frac{3}{8}wL = \\frac{3}{8}(${w})(${L}) = ${fmt(Rb, 1)}\\,\\text{kN}$.`,
        solutionEn: `Compatibility $wL^4/(8EI) = R_B L^3/(3EI)$ gives $R_B = \\frac{3}{8}wL = ${fmt(Rb, 1)}\\,\\text{kN}$.`,
        examTipFa: `تیر یک‌سر گیردار تحت UDL را حفظ کن: عکس‌العمل غلتکی $3/8\\,wL$، عکس‌العمل گیردار $5/8\\,wL$ و لنگر گیردار $wL^2/8$.`,
        examTipEn: `Memorize propped cantilever under UDL: roller $= 3/8\\,wL$, fixed shear $= 5/8\\,wL$, fixed moment $= wL^2/8$.`,
      })
    );
  }

  // 21. Fixed-End Moments (FEM): Fixed-fixed beam with UDL (wL^2/12) or midspan P (PL/8) (10 Qs)
  const femParams = [
    [12, 6, 0], [24, 4, 0], [18, 4, 0], [36, 5, 0], [12, 8, 0],
    [0, 8, 40], [0, 6, 32], [0, 4, 60], [12, 4, 24], [24, 4, 32],
  ] as const;
  for (const [w, L, P] of femParams) {
    const id = nextId();
    const fem = (w * L * L) / 12 + (P * L) / 8;
    const opts = buildNumericOptions(
      id,
      fem,
      [(w * L * L) / 8 + (P * L) / 4, (w * L * L) / 24 + (P * L) / 16, fem * 2],
      'kN\\cdot m',
      1
    );
    const loadDescFa =
      w > 0 && P > 0
        ? `بار گسترده $w=${w}\\,\\text{kN/m}$ و بار متمرکز میانی $P=${P}\\,\\text{kN}$`
        : w > 0
          ? `بار گسترده یکنواخت $w=${w}\\,\\text{kN/m}$`
          : `بار متمرکز میانی $P=${P}\\,\\text{kN}$`;
    const loadDescEn =
      w > 0 && P > 0
        ? `UDL $w=${w}\\,\\text{kN/m}$ plus midspan $P=${P}\\,\\text{kN}$`
        : w > 0
          ? `UDL $w=${w}\\,\\text{kN/m}$`
          : `midspan point load $P=${P}\\,\\text{kN}$`;
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_fem_slope_deflection',
        patternFa: 'لنگر گیردار انتهایی (FEM) برای شیب–افت',
        patternEn: 'Fixed-end moment (FEM) for slope-deflection',
        difficulty: 1,
        lessonId: 'f2_slope_deflection',
        promptFa: `تیر دوسر گیرداری به دهانه $L = ${L}\\,\\text{m}$ تحت ${loadDescFa} است. مقدار لنگر گیردار در هر تکیه‌گاه ($FEM$) چقدر است؟`,
        promptEn: `A fixed-fixed beam ($L=${L}\\,\\text{m}$) carries ${loadDescEn}. Find the fixed-end moment magnitude.`,
        ...opts,
        solutionFa: `برای تیر دوسر گیردار $FEM = \\frac{wL^2}{12} + \\frac{PL}{8} = ${fmt(fem, 1)}\\,\\text{kN}\\cdot\\text{m}$.`,
        solutionEn: `For a fixed-fixed beam, $FEM = wL^2/12 + PL/8 = ${fmt(fem, 1)}\\,\\text{kN}\\cdot\\text{m}$.`,
        examTipFa: `تلهٔ رایج اشتباه گرفتن مخرج تیر ساده ($8$ و $4$) با مخرج تیر دوسر گیردار ($12$ و $8$) است!`,
        examTipEn: `Do not confuse simple-beam denominators ($8, 4$) with fixed-end denominators ($12, 8$).`,
      })
    );
  }

  // 22. Moment Distribution (Hardy Cross): Distribution Factor DF with modified stiffness 3EI/L for pinned far end (10 Qs)
  const hcParams = [
    [4, 4, 1, 1], [6, 4, 1, 1], [4, 6, 1, 1], [4, 4, 2, 1], [8, 4, 1, 1],
    [6, 6, 2, 1], [3, 4, 1, 1], [4, 3, 1, 1], [6, 3, 1, 1], [8, 6, 2, 1],
  ] as const;
  for (const [L1, L2, I1, I2] of hcParams) {
    const id = nextId();
    // Joint B connects BA (far end A fixed: k1 = 4 I1 / L1) and BC (far end C pinned: k2 = 3 I2 / L2)
    const k1 = (4 * I1) / L1;
    const k2 = (3 * I2) / L2;
    const dfBA = k1 / (k1 + k2);
    const wrongNoMod = k1 / (k1 + (4 * I2) / L2);
    const opts = buildNumericOptions(id, dfBA, [1 - dfBA, wrongNoMod, 0.5], '', 3);
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_hardy_cross_df',
        patternFa: 'ضریب پخش هاردی کراس با اصلاح سختی انتهای مفصل ($3EI/L$)',
        patternEn: 'Hardy Cross distribution factor with pinned far end',
        difficulty: 3,
        lessonId: 'f2_slope_deflection',
        promptFa: `در تیر ممتد $ABC$ با $E$ ثابت، دهانه $AB$ (انتهای $A$ گیردار) دارای $L_1=${L1}\\,\\text{m}$ و ممان اینرسی ${I1}I$ است و دهانه $BC$ (انتهای $C$ مفصل ساده) دارای $L_2=${L2}\\,\\text{m}$ و ممان اینرسی ${I2}I$ است. ضریب پخش عضو $BA$ در گره $B$ با لحاظ سختی اصلاح‌شده چقدر است؟`,
        promptEn: `In continuous beam $ABC$ ($E$ const), span $AB$ (far end $A$ fixed) has $L_1=${L1}\\,\\text{m}, ${I1}I$ and span $BC$ (far end $C$ pinned) has $L_2=${L2}\\,\\text{m}, ${I2}I$. Find modified distribution factor $DF_{BA}$.`,
        ...opts,
        solutionFa: `سختی $K_{BA} = \\frac{4(${I1}I)}{${L1}} = ${fmt(k1, 3)}I$ و سختی اصلاح‌شده انتهای مفصل $K_{BC} = \\frac{3(${I2}I)}{${L2}} = ${fmt(k2, 3)}I$. پس $DF_{BA} = \\frac{K_{BA}}{K_{BA}+K_{BC}} = ${fmt(dfBA, 3)}$.`,
        solutionEn: `$K_{BA} = 4(${I1}I)/${L1}$, modified $K_{BC} = 3(${I2}I)/${L2}$, hence $DF_{BA} = ${fmt(dfBA, 3)}$.`,
        examTipFa: `برای انتهای مفصل ساده از ضریب $3/4$ (یعنی $3EI/L$) استفاده کن تا در همان مرحله اول انتقال لنگر تمام شود!`,
        examTipEn: `Always use modified stiffness $3EI/L$ for an exterior pinned span so zero moment carries back.`,
      })
    );
  }

  // 23. Plastic Analysis Collapse Load of Fixed-Fixed Beam: P_u = 8 M_p / L (or UDL w_u = 16 M_p / L^2) (10 Qs)
  const plParams = [
    [100, 4, 'point'], [150, 6, 'point'], [120, 4, 'point'], [200, 5, 'point'], [180, 6, 'point'],
    [100, 4, 'udl'], [160, 4, 'udl'], [90, 6, 'udl'], [125, 5, 'udl'], [200, 4, 'udl'],
  ] as const;
  for (const [Mp, L, kind] of plParams) {
    const id = nextId();
    const isUdl = kind === 'udl';
    const ansVal = isUdl ? (16 * Mp) / (L * L) : (8 * Mp) / L;
    const unit = isUdl ? 'kN/m' : 'kN';
    const opts = buildNumericOptions(
      id,
      ansVal,
      [ansVal / 2, ansVal * 0.75, ansVal * 1.5],
      unit,
      1
    );
    qs.push(
      createSyntheticQuestion({
        id,
        subjectId: 'solids',
        patternId: 'sol_plastic_collapse',
        patternFa: 'تحلیل پلاستیک و بار فروریزش تیر دوسر گیردار',
        patternEn: 'Plastic analysis collapse load of fixed beam',
        difficulty: 3,
        lessonId: 'f2_frame_analysis',
        promptFa: `تیر دوسر گیرداری به دهانه $L = ${L}\\,\\text{m}$ و لنگر پلاستیک یکنواخت $M_p = ${Mp}\\,\\text{kN}\\cdot\\text{m}$ تحت ${
          isUdl ? 'بار گسترده یکنواخت $w_u$' : 'بار متمرکز میانی $P_u$'
        } قرار دارد. مقدار بار فروریزش پلاستیک چقدر است؟`,
        promptEn: `A fixed-fixed beam ($L=${L}\\,\\text{m}$, $M_p=${Mp}\\,\\text{kN}\\cdot\\text{m}$) carries ${
          isUdl ? 'uniform load $w_u$' : 'midspan point load $P_u$'
        }. Compute the plastic collapse load.`,
        ...opts,
        solutionFa: isUdl
          ? `با تشکیل ۳ مفصل پلاستیک (دو تکیه‌گاه و وسط دهانه): $W_i = 4M_p\\theta$ و $W_e = w_u \\frac{L^2}{4}\\theta \\Rightarrow w_u = \\frac{16M_p}{L^2} = ${fmt(ansVal, 1)}\\,\\text{kN/m}$.`
          : `با ۳ مفصل پلاستیک: $W_i = 4M_p\\theta$ و $W_e = P_u \\frac{L}{2}\\theta \\Rightarrow P_u = \\frac{8M_p}{L} = ${fmt(ansVal, 1)}\\,\\text{kN}$.`,
        solutionEn: isUdl
          ? `Three plastic hinges yield $w_u = 16M_p/L^2 = ${fmt(ansVal, 1)}\\,\\text{kN/m}$.`
          : `Three plastic hinges yield $P_u = 8M_p/L = ${fmt(ansVal, 1)}\\,\\text{kN}$.`,
        examTipFa: `مقایسه کلیدی: تیر ساده $4M_p/L$ و $8M_p/L^2$؛ تیر دوسر گیردار دقیقاً ۲ برابر یعنی $8M_p/L$ و $16M_p/L^2$ است.`,
        examTipEn: `Fixed-fixed collapse loads ($8M_p/L$, $16M_p/L^2$) are exactly double those of simply supported beams.`,
      })
    );
  }

  return qs;
}
