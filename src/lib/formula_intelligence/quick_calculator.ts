/**
 * Quick Value Plug-in Calculator Engine for Interactive Formula Intelligence (IFI)
 *
 * Dual-tier deterministic engineering evaluator (zero eval / zero external APIs):
 *  - Tier 1: Curated canonical civil engineering calculators (20+ formulas across
 *    Structural Dynamics, Mechanics of Materials, Concrete, Steel, Pushover,
 *    Foundation Engineering, Consolidation, and Hydraulics) with realistic SI defaults,
 *    strict physical bounds, and engineering commentary.
 *  - Tier 2: Safe pure-TypeScript recursive-descent algebraic evaluator for ANY simple
 *    `LHS = RHS` formula in the textbook so students can plug numbers directly into
 *    equations on the fly.
 */

import { parseFormulaAst } from './formula_ast_parser';
import { compileScalarEquation } from './scalar_algebra';
export { evaluateSafeAlgebraTokens } from './scalar_algebra';
import type {
  FormulaContextInput,
  KnowledgeDomainId,
  ParsedFormulaResult,
} from './types';

export interface QuickCalcInputField {
  key: string;
  symbolTex: string;
  labelFa: string;
  labelEn: string;
  unit: string;
  defaultValue: number;
  min?: number;
  max?: number;
  step?: number;
  positiveOnly?: boolean;
  /** Used for secondary commentary only, not the numerical output. */
  auxiliary?: boolean;
}

export interface QuickCalcOutput {
  valid: boolean;
  value: number | null;
  formattedValue: string;
  unit: string;
  outputSymbolTex: string;
  outputLabelFa: string;
  outputLabelEn: string;
  interpretationFa?: string;
  interpretationEn?: string;
  errorFa?: string;
  errorEn?: string;
}

export interface QuickCalcDefinition {
  id: string;
  mode: 'canonical' | 'generic_algebraic';
  /** Only a related worked example, not numerical evaluation of the displayed formula. */
  workedExample?: boolean;
  residual?: boolean;
  titleFa: string;
  titleEn: string;
  equationTex: string;
  inputs: QuickCalcInputField[];
  steps?: (values: Record<string, number>) => string[];
  evaluate: (values: Record<string, number>) => QuickCalcOutput;
}

function fmtNum(v: number): string {
  if (!Number.isFinite(v)) return '—';
  const abs = Math.abs(v);
  if (abs === 0) return '0';
  if (abs >= 1e5 || (abs > 0 && abs < 1e-3)) return v.toExponential(3);
  if (abs >= 100) return v.toFixed(2);
  if (abs >= 1) return v.toFixed(3);
  return v.toFixed(4);
}

// -----------------------------------------------------------------------------
// Tier 1: Curated Canonical Civil Engineering Quick Calculators
// -----------------------------------------------------------------------------
export const CANONICAL_CALCULATORS: Record<string, QuickCalcDefinition> = {
  eq_rayleigh_frequency: {
    id: 'eq_rayleigh_frequency',
    mode: 'canonical',
    titleFa: 'بسامد زاویه‌ای ریلی',
    titleEn: 'Rayleigh angular frequency',
    equationTex: '\\omega_R=\\sqrt{\\tilde{k}/\\tilde{m}}',
    inputs: [
      { key: 'G_tildek', symbolTex: '\\tilde{k}', labelFa: 'سختی تعمیم‌یافته', labelEn: 'Generalized stiffness', unit: 'N/m', defaultValue: 400, positiveOnly: true },
      { key: 'G_tildem', symbolTex: '\\tilde{m}', labelFa: 'جرم تعمیم‌یافته', labelEn: 'Generalized mass', unit: 'kg', defaultValue: 100, positiveOnly: true },
    ],
    evaluate: ({ G_tildek, G_tildem }) => {
      const value = Math.sqrt(G_tildek / G_tildem);
      return {
        valid: true, value, formattedValue: fmtNum(value), unit: 'rad/s',
        outputSymbolTex: '\\omega_R', outputLabelFa: 'بسامد زاویه‌ای', outputLabelEn: 'Angular frequency',
        interpretationFa: 'اگر سختی چهار برابر شود و جرم ثابت بماند، بسامد زاویه‌ای دو برابر می‌شود. در هر دو ورودی از مقیاس یکسان تابع شکل استفاده کن.',
        interpretationEn: 'Quadrupling stiffness at fixed mass doubles angular frequency. Normalize both inputs with the same assumed shape.',
      };
    },
  },
  eq_rayleigh_period: {
    id: 'eq_rayleigh_period',
    mode: 'canonical',
    titleFa: 'دورهٔ تناوب ریلی',
    titleEn: 'Rayleigh period',
    equationTex: 'T_R=2\\pi/\\omega_R',
    inputs: [
      { key: 'G_omega_R', symbolTex: '\\omega_R', labelFa: 'بسامد زاویه‌ای ریلی', labelEn: 'Rayleigh angular frequency', unit: 'rad/s', defaultValue: 2, positiveOnly: true },
    ],
    evaluate: ({ G_omega_R }) => {
      const value = 2 * Math.PI / G_omega_R;
      return {
        valid: true, value, formattedValue: fmtNum(value), unit: 's',
        outputSymbolTex: 'T_R', outputLabelFa: 'دورهٔ تناوب', outputLabelEn: 'Period',
        interpretationFa: 'این زمان یک نوسان کامل است. اگر بسامد را بر حسب هرتز داری، ابتدا برای تبدیل به رادیان بر ثانیه آن را در $2\\pi$ ضرب کن.',
        interpretationEn: 'This is the duration of one cycle. Multiply a frequency in hertz by $2\\pi$ before entering it here.',
      };
    },
  },
  eq_natural_period: {
    id: 'eq_natural_period',
    mode: 'canonical',
    titleFa: 'محاسبه سریع دوره تناوب طبیعی سازه (SDOF)',
    titleEn: 'Natural Period Quick Calculator (SDOF)',
    equationTex: 'T_n = 2\\pi\\sqrt{\\frac{m}{k}}',
    inputs: [
      { key: 'm', symbolTex: 'm', labelFa: 'جرم مؤثر سازه', labelEn: 'Mass m', unit: 'kg', defaultValue: 50000, min: 1, step: 1000, positiveOnly: true },
      { key: 'k', symbolTex: 'k', labelFa: 'سختی جانبی', labelEn: 'Lateral Stiffness k', unit: 'N/m', defaultValue: 8000000, min: 1, step: 100000, positiveOnly: true },
    ],
    evaluate: ({ m, k }) => {
      if (!(m > 0) || !(k > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 's', outputSymbolTex: 'T_n', outputLabelFa: 'دوره تناوب طبیعی', outputLabelEn: 'Natural Period', errorFa: 'جرم و سختی باید مثبت باشند.', errorEn: 'Mass and stiffness must be positive.' };
      }
      const Tn = 2 * Math.PI * Math.sqrt(m / k);
      const wn = Math.sqrt(k / m);
      const fn = 1 / Tn;
      return {
        valid: true,
        value: Tn,
        formattedValue: fmtNum(Tn),
        unit: 's',
        outputSymbolTex: 'T_n',
        outputLabelFa: 'دوره تناوب طبیعی',
        outputLabelEn: 'Natural Period',
        interpretationFa: `فرکانس زاویه‌ای ω_n = ${fmtNum(wn)} rad/s و فرکانس طبیعی f_n = ${fmtNum(fn)} Hz (${Tn < 0.3 ? 'سازه صلب و کوتاه‌پریود' : Tn <= 1.2 ? 'سازه میان‌پریود متعارف' : 'سازه نرم و بلندپریود'}).`,
        interpretationEn: `Circular frequency ω_n = ${fmtNum(wn)} rad/s, f_n = ${fmtNum(fn)} Hz (${Tn < 0.3 ? 'stiff short-period' : Tn <= 1.2 ? 'mid-period' : 'flexible long-period'}).`,
      };
    },
  },
  eq_natural_frequency: {
    id: 'eq_natural_frequency',
    mode: 'canonical',
    titleFa: 'محاسبه سریع فرکانس زاویه‌ای طبیعی',
    titleEn: 'Natural Circular Frequency Quick Calculator',
    equationTex: '\\omega_n = \\sqrt{\\frac{k}{m}}',
    inputs: [
      { key: 'k', symbolTex: 'k', labelFa: 'سختی جانبی', labelEn: 'Stiffness k', unit: 'N/m', defaultValue: 8000000, min: 1, step: 100000, positiveOnly: true },
      { key: 'm', symbolTex: 'm', labelFa: 'جرم سازه', labelEn: 'Mass m', unit: 'kg', defaultValue: 50000, min: 1, step: 1000, positiveOnly: true },
    ],
    evaluate: ({ k, m }) => {
      if (!(k > 0) || !(m > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'rad/s', outputSymbolTex: '\\omega_n', outputLabelFa: 'فرکانس زاویه‌ای', outputLabelEn: 'Natural Frequency', errorFa: 'مقادیر k و m باید مثبت باشند.', errorEn: 'Both k and m must be positive.' };
      }
      const wn = Math.sqrt(k / m);
      const Tn = (2 * Math.PI) / wn;
      return {
        valid: true,
        value: wn,
        formattedValue: fmtNum(wn),
        unit: 'rad/s',
        outputSymbolTex: '\\omega_n',
        outputLabelFa: 'فرکانس زاویه‌ای طبیعی',
        outputLabelEn: 'Natural Circular Frequency',
        interpretationFa: `معادل دوره تناوب طبیعی T_n = ${fmtNum(Tn)} ثانیه.`,
        interpretationEn: `Corresponds to natural period T_n = ${fmtNum(Tn)} s.`,
      };
    },
  },
  eq_damped_frequency: {
    id: 'eq_damped_frequency',
    mode: 'canonical',
    titleFa: 'محاسبه سریع فرکانس طبیعی میرا',
    titleEn: 'Damped Natural Frequency Calculator',
    equationTex: '\\omega_d = \\omega_n\\sqrt{1 - \\zeta^2}',
    inputs: [
      { key: 'wn', symbolTex: '\\omega_n', labelFa: 'فرکانس طبیعی نامیرا', labelEn: 'Undamped ω_n', unit: 'rad/s', defaultValue: 12.57, min: 0.01, step: 0.5, positiveOnly: true },
      { key: 'zeta', symbolTex: '\\zeta', labelFa: 'نسبت میرایی', labelEn: 'Damping ratio ζ', unit: '—', defaultValue: 0.05, min: 0, max: 0.99, step: 0.01 },
    ],
    evaluate: ({ wn, zeta }) => {
      if (!(wn > 0) || zeta < 0 || zeta >= 1) {
        return { valid: false, value: null, formattedValue: '—', unit: 'rad/s', outputSymbolTex: '\\omega_d', outputLabelFa: 'فرکانس میرا', outputLabelEn: 'Damped Frequency', errorFa: 'برای نوسان کم‌میرا باید 0 ≤ ζ < 1 و ω_n > 0 باشد.', errorEn: 'Underdamped oscillation requires 0 ≤ ζ < 1 and ω_n > 0.' };
      }
      const wd = wn * Math.sqrt(1 - zeta * zeta);
      const diffPct = ((1 - wd / wn) * 100);
      return {
        valid: true,
        value: wd,
        formattedValue: fmtNum(wd),
        unit: 'rad/s',
        outputSymbolTex: '\\omega_d',
        outputLabelFa: 'فرکانس طبیعی میرا',
        outputLabelEn: 'Damped Frequency',
        interpretationFa: `میرایی ζ = ${(zeta * 100).toFixed(1)}% فرکانس طبیعی را تنها ${diffPct.toFixed(2)}% کاهش داده است.`,
        interpretationEn: `Damping ζ = ${(zeta * 100).toFixed(1)}% shifts natural frequency by only ${diffPct.toFixed(2)}%.`,
      };
    },
  },
  eq_harmonic_rd: {
    id: 'eq_harmonic_rd',
    mode: 'canonical',
    titleFa: 'محاسبه سریع ضریب بزرگ‌نمایی هارمونیک (DAF)',
    titleEn: 'Harmonic DAF Quick Calculator',
    equationTex: 'R_d = \\frac{1}{\\sqrt{(1 - r^2)^2 + (2\\zeta r)^2}}',
    inputs: [
      { key: 'r', symbolTex: 'r', labelFa: 'نسبت فرکانس ω/ω_n', labelEn: 'Frequency ratio r', unit: '—', defaultValue: 0.85, min: 0, max: 5, step: 0.05 },
      { key: 'zeta', symbolTex: '\\zeta', labelFa: 'نسبت میرایی', labelEn: 'Damping ratio ζ', unit: '—', defaultValue: 0.05, min: 0, max: 1, step: 0.01 },
    ],
    evaluate: ({ r, zeta }) => {
      if (r < 0 || zeta < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: 'R_d', outputLabelFa: 'ضریب بزرگ‌نمایی', outputLabelEn: 'DAF R_d', errorFa: 'نسبت فرکانس r و میرایی ζ نباید منفی باشند.', errorEn: 'r and ζ must be non-negative.' };
      }
      const denom = Math.hypot(1 - r * r, 2 * zeta * r);
      if (denom < 1e-9) {
        return { valid: false, value: null, formattedValue: '∞', unit: '—', outputSymbolTex: 'R_d', outputLabelFa: 'ضریب بزرگ‌نمایی', outputLabelEn: 'DAF R_d', errorFa: 'تشدید نامیرا (r = 1, ζ = 0): دامنه به بی‌نهایت میل می‌کند!', errorEn: 'Undamped resonance (r = 1, ζ = 0): amplitude diverges to infinity!' };
      }
      const Rd = 1 / denom;
      const zoneFa = Math.abs(r - 1) <= 0.15 ? 'ناحیه بحرانی تشدید (کنترل‌شده با میرایی)' : r < 0.85 ? 'ناحیه کنترل‌شده با سختی' : 'ناحیه کنترل‌شده با جرم';
      const zoneEn = Math.abs(r - 1) <= 0.15 ? 'Resonance band (damping-controlled)' : r < 0.85 ? 'Stiffness-controlled region' : 'Mass-controlled region';
      return {
        valid: true,
        value: Rd,
        formattedValue: fmtNum(Rd),
        unit: 'بی‌بعد',
        outputSymbolTex: 'R_d',
        outputLabelFa: 'ضریب بزرگ‌نمایی دینامیکی',
        outputLabelEn: 'Dynamic Amplification Factor',
        interpretationFa: `${zoneFa}؛ دامنه پاسخ ${fmtNum(Rd)} برابر جابه‌جایی استاتیکی است.`,
        interpretationEn: `${zoneEn}; steady-state amplitude is ${fmtNum(Rd)}× static deflection.`,
      };
    },
  },
  eq_force_transmissibility: {
    id: 'eq_force_transmissibility',
    mode: 'canonical',
    titleFa: 'محاسبه سریع ضریب انتقال نیرو (جداسازی ارتعاش)',
    titleEn: 'Force Transmissibility Quick Calculator',
    equationTex: 'T_F = \\sqrt{\\frac{1 + (2\\zeta r)^2}{(1 - r^2)^2 + (2\\zeta r)^2}}',
    inputs: [
      { key: 'r', symbolTex: 'r', labelFa: 'نسبت فرکانس ω/ω_n', labelEn: 'Frequency ratio r', unit: '—', defaultValue: 2.0, min: 0, max: 6, step: 0.1 },
      { key: 'zeta', symbolTex: '\\zeta', labelFa: 'نسبت میرایی', labelEn: 'Damping ζ', unit: '—', defaultValue: 0.1, min: 0, max: 1, step: 0.02 },
    ],
    evaluate: ({ r, zeta }) => {
      const denom = Math.hypot(1 - r * r, 2 * zeta * r);
      if (denom < 1e-9) {
        return { valid: false, value: null, formattedValue: '∞', unit: '—', outputSymbolTex: 'T_F', outputLabelFa: 'ضریب انتقال نیرو', outputLabelEn: 'Transmissibility T_F', errorFa: 'در تشدید نامیرا نیروی انتقالی نامحدود است.', errorEn: 'Unbounded transmissibility at undamped resonance.' };
      }
      const TF = Math.hypot(1, 2 * zeta * r) / denom;
      return {
        valid: true,
        value: TF,
        formattedValue: fmtNum(TF),
        unit: 'بی‌بعد',
        outputSymbolTex: 'T_F',
        outputLabelFa: 'ضریب انتقال نیرو',
        outputLabelEn: 'Force Transmissibility',
        interpretationFa: r > Math.SQRT2 ? `در ناحیه جداسازی (r > √2): نیروی منتقل‌شده به پی به ${(TF * 100).toFixed(1)}% کاهش یافت.` : 'خارج از ناحیه جداسازی (برای کاهش نیرو باید r > 1.414 باشد).',
        interpretationEn: r > Math.SQRT2 ? `Inside isolation zone (r > √2): transmitted force drops to ${(TF * 100).toFixed(1)}%.` : 'Outside isolation zone (requires r > √2 ≈ 1.414 for isolation).',
      };
    },
  },
  eq_sdof_eom_general: {
    id: 'eq_sdof_eom_general',
    mode: 'canonical',
    titleFa: 'ارزیابی سریع نیروهای معادله حرکت SDOF',
    titleEn: 'SDOF Dynamic Equilibrium Force Evaluator',
    equationTex: 'p(t) = m\\ddot{u} + c\\dot{u} + ku',
    inputs: [
      { key: 'm', symbolTex: 'm', labelFa: 'جرم', labelEn: 'Mass m', unit: 'kg', defaultValue: 40000, min: 1, step: 1000, positiveOnly: true },
      { key: 'a', symbolTex: '\\ddot{u}', labelFa: 'شتاب لحظه‌ای', labelEn: 'Accel. ü', unit: 'm/s²', defaultValue: 1.5, step: 0.1 },
      { key: 'c', symbolTex: 'c', labelFa: 'ضریب میرایی', labelEn: 'Damping c', unit: 'N·s/m', defaultValue: 40000, min: 0, step: 1000 },
      { key: 'v', symbolTex: '\\dot{u}', labelFa: 'سرعت لحظه‌ای', labelEn: 'Vel. u̇', unit: 'm/s', defaultValue: 0.25, step: 0.05 },
      { key: 'k', symbolTex: 'k', labelFa: 'سختی جانبی', labelEn: 'Stiffness k', unit: 'N/m', defaultValue: 4000000, min: 0, step: 100000 },
      { key: 'u', symbolTex: 'u', labelFa: 'جابه‌جایی لحظه‌ای', labelEn: 'Disp. u', unit: 'm', defaultValue: 0.02, step: 0.005 },
    ],
    evaluate: ({ m, a, c, v, k, u }) => {
      const fI = m * a;
      const fD = c * v;
      const fS = k * u;
      const p = fI + fD + fS;
      return {
        valid: true,
        value: p / 1000,
        formattedValue: fmtNum(p / 1000),
        unit: 'kN',
        outputSymbolTex: 'p(t)',
        outputLabelFa: 'برآیند نیروی دینامیکی',
        outputLabelEn: 'Dynamic Force p(t)',
        interpretationFa: `سهم‌ها: اینرسی ${(fI / 1000).toFixed(1)} kN + میرایی ${(fD / 1000).toFixed(1)} kN + فنر ${(fS / 1000).toFixed(1)} kN.`,
        interpretationEn: `Components: Inertia ${(fI / 1000).toFixed(1)} kN + Damping ${(fD / 1000).toFixed(1)} kN + Spring ${(fS / 1000).toFixed(1)} kN.`,
      };
    },
  },
  eq_spectral_sa_sd: {
    id: 'eq_spectral_sa_sd',
    mode: 'canonical',
    titleFa: 'تبدیل سریع طیف تغییرمکان به شبه‌شتاب (ADRS)',
    titleEn: 'Spectral Pseudo-Acceleration (S_a = ω_n² S_d)',
    equationTex: 'S_a = \\omega_n^2 S_d',
    inputs: [
      { key: 'Tn', symbolTex: 'T_n', labelFa: 'دوره تناوب طبیعی', labelEn: 'Period T_n', unit: 's', defaultValue: 0.8, min: 0.05, step: 0.05, positiveOnly: true },
      { key: 'Sd', symbolTex: 'S_d', labelFa: 'تغییرمکان طیفی', labelEn: 'Spectral Disp. S_d', unit: 'm', defaultValue: 0.06, min: 0, step: 0.005 },
    ],
    evaluate: ({ Tn, Sd }) => {
      if (!(Tn > 0) || Sd < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm/s²', outputSymbolTex: 'S_a', outputLabelFa: 'شتاب طیفی', outputLabelEn: 'Spectral Accel.', errorFa: 'دوره تناوب باید مثبت و S_d غیرمنفی باشد.', errorEn: 'T_n must be positive and S_d non-negative.' };
      }
      const wn = (2 * Math.PI) / Tn;
      const Sa = wn * wn * Sd;
      return {
        valid: true,
        value: Sa,
        formattedValue: fmtNum(Sa),
        unit: 'm/s²',
        outputSymbolTex: 'S_a',
        outputLabelFa: 'شبه‌شتاب طیفی',
        outputLabelEn: 'Spectral Pseudo-Acceleration',
        interpretationFa: `معادل ${(Sa / 9.81).toFixed(3)} g و شبه‌سرعت طیفی S_v = ${fmtNum(wn * Sd)} m/s.`,
        interpretationEn: `Equivalent to ${(Sa / 9.81).toFixed(3)} g with pseudo-velocity S_v = ${fmtNum(wn * Sd)} m/s.`,
      };
    },
  },
  eq_inelastic_ry_mu: {
    id: 'eq_inelastic_ry_mu',
    mode: 'canonical',
    titleFa: 'محاسبه سریع ضریب کاهش مقاومت تسلیم (پوش‌آور غیرخطی)',
    titleEn: 'Inelastic Yield Strength Reduction Factor (R_y–μ)',
    equationTex: 'R_y = \\sqrt{2\\mu - 1}',
    inputs: [
      { key: 'mu', symbolTex: '\\mu', labelFa: 'ضریب شکل‌پذیری هدف (u_m / u_y)', labelEn: 'Ductility μ', unit: '—', defaultValue: 4.0, min: 1, max: 12, step: 0.25 },
    ],
    evaluate: ({ mu }) => {
      if (mu < 1) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: 'R_y', outputLabelFa: 'ضریب کاهش مقاومت', outputLabelEn: 'Reduction Factor R_y', errorFa: 'ضریب شکل‌پذیری μ در رفتار غیرخطی باید ≥ 1 باشد.', errorEn: 'Ductility ratio μ must be ≥ 1.' };
      }
      const RyEnergy = Math.sqrt(2 * mu - 1);
      return {
        valid: true,
        value: RyEnergy,
        formattedValue: fmtNum(RyEnergy),
        unit: 'بی‌بعد',
        outputSymbolTex: 'R_y',
        outputLabelFa: 'ضریب R_y (قاعده انرژی برابر)',
        outputLabelEn: 'R_y (Equal-Energy Rule)',
        interpretationFa: `در پریودهای میانی R_y = ${fmtNum(RyEnergy)} (انرژی برابر) و در پریودهای بلند R_y = ${fmtNum(mu)} (تغییرمکان برابر).`,
        interpretationEn: `Equal-energy R_y = ${fmtNum(RyEnergy)} (intermediate T_n); equal-displacement R_y = ${fmtNum(mu)} (long T_n).`,
      };
    },
  },
  eq_seismic_base_shear: {
    id: 'eq_seismic_base_shear',
    mode: 'canonical',
    titleFa: 'محاسبه سریع برش پایه لرزه‌ای (V = C_s · W)',
    titleEn: 'Seismic Base Shear Quick Calculator',
    equationTex: 'V = C_s W',
    inputs: [
      { key: 'Cs', symbolTex: 'C_s', labelFa: 'ضریب زلزله', labelEn: 'Seismic Coeff. C_s', unit: '—', defaultValue: 0.14, min: 0.01, max: 1.5, step: 0.01 },
      { key: 'W', symbolTex: 'W', labelFa: 'وزن مؤثر لرزه‌ای', labelEn: 'Seismic Weight W', unit: 'kN', defaultValue: 12000, min: 1, step: 500, positiveOnly: true },
    ],
    evaluate: ({ Cs, W }) => {
      if (!(Cs > 0) || !(W > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN', outputSymbolTex: 'V', outputLabelFa: 'برش پایه', outputLabelEn: 'Base Shear', errorFa: 'ضریب زلزله و وزن باید مثبت باشند.', errorEn: 'C_s and W must be positive.' };
      }
      const V = Cs * W;
      return {
        valid: true,
        value: V,
        formattedValue: fmtNum(V),
        unit: 'kN',
        outputSymbolTex: 'V',
        outputLabelFa: 'نیروی برش پایه طراحی',
        outputLabelEn: 'Design Base Shear',
        interpretationFa: `نیروی افقی زلزله معادل ${(Cs * 100).toFixed(1)}% وزن کل ساختمان است.`,
        interpretationEn: `Lateral design force equals ${(Cs * 100).toFixed(1)}% of total seismic weight.`,
      };
    },
  },
  eq_moment_curvature: {
    id: 'eq_moment_curvature',
    mode: 'canonical',
    titleFa: 'محاسبه سریع لنگر خمشی از انحنا (M = EIκ)',
    titleEn: 'Moment–Curvature Quick Calculator (M = EIκ)',
    equationTex: 'M = EI\\kappa',
    inputs: [
      { key: 'E', symbolTex: 'E', labelFa: 'مدول الاستیسیته', labelEn: 'Modulus E', unit: 'GPa', defaultValue: 200, min: 1, step: 10, positiveOnly: true },
      { key: 'I', symbolTex: 'I', labelFa: 'ممان اینرسی مقطع', labelEn: 'Inertia I', unit: '×10⁶ mm⁴', defaultValue: 120, min: 0.1, step: 10, positiveOnly: true },
      { key: 'kappa', symbolTex: '\\kappa', labelFa: 'انحنای تیر', labelEn: 'Curvature κ', unit: '1/m', defaultValue: 0.005, step: 0.001 },
    ],
    evaluate: ({ E, I, kappa }) => {
      if (!(E > 0) || !(I > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN·m', outputSymbolTex: 'M', outputLabelFa: 'لنگر خمشی', outputLabelEn: 'Bending Moment', errorFa: 'E و I باید مثبت باشند.', errorEn: 'E and I must be positive.' };
      }
      // E [GPa] * 1e9 N/m² * I [1e6 mm^4 = 1e-6 m^4] = E * I * 1e3 N·m² = E * I kN·m²
      const EI_kNm2 = E * I;
      const M_kNm = EI_kNm2 * kappa;
      return {
        valid: true,
        value: M_kNm,
        formattedValue: fmtNum(M_kNm),
        unit: 'kN·m',
        outputSymbolTex: 'M',
        outputLabelFa: 'لنگر خمشی داخلی',
        outputLabelEn: 'Internal Bending Moment',
        interpretationFa: `سختی خمشی EI = ${fmtNum(EI_kNm2)} kN·m² و شعاع انحنا ρ = ${Math.abs(kappa) > 1e-9 ? fmtNum(1 / Math.abs(kappa)) + ' m' : '∞'}.`,
        interpretationEn: `Flexural rigidity EI = ${fmtNum(EI_kNm2)} kN·m², radius of curvature ρ = ${Math.abs(kappa) > 1e-9 ? fmtNum(1 / Math.abs(kappa)) + ' m' : '∞'}.`,
      };
    },
  },
  eq_flexure_stress: {
    id: 'eq_flexure_stress',
    mode: 'canonical',
    titleFa: 'محاسبه سریع تنش خمشی ناویر (σ = My / I)',
    titleEn: 'Navier Flexural Stress Calculator',
    equationTex: '\\sigma = \\frac{My}{I}',
    inputs: [
      { key: 'M', symbolTex: 'M', labelFa: 'لنگر خمشی', labelEn: 'Moment M', unit: 'kN·m', defaultValue: 120, step: 10 },
      { key: 'y', symbolTex: 'y', labelFa: 'فاصله از تار خنثی', labelEn: 'Distance y', unit: 'mm', defaultValue: 150, step: 10 },
      { key: 'I', symbolTex: 'I', labelFa: 'ممان اینرسی', labelEn: 'Inertia I', unit: '×10⁶ mm⁴', defaultValue: 120, min: 0.1, step: 10, positiveOnly: true },
    ],
    evaluate: ({ M, y, I }) => {
      if (!(I > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'MPa', outputSymbolTex: '\\sigma', outputLabelFa: 'تنش خمشی', outputLabelEn: 'Flexural Stress', errorFa: 'ممان اینرسی I باید بزرگ‌تر از صفر باشد.', errorEn: 'Inertia I must be positive.' };
      }
      // M [kN·m] = M*1e6 N·mm; I [1e6 mm⁴] -> sigma [MPa] = (M * y) / I
      const sigma = (M * y) / I;
      return {
        valid: true,
        value: sigma,
        formattedValue: fmtNum(sigma),
        unit: 'MPa',
        outputSymbolTex: '\\sigma',
        outputLabelFa: 'تنش عمودی خمشی',
        outputLabelEn: 'Flexural Normal Stress',
        interpretationFa: Math.abs(sigma) > 240 ? 'هشدار: تنش از حدود تسلیم فولاد ST37 (240 MPa) فراتر رفته است!' : 'در محدوده کشسان فولادهای ساختمانی متعارف قرار دارد.',
        interpretationEn: Math.abs(sigma) > 250 ? 'Warning: stress exceeds typical A36 steel yield (~250 MPa)!' : 'Within typical elastic structural steel limits.',
      };
    },
  },
  eq_axial_stress: {
    id: 'eq_axial_stress',
    mode: 'canonical',
    titleFa: 'محاسبه سریع تنش محوری (σ = P / A)',
    titleEn: 'Axial Stress Calculator (σ = P / A)',
    equationTex: '\\sigma = \\frac{P}{A}',
    inputs: [
      { key: 'P', symbolTex: 'P', labelFa: 'نیروی محوری', labelEn: 'Axial Force P', unit: 'kN', defaultValue: 250, step: 10 },
      { key: 'A', symbolTex: 'A', labelFa: 'مساحت مقطع', labelEn: 'Area A', unit: 'mm²', defaultValue: 2000, min: 1, step: 100, positiveOnly: true },
    ],
    evaluate: ({ P, A }) => {
      if (!(A > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'MPa', outputSymbolTex: '\\sigma', outputLabelFa: 'تنش محوری', outputLabelEn: 'Axial Stress', errorFa: 'مساحت مقطع A باید مثبت باشد.', errorEn: 'Cross-sectional area A must be positive.' };
      }
      const sigma = (P * 1000) / A;
      return {
        valid: true,
        value: sigma,
        formattedValue: fmtNum(sigma),
        unit: 'MPa',
        outputSymbolTex: '\\sigma',
        outputLabelFa: 'تنش محوری متوسط',
        outputLabelEn: 'Average Axial Stress',
      };
    },
  },
  eq_axial_elongation: {
    id: 'eq_axial_elongation',
    mode: 'canonical',
    titleFa: 'محاسبه سریع تغییرطول محوری (δ = PL / EA)',
    titleEn: 'Axial Elongation Calculator (δ = PL / EA)',
    equationTex: '\\delta = \\frac{PL}{EA}',
    inputs: [
      { key: 'P', symbolTex: 'P', labelFa: 'نیروی محوری', labelEn: 'Force P', unit: 'kN', defaultValue: 200, step: 10 },
      { key: 'L', symbolTex: 'L', labelFa: 'طول عضو', labelEn: 'Length L', unit: 'm', defaultValue: 3.0, min: 0.01, step: 0.5, positiveOnly: true },
      { key: 'E', symbolTex: 'E', labelFa: 'مدول الاستیسیته', labelEn: 'Modulus E', unit: 'GPa', defaultValue: 200, min: 1, step: 10, positiveOnly: true },
      { key: 'A', symbolTex: 'A', labelFa: 'مساحت مقطع', labelEn: 'Area A', unit: 'mm²', defaultValue: 2500, min: 1, step: 100, positiveOnly: true },
    ],
    evaluate: ({ P, L, E, A }) => {
      if (!(E > 0) || !(A > 0) || !(L > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'mm', outputSymbolTex: '\\delta', outputLabelFa: 'تغییرطول', outputLabelEn: 'Elongation', errorFa: 'E، A و L باید مثبت باشند.', errorEn: 'E, A, and L must be positive.' };
      }
      // P[kN]*1000 * L[m]*1000 / (E[GPa]*1000 * A[mm²]) = P * L * 1000 / (E * A) mm
      const delta = (P * L * 1000) / (E * A);
      return {
        valid: true,
        value: delta,
        formattedValue: fmtNum(delta),
        unit: 'mm',
        outputSymbolTex: '\\delta',
        outputLabelFa: 'تغییرطول محوری',
        outputLabelEn: 'Axial Deformation',
      };
    },
  },
  eq_transverse_shear: {
    id: 'eq_transverse_shear',
    mode: 'canonical',
    titleFa: 'محاسبه سریع تنش برشی عرضی جوارسکی',
    titleEn: 'Jourawski Shear Stress Calculator',
    equationTex: '\\tau = \\frac{VQ}{It}',
    inputs: [
      { key: 'V', symbolTex: 'V', labelFa: 'نیروی برشی', labelEn: 'Shear V', unit: 'kN', defaultValue: 80, step: 5 },
      { key: 'Q', symbolTex: 'Q', labelFa: 'ممان اول سطح', labelEn: 'First Moment Q', unit: '×10³ mm³', defaultValue: 450, min: 0, step: 25 },
      { key: 'I', symbolTex: 'I', labelFa: 'ممان اینرسی', labelEn: 'Inertia I', unit: '×10⁶ mm⁴', defaultValue: 100, min: 0.1, step: 10, positiveOnly: true },
      { key: 't', symbolTex: 't', labelFa: 'ضخامت جان مقطع', labelEn: 'Thickness t', unit: 'mm', defaultValue: 12, min: 1, step: 1, positiveOnly: true },
    ],
    evaluate: ({ V, Q, I, t }) => {
      if (!(I > 0) || !(t > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'MPa', outputSymbolTex: '\\tau', outputLabelFa: 'تنش برشی', outputLabelEn: 'Shear Stress', errorFa: 'I و t باید مثبت باشند.', errorEn: 'I and t must be positive.' };
      }
      const tau = (V * Q) / (I * t);
      return {
        valid: true,
        value: tau,
        formattedValue: fmtNum(tau),
        unit: 'MPa',
        outputSymbolTex: '\\tau',
        outputLabelFa: 'تنش برشی عرضی',
        outputLabelEn: 'Transverse Shear Stress',
      };
    },
  },
  eq_euler_buckling: {
    id: 'eq_euler_buckling',
    mode: 'canonical',
    titleFa: 'محاسبه سریع بار بحرانی کمانش اویلر',
    titleEn: 'Euler Critical Buckling Load Calculator',
    equationTex: 'P_{cr} = \\frac{\\pi^2 EI}{(KL)^2}',
    inputs: [
      { key: 'E', symbolTex: 'E', labelFa: 'مدول الاستیسیته', labelEn: 'Modulus E', unit: 'GPa', defaultValue: 200, min: 1, step: 10, positiveOnly: true },
      { key: 'I', symbolTex: 'I', labelFa: 'ممان اینرسی حداقل', labelEn: 'Min Inertia I', unit: '×10⁶ mm⁴', defaultValue: 35, min: 0.1, step: 5, positiveOnly: true },
      { key: 'K', symbolTex: 'K', labelFa: 'ضریب طول مؤثر', labelEn: 'Effective Length K', unit: '—', defaultValue: 1.0, min: 0.5, max: 2.5, step: 0.1, positiveOnly: true },
      { key: 'L', symbolTex: 'L', labelFa: 'طول ستون', labelEn: 'Length L', unit: 'm', defaultValue: 4.0, min: 0.2, step: 0.25, positiveOnly: true },
    ],
    evaluate: ({ E, I, K, L }) => {
      if (!(E > 0) || !(I > 0) || !(K > 0) || !(L > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN', outputSymbolTex: 'P_{cr}', outputLabelFa: 'بار بحرانی اویلر', outputLabelEn: 'Euler Buckling Load', errorFa: 'تمام پارامترها باید مثبت باشند.', errorEn: 'All inputs must be positive.' };
      }
      const Le = K * L;
      const Pcr = (Math.PI * Math.PI * E * I) / (Le * Le);
      return {
        valid: true,
        value: Pcr,
        formattedValue: fmtNum(Pcr),
        unit: 'kN',
        outputSymbolTex: 'P_{cr}',
        outputLabelFa: 'بار بحرانی کمانش اویلر',
        outputLabelEn: 'Euler Critical Buckling Load',
        interpretationFa: `طول مؤثر کمانش KL = ${fmtNum(Le)} m؛ نصف کردن طول مؤثر، ظرفیت کمانش را ۴ برابر می‌کند.`,
        interpretationEn: `Effective length KL = ${fmtNum(Le)} m; halving KL quadruples elastic buckling capacity.`,
      };
    },
  },
  eq_terzaghi_effective_stress: {
    id: 'eq_terzaghi_effective_stress',
    mode: 'canonical',
    titleFa: 'محاسبه سریع تنش مؤثر خاک (ترزاقی)',
    titleEn: 'Terzaghi Effective Stress Calculator',
    equationTex: "\\sigma' = \\sigma - u_w",
    inputs: [
      { key: 'sigma', symbolTex: '\\sigma', labelFa: 'تنش کل قائم', labelEn: 'Total Stress σ', unit: 'kPa', defaultValue: 180, min: 0, step: 10 },
      { key: 'uw', symbolTex: 'u_w', labelFa: 'فشار آب حفره‌ای', labelEn: 'Pore Pressure u_w', unit: 'kPa', defaultValue: 60, min: 0, step: 5 },
    ],
    evaluate: ({ sigma, uw }) => {
      const eff = sigma - uw;
      return {
        valid: true,
        value: eff,
        formattedValue: fmtNum(eff),
        unit: 'kPa',
        outputSymbolTex: "\\sigma'",
        outputLabelFa: 'تنش مؤثر میان‌دانه‌ای',
        outputLabelEn: 'Effective Intergranular Stress',
        interpretationFa: eff <= 0 ? 'بحرانی! تنش مؤثر صفر شده — خطر روان‌گرایی (Liquefaction) یا جوشش ماسه!' : `مقاومت برشی و تحکیم خاک صرفاً توسط همین تنش مؤثر ${fmtNum(eff)} kPa کنترل می‌شود.`,
        interpretationEn: eff <= 0 ? 'Critical: zero effective stress — liquefaction / quick-sand condition!' : `Soil shear strength and settlement are governed solely by σ′ = ${fmtNum(eff)} kPa.`,
      };
    },
  },
  eq_terzaghi_bearing_capacity: {
    id: 'eq_terzaghi_bearing_capacity',
    mode: 'canonical',
    titleFa: 'محاسبه سریع ظرفیت باربری پی سطحی (ترزاقی)',
    titleEn: 'Terzaghi Ultimate Bearing Capacity Calculator',
    equationTex: "q_u = c'N_c + \\gamma D_f N_q + 0.5\\gamma B N_\\gamma",
    inputs: [
      { key: 'c', symbolTex: "c'", labelFa: 'چسبندگی خاک', labelEn: 'Cohesion c′', unit: 'kPa', defaultValue: 15, min: 0, step: 5 },
      { key: 'phi', symbolTex: "\\varphi'", labelFa: 'زاویه اصطکاک داخلی', labelEn: 'Friction Angle φ′', unit: 'deg', defaultValue: 30, min: 0, max: 45, step: 1 },
      { key: 'gamma', symbolTex: '\\gamma', labelFa: 'وزن مخصوص خاک', labelEn: 'Unit Weight γ', unit: 'kN/m³', defaultValue: 18, min: 8, max: 24, step: 0.5 },
      { key: 'Df', symbolTex: 'D_f', labelFa: 'عمق استقرار پی', labelEn: 'Embedment D_f', unit: 'm', defaultValue: 1.5, min: 0, step: 0.25 },
      { key: 'B', symbolTex: 'B', labelFa: 'عرض پی', labelEn: 'Footing Width B', unit: 'm', defaultValue: 2.0, min: 0.3, step: 0.25, positiveOnly: true },
    ],
    evaluate: ({ c, phi, gamma, Df, B }) => {
      if (phi < 0 || phi > 48 || !(B > 0) || !(gamma > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kPa', outputSymbolTex: 'q_u', outputLabelFa: 'ظرفیت باربری نهایی', outputLabelEn: 'Ultimate Bearing Capacity', errorFa: 'پارامترهای خاک و ابعاد پی در بازه معتبر نیستند.', errorEn: 'Soil parameters or footing width out of valid range.' };
      }
      const rad = (phi * Math.PI) / 180;
      const Nq = Math.exp(Math.PI * Math.tan(rad)) * Math.pow(Math.tan(Math.PI / 4 + rad / 2), 2);
      const Nc = phi < 0.01 ? 5.14 : (Nq - 1) / Math.tan(rad);
      const Ng = 2 * (Nq + 1) * Math.tan(rad);
      const qu = c * Nc + gamma * Df * Nq + 0.5 * gamma * B * Ng;
      return {
        valid: true,
        value: qu,
        formattedValue: fmtNum(qu),
        unit: 'kPa',
        outputSymbolTex: 'q_u',
        outputLabelFa: 'ظرفیت باربری نهایی (پی نواری)',
        outputLabelEn: 'Ultimate Bearing Capacity (Strip)',
        interpretationFa: `با FS = 3، تنش مجاز خاک q_all ≈ ${fmtNum(qu / 3)} kPa (ضرایب: N_c=${Nc.toFixed(1)}, N_q=${Nq.toFixed(1)}, N_γ=${Ng.toFixed(1)}).`,
        interpretationEn: `With FS = 3, allowable bearing pressure q_all ≈ ${fmtNum(qu / 3)} kPa (N_c=${Nc.toFixed(1)}, N_q=${Nq.toFixed(1)}, N_γ=${Ng.toFixed(1)}).`,
      };
    },
  },
  eq_consolidation_tv: {
    id: 'eq_consolidation_tv',
    mode: 'canonical',
    titleFa: 'محاسبه سریع فاکتور زمان تحکیم یک‌بعدی',
    titleEn: '1D Consolidation Time Factor Calculator',
    equationTex: 'T_v = \\frac{c_v t}{H_{dr}^2}',
    inputs: [
      { key: 'cv', symbolTex: 'c_v', labelFa: 'ضریب تحکیم', labelEn: 'Coeff. c_v', unit: 'm²/yr', defaultValue: 2.0, min: 0.01, step: 0.25, positiveOnly: true },
      { key: 't', symbolTex: 't', labelFa: 'زمان سپری‌شده', labelEn: 'Time t', unit: 'yr', defaultValue: 1.5, min: 0, step: 0.25 },
      { key: 'Hdr', symbolTex: 'H_{dr}', labelFa: 'طول مسیر زهکشی', labelEn: 'Drainage Path H_dr', unit: 'm', defaultValue: 3.0, min: 0.1, step: 0.5, positiveOnly: true },
    ],
    evaluate: ({ cv, t, Hdr }) => {
      if (!(Hdr > 0) || cv <= 0 || t < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: 'T_v', outputLabelFa: 'فاکتور زمان', outputLabelEn: 'Time Factor', errorFa: 'c_v و H_dr باید مثبت باشند.', errorEn: 'c_v and H_dr must be positive.' };
      }
      const Tv = (cv * t) / (Hdr * Hdr);
      // Approximate degree of consolidation U (%)
      const U = Tv <= 0.2827 ? Math.sqrt((4 * Tv) / Math.PI) * 100 : (1 - Math.pow(10, -(Tv + 0.0851) / 0.9332)) * 100;
      return {
        valid: true,
        value: Tv,
        formattedValue: fmtNum(Tv),
        unit: 'بی‌بعد',
        outputSymbolTex: 'T_v',
        outputLabelFa: 'فاکتور زمان تحکیم',
        outputLabelEn: 'Consolidation Time Factor',
        interpretationFa: `درجه تحکیم متناظر تقریباً U ≈ ${Math.min(99.9, Math.max(0, U)).toFixed(1)}% است.`,
        interpretationEn: `Corresponding average degree of consolidation is U ≈ ${Math.min(99.9, Math.max(0, U)).toFixed(1)}%.`,
      };
    },
  },
  eq_manning_velocity: {
    id: 'eq_manning_velocity',
    mode: 'canonical',
    titleFa: 'محاسبه سریع سرعت جریان در کانال باز (مانینگ)',
    titleEn: 'Manning Open-Channel Velocity Calculator',
    equationTex: 'V = \\frac{1}{n} R_h^{2/3} S^{1/2}',
    inputs: [
      { key: 'n', symbolTex: 'n', labelFa: 'ضریب زبری مانینگ', labelEn: 'Manning n', unit: '—', defaultValue: 0.015, min: 0.008, max: 0.15, step: 0.001, positiveOnly: true },
      { key: 'Rh', symbolTex: 'R_h', labelFa: 'شعاع هیدرولیکی', labelEn: 'Hydraulic Radius R_h', unit: 'm', defaultValue: 0.8, min: 0.02, step: 0.1, positiveOnly: true },
      { key: 'S', symbolTex: 'S', labelFa: 'شیب بستر کانال', labelEn: 'Channel Slope S', unit: 'm/m', defaultValue: 0.001, min: 0.00005, step: 0.0002, positiveOnly: true },
    ],
    evaluate: ({ n, Rh, S }) => {
      if (!(n > 0) || !(Rh > 0) || !(S > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm/s', outputSymbolTex: 'V', outputLabelFa: 'سرعت جریان', outputLabelEn: 'Flow Velocity', errorFa: 'n، R_h و S باید مثبت باشند.', errorEn: 'n, R_h, and S must be positive.' };
      }
      const V = (1 / n) * Math.pow(Rh, 2 / 3) * Math.sqrt(S);
      return {
        valid: true,
        value: V,
        formattedValue: fmtNum(V),
        unit: 'm/s',
        outputSymbolTex: 'V',
        outputLabelFa: 'سرعت متوسط جریان (SI)',
        outputLabelEn: 'Mean Flow Velocity (SI)',
        interpretationFa: V < 0.6 ? 'سرعت کم: احتمال رسوب‌گذاری در کانال وجود دارد.' : V > 3.5 ? 'سرعت بالا: خطر فرسایش جداره کانال را بررسی کنید.' : 'در بازه سرعت مهندسی ایمن (بدون رسوب و فرسایش).',
        interpretationEn: V < 0.6 ? 'Low velocity: check potential silt deposition.' : V > 3.5 ? 'High velocity: check channel lining scour.' : 'Within typical non-silting, non-scouring design band.',
      };
    },
  },
  eq_rc_flexural_mn: {
    id: 'eq_rc_flexural_mn',
    mode: 'canonical',
    titleFa: 'محاسبه سریع ظرفیت لنگر اسمی تیر بتنی (ACI 318)',
    titleEn: 'RC Beam Nominal Flexural Capacity (M_n)',
    equationTex: "M_n = A_s f_y \\left(d - \\frac{a}{2}\\right),\\; a = \\frac{A_s f_y}{0.85 f'_c b}",
    inputs: [
      { key: 'As', symbolTex: 'A_s', labelFa: 'مساحت میلگرد کششی', labelEn: 'Steel Area A_s', unit: 'mm²', defaultValue: 1200, min: 50, step: 100, positiveOnly: true },
      { key: 'fy', symbolTex: 'f_y', labelFa: 'تنش تسلیم میلگرد', labelEn: 'Yield f_y', unit: 'MPa', defaultValue: 400, min: 200, max: 600, step: 20, positiveOnly: true },
      { key: 'fc', symbolTex: "f'_c", labelFa: 'مقاومت فشاری بتن', labelEn: 'Concrete f′_c', unit: 'MPa', defaultValue: 30, min: 15, max: 80, step: 5, positiveOnly: true },
      { key: 'b', symbolTex: 'b', labelFa: 'عرض مقطع تیر', labelEn: 'Width b', unit: 'mm', defaultValue: 350, min: 100, step: 25, positiveOnly: true },
      { key: 'd', symbolTex: 'd', labelFa: 'عمق مؤثر مقطع', labelEn: 'Effective Depth d', unit: 'mm', defaultValue: 450, min: 100, step: 25, positiveOnly: true },
    ],
    evaluate: ({ As, fy, fc, b, d }) => {
      if (!(As > 0) || !(fy > 0) || !(fc > 0) || !(b > 0) || !(d > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN·m', outputSymbolTex: 'M_n', outputLabelFa: 'لنگر اسمی', outputLabelEn: 'Nominal Moment', errorFa: 'همه ورودی‌های مقطع باید مثبت باشند.', errorEn: 'All section parameters must be positive.' };
      }
      const a = (As * fy) / (0.85 * fc * b);
      if (a >= d) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN·m', outputSymbolTex: 'M_n', outputLabelFa: 'لنگر اسمی', outputLabelEn: 'Nominal Moment', errorFa: 'عمق بلوک فشاری a از عمق مؤثر d بزرگ‌تر شد (مقطع فوق‌آرماتور نامعتبر)!', errorEn: 'Compression block depth a exceeds effective depth d!' };
      }
      const Mn = (As * fy * (d - a / 2)) / 1e6;
      const phiMn = 0.9 * Mn;
      return {
        valid: true,
        value: Mn,
        formattedValue: fmtNum(Mn),
        unit: 'kN·m',
        outputSymbolTex: 'M_n',
        outputLabelFa: 'لنگر مقاوم اسمی مقطع',
        outputLabelEn: 'Nominal Flexural Strength',
        interpretationFa: `عمق بلوک ویتنی a = ${a.toFixed(1)} mm و ظرفیت طراحی (با φ = 0.9) برابر φM_n = ${fmtNum(phiMn)} kN·m.`,
        interpretationEn: `Whitney block depth a = ${a.toFixed(1)} mm; design strength (φ = 0.9) φM_n = ${fmtNum(phiMn)} kN·m.`,
      };
    },
  },
  // --- Expanded University-Wide Tier 1 Canonical Calculators (All 13 Faculties + Physics + Math) ---
  eq_torsion_shear: {
    id: 'eq_torsion_shear',
    mode: 'canonical',
    titleFa: 'محاسبه سریع تنش برشی پیچشی شفت (τ = Tr / J)',
    titleEn: 'Torsional Shear Stress Calculator (τ = Tr / J)',
    equationTex: '\\tau = \\frac{Tr}{J}',
    inputs: [
      { key: 'T', symbolTex: 'T', labelFa: 'گشتاور پیچشی', labelEn: 'Torque T', unit: 'kN·m', defaultValue: 4.0, step: 0.5 },
      { key: 'r', symbolTex: 'r', labelFa: 'شعاع خارجی شفت', labelEn: 'Radius r', unit: 'mm', defaultValue: 50, min: 1, step: 5, positiveOnly: true },
      { key: 'J', symbolTex: 'J', labelFa: 'ممان اینرسی قطبی', labelEn: 'Polar Inertia J', unit: '×10⁶ mm⁴', defaultValue: 9.82, min: 0.05, step: 0.5, positiveOnly: true },
    ],
    evaluate: ({ T, r, J }) => {
      if (!(J > 0) || !(r > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'MPa', outputSymbolTex: '\\tau', outputLabelFa: 'تنش برشی پیچشی', outputLabelEn: 'Torsional Shear', errorFa: 'شعاع و ممان قطبی باید مثبت باشند.', errorEn: 'Radius r and polar inertia J must be positive.' };
      }
      const tau = (T * r) / J;
      return { valid: true, value: tau, formattedValue: fmtNum(tau), unit: 'MPa', outputSymbolTex: '\\tau', outputLabelFa: 'حداکثر تنش برشی پیچشی', outputLabelEn: 'Peak Torsional Shear Stress' };
    },
  },
  eq_thermal_stress: {
    id: 'eq_thermal_stress',
    mode: 'canonical',
    titleFa: 'محاسبه سریع تنش حرارتی عضو مهارشده (σ = −EαΔT)',
    titleEn: 'Restrained Thermal Stress Calculator',
    equationTex: '\\sigma = -E\\alpha\\Delta T',
    inputs: [
      { key: 'E', symbolTex: 'E', labelFa: 'مدول الاستیسیته', labelEn: 'Modulus E', unit: 'GPa', defaultValue: 200, min: 1, step: 10, positiveOnly: true },
      { key: 'alpha', symbolTex: '\\alpha', labelFa: 'ضریب انبساط حرارتی', labelEn: 'Coeff. α', unit: '×10⁻⁶ /°C', defaultValue: 12, min: 0.1, step: 0.5, positiveOnly: true },
      { key: 'dT', symbolTex: '\\Delta T', labelFa: 'تغییر دما', labelEn: 'Temp Change ΔT', unit: '°C', defaultValue: 30, step: 5 },
    ],
    evaluate: ({ E, alpha, dT }) => {
      if (!(E > 0) || !(alpha > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'MPa', outputSymbolTex: '\\sigma', outputLabelFa: 'تنش حرارتی', outputLabelEn: 'Thermal Stress', errorFa: 'E و α باید مثبت باشند.', errorEn: 'E and α must be positive.' };
      }
      // E [GPa]*1000 [MPa] * alpha*1e-6 * dT = E * alpha * dT * 1e-3 MPa
      const sigma = -(E * alpha * dT) / 1000;
      return {
        valid: true,
        value: sigma,
        formattedValue: fmtNum(sigma),
        unit: 'MPa',
        outputSymbolTex: '\\sigma',
        outputLabelFa: 'تنش محوری حرارتی',
        outputLabelEn: 'Restrained Thermal Stress',
        interpretationFa: sigma < 0 ? 'افزایش دما در عضو مهارشده تنش فشاری (منفی) ایجاد می‌کند.' : sigma > 0 ? 'کاهش دما در عضو مهارشده تنش کششی (مثبت) ایجاد می‌کند.' : 'بدون تغییر دما تنش حرارتی صفر است.',
        interpretationEn: sigma < 0 ? 'Heating a restrained bar produces compressive (negative) stress.' : sigma > 0 ? 'Cooling a restrained bar produces tensile (positive) stress.' : 'Zero temperature change yields zero thermal stress.',
      };
    },
  },
  eq_simple_beam_moment: {
    id: 'eq_simple_beam_moment',
    mode: 'canonical',
    titleFa: 'محاسبه سریع لنگر وسط دهانه تیر ساده (M = wL² / 8)',
    titleEn: 'Simply Supported Beam Max Moment (wL² / 8)',
    equationTex: 'M_{\\max} = \\frac{wL^2}{8}',
    inputs: [
      { key: 'w', symbolTex: 'w', labelFa: 'بار گسترده یکنواخت', labelEn: 'Uniform Load w', unit: 'kN/m', defaultValue: 25, min: 0, step: 5 },
      { key: 'L', symbolTex: 'L', labelFa: 'طول دهانه تیر', labelEn: 'Span Length L', unit: 'm', defaultValue: 6.0, min: 0.2, step: 0.5, positiveOnly: true },
    ],
    evaluate: ({ w, L }) => {
      if (!(L > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN·m', outputSymbolTex: 'M_{\\max}', outputLabelFa: 'لنگر بیشینه', outputLabelEn: 'Max Moment', errorFa: 'طول دهانه L باید مثبت باشد.', errorEn: 'Span L must be positive.' };
      }
      const M = (w * L * L) / 8;
      const V = (w * L) / 2;
      return {
        valid: true,
        value: M,
        formattedValue: fmtNum(M),
        unit: 'kN·m',
        outputSymbolTex: 'M_{\\max}',
        outputLabelFa: 'حداکثر لنگر وسط دهانه',
        outputLabelEn: 'Midspan Bending Moment',
        interpretationFa: `واکنش هر تکیه‌گاه و برش بیشینه برابر V_max = wL/2 = ${fmtNum(V)} kN است.`,
        interpretationEn: `Support reaction and peak shear V_max = wL/2 = ${fmtNum(V)} kN.`,
      };
    },
  },
  eq_mohr_coulomb: {
    id: 'eq_mohr_coulomb',
    mode: 'canonical',
    titleFa: 'محاسبه سریع مقاومت برشی خاک (موهر–کولمب)',
    titleEn: 'Mohr–Coulomb Soil Shear Strength Calculator',
    equationTex: "\\tau_f = c' + \\sigma'\\tan\\varphi'",
    inputs: [
      { key: 'c', symbolTex: "c'", labelFa: 'چسبندگی مؤثر', labelEn: 'Cohesion c′', unit: 'kPa', defaultValue: 15, min: 0, step: 5 },
      { key: 'sigma', symbolTex: "\\sigma'", labelFa: 'تنش مؤثر عمودی', labelEn: 'Normal Stress σ′', unit: 'kPa', defaultValue: 120, min: 0, step: 10 },
      { key: 'phi', symbolTex: "\\varphi'", labelFa: 'زاویه اصطکاک داخلی', labelEn: 'Friction Angle φ′', unit: 'deg', defaultValue: 30, min: 0, max: 48, step: 1 },
    ],
    evaluate: ({ c, sigma, phi }) => {
      if (c < 0 || sigma < 0 || phi < 0 || phi >= 60) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kPa', outputSymbolTex: '\\tau_f', outputLabelFa: 'مقاومت برشی', outputLabelEn: 'Shear Strength', errorFa: 'پارامترهای خاک در محدوده معتبر نیستند.', errorEn: 'Invalid soil strength parameters.' };
      }
      const tau = c + sigma * Math.tan((phi * Math.PI) / 180);
      return {
        valid: true,
        value: tau,
        formattedValue: fmtNum(tau),
        unit: 'kPa',
        outputSymbolTex: '\\tau_f',
        outputLabelFa: 'مقاومت برشی نهایی خاک',
        outputLabelEn: 'Soil Shear Strength τ_f',
        interpretationFa: `سهم چسبندگی: ${c.toFixed(1)} kPa + سهم اصطکاک: ${(tau - c).toFixed(1)} kPa.`,
        interpretationEn: `Cohesion: ${c.toFixed(1)} kPa + Friction: ${(tau - c).toFixed(1)} kPa.`,
      };
    },
  },
  eq_darcy_seepage: {
    id: 'eq_darcy_seepage',
    mode: 'canonical',
    titleFa: 'محاسبه سریع سرعت تراوش دارسی در خاک (v = k i)',
    titleEn: 'Darcy Seepage Velocity Calculator (v = k i)',
    equationTex: 'v = k \\cdot i',
    inputs: [
      { key: 'k', symbolTex: 'k', labelFa: 'ضریب نفوذپذیری', labelEn: 'Conductivity k', unit: 'm/s', defaultValue: 0.0005, min: 0, step: 0.0001, positiveOnly: true },
      { key: 'i', symbolTex: 'i', labelFa: 'گرادیان هیدرولیکی', labelEn: 'Gradient i', unit: 'm/m', defaultValue: 0.4, min: 0, step: 0.05 },
    ],
    evaluate: ({ k, i }) => {
      if (k < 0 || i < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm/s', outputSymbolTex: 'v', outputLabelFa: 'سرعت تراوش', outputLabelEn: 'Seepage Velocity', errorFa: 'k و i نمی‌توانند منفی باشند.', errorEn: 'k and i must be non-negative.' };
      }
      const v = k * i;
      return {
        valid: true,
        value: v,
        formattedValue: fmtNum(v),
        unit: 'm/s',
        outputSymbolTex: 'v',
        outputLabelFa: 'سرعت ظاهری دارسی',
        outputLabelEn: 'Darcy Discharge Velocity',
        interpretationFa: i >= 0.9 ? 'هشدار ژئوتکنیکی: گرادیان نزدیک به گرادیان بحرانی جوشش ماسه (i_cr ≈ 1.0) است!' : `معادل دبی ${(v * 86400).toFixed(2)} متر مکعب در روز به ازای هر متر مربع مقطع خاک.`,
        interpretationEn: i >= 0.9 ? 'Warning: hydraulic gradient approaches quick-sand critical gradient (i_cr ≈ 1.0)!' : `Equivalent to ${(v * 86400).toFixed(2)} m³/day per m² of gross soil area.`,
      };
    },
  },
  eq_consolidation_settlement: {
    id: 'eq_consolidation_settlement',
    mode: 'canonical',
    titleFa: 'محاسبه سریع نشست تحکیم اولیه رس (S_c)',
    titleEn: 'Primary Consolidation Settlement Calculator (S_c)',
    equationTex: "S_c = \\frac{C_c H_0}{1 + e_0}\\log_{10}\\left(\\frac{\\sigma'_0 + \\Delta\\sigma'}{\\sigma'_0}\\right)",
    inputs: [
      { key: 'Cc', symbolTex: 'C_c', labelFa: 'شاخص تراکم رس', labelEn: 'Compression Index C_c', unit: '—', defaultValue: 0.30, min: 0.01, max: 1.5, step: 0.02, positiveOnly: true },
      { key: 'H0', symbolTex: 'H_0', labelFa: 'ضخامت لایه رس', labelEn: 'Clay Thickness H_0', unit: 'm', defaultValue: 4.0, min: 0.1, step: 0.5, positiveOnly: true },
      { key: 'e0', symbolTex: 'e_0', labelFa: 'نسبت تخلخل اولیه', labelEn: 'Initial Void Ratio e_0', unit: '—', defaultValue: 0.90, min: 0.2, max: 3.0, step: 0.05, positiveOnly: true },
      { key: 's0', symbolTex: "\\sigma'_0", labelFa: 'تنش مؤثر اولیه', labelEn: 'Initial σ′_0', unit: 'kPa', defaultValue: 100, min: 5, step: 10, positiveOnly: true },
      { key: 'ds', symbolTex: "\\Delta\\sigma'", labelFa: 'افزایش تنش پی', labelEn: 'Stress Inc. Δσ′', unit: 'kPa', defaultValue: 60, min: 0, step: 10 },
    ],
    evaluate: ({ Cc, H0, e0, s0, ds }) => {
      if (!(Cc > 0) || !(H0 > 0) || e0 <= 0 || !(s0 > 0) || ds < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'mm', outputSymbolTex: 'S_c', outputLabelFa: 'نشست تحکیم', outputLabelEn: 'Settlement S_c', errorFa: 'پارامترهای لایه رس باید در بازه مثبت باشند.', errorEn: 'Clay parameters must be positive.' };
      }
      const Sc_mm = ((Cc * H0) / (1 + e0)) * Math.log10((s0 + ds) / s0) * 1000;
      return {
        valid: true,
        value: Sc_mm,
        formattedValue: fmtNum(Sc_mm),
        unit: 'mm',
        outputSymbolTex: 'S_c',
        outputLabelFa: 'نشست نهایی تحکیم اولیه',
        outputLabelEn: 'Ultimate Primary Settlement',
        interpretationFa: Sc_mm > 50 ? 'هشدار: نشست از ۵۰ میلی‌متر بیشتر است؛ نیاز به پی گسترده، شمع یا بهسازی خاک را بررسی کنید.' : 'در بازه متعارف نشست پی‌های سطحی قرار دارد.',
        interpretationEn: Sc_mm > 50 ? 'Alert: settlement exceeds 50 mm; evaluate mat, piles, or ground improvement.' : 'Within typical shallow-foundation settlement bounds.',
      };
    },
  },
  eq_rankine_ka: {
    id: 'eq_rankine_ka',
    mode: 'canonical',
    titleFa: 'محاسبه سریع ضریب فشار فعال و مقاوم رانکین (K_a, K_p)',
    titleEn: 'Rankine Active & Passive Earth Pressure Calculator',
    equationTex: "K_a = \\tan^2\\left(45^\\circ - \\frac{\\varphi'}{2}\\right)",
    inputs: [
      { key: 'phi', symbolTex: "\\varphi'", labelFa: 'زاویه اصطکاک داخلی خاک', labelEn: 'Friction Angle φ′', unit: 'deg', defaultValue: 30, min: 0, max: 48, step: 1 },
    ],
    evaluate: ({ phi }) => {
      if (phi < 0 || phi >= 60) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: 'K_a', outputLabelFa: 'ضریب فعال رانکین', outputLabelEn: 'Rankine K_a', errorFa: 'زاویه اصطکاک داخلی باید بین 0 تا 55 درجه باشد.', errorEn: 'Friction angle must be between 0° and 55°.' };
      }
      const rad = ((45 - phi / 2) * Math.PI) / 180;
      const Ka = Math.pow(Math.tan(rad), 2);
      const Kp = 1 / Ka;
      const K0 = 1 - Math.sin((phi * Math.PI) / 180);
      return {
        valid: true,
        value: Ka,
        formattedValue: fmtNum(Ka),
        unit: 'بی‌بعد',
        outputSymbolTex: 'K_a',
        outputLabelFa: 'ضریب فشار جانبی فعال',
        outputLabelEn: 'Active Earth Pressure Coeff.',
        interpretationFa: `ضریب سکون جکی K_0 = ${fmtNum(K0)} و ضریب فشار مقاوم K_p = ${fmtNum(Kp)}.`,
        interpretationEn: `At-rest Jaky K_0 = ${fmtNum(K0)} and passive coefficient K_p = ${fmtNum(Kp)}.`,
      };
    },
  },
  eq_aashto_ssd: {
    id: 'eq_aashto_ssd',
    mode: 'canonical',
    titleFa: 'محاسبه سریع مسافت دید توقف ایمن راه (AASHTO SSD)',
    titleEn: 'AASHTO Stopping Sight Distance Calculator (SSD)',
    equationTex: '\\text{SSD} = 0.278 V t + \\frac{V^2}{254(a/9.81 + G)}',
    inputs: [
      { key: 'V', symbolTex: 'V', labelFa: 'سرعت طرح جاده', labelEn: 'Design Speed V', unit: 'km/h', defaultValue: 90, min: 20, max: 140, step: 10, positiveOnly: true },
      { key: 't', symbolTex: 't', labelFa: 'زمان واکنش راننده', labelEn: 'Reaction Time t', unit: 's', defaultValue: 2.5, min: 0.5, max: 5, step: 0.25, positiveOnly: true },
      { key: 'a', symbolTex: 'a', labelFa: 'شتاب ترمزگیری', labelEn: 'Deceleration a', unit: 'm/s²', defaultValue: 3.4, min: 1.0, max: 6.0, step: 0.2, positiveOnly: true },
      { key: 'G', symbolTex: 'G', labelFa: 'شیب طولی (+ سربالایی)', labelEn: 'Grade G (+ uphill)', unit: 'm/m', defaultValue: 0, min: -0.12, max: 0.12, step: 0.01 },
    ],
    evaluate: ({ V, t, a, G }) => {
      const denom = a / 9.81 + G;
      if (!(V > 0) || !(t > 0) || denom <= 0.02) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm', outputSymbolTex: '\\text{SSD}', outputLabelFa: 'مسافت دید توقف', outputLabelEn: 'Stopping Sight Distance', errorFa: 'سرعت، زمان واکنش یا شیب نامعتبر است.', errorEn: 'Invalid speed, reaction time, or downgrade.' };
      }
      const dReact = 0.278 * V * t;
      const dBrake = (V * V) / (254 * denom);
      const ssd = dReact + dBrake;
      return {
        valid: true,
        value: ssd,
        formattedValue: fmtNum(ssd),
        unit: 'm',
        outputSymbolTex: '\\text{SSD}',
        outputLabelFa: 'حداقل مسافت دید توقف',
        outputLabelEn: 'Minimum Stopping Sight Distance',
        interpretationFa: `مسافت واکنش: ${dReact.toFixed(1)} m + مسافت ترمزگیری: ${dBrake.toFixed(1)} m.`,
        interpretationEn: `Reaction distance: ${dReact.toFixed(1)} m + Braking distance: ${dBrake.toFixed(1)} m.`,
      };
    },
  },
  eq_horizontal_curve_r: {
    id: 'eq_horizontal_curve_r',
    mode: 'canonical',
    titleFa: 'محاسبه سریع حداقل شعاع قوس افقی راه (AASHTO)',
    titleEn: 'Minimum Horizontal Curve Radius Calculator',
    equationTex: 'R_{\\min} = \\frac{V^2}{127(e + f_s)}',
    inputs: [
      { key: 'V', symbolTex: 'V', labelFa: 'سرعت طرح', labelEn: 'Design Speed V', unit: 'km/h', defaultValue: 80, min: 20, max: 140, step: 10, positiveOnly: true },
      { key: 'e', symbolTex: 'e', labelFa: 'بربلندی (شیب عرضی)', labelEn: 'Superelevation e', unit: 'm/m', defaultValue: 0.06, min: 0, max: 0.12, step: 0.01 },
      { key: 'fs', symbolTex: 'f_s', labelFa: 'ضریب اصطکاک جانبی', labelEn: 'Side Friction f_s', unit: '—', defaultValue: 0.14, min: 0.04, max: 0.30, step: 0.01, positiveOnly: true },
    ],
    evaluate: ({ V, e, fs }) => {
      if (!(V > 0) || e + fs <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm', outputSymbolTex: 'R_{\\min}', outputLabelFa: 'شعاع حداقل قوس', outputLabelEn: 'Min Radius', errorFa: 'پارامترهای قوس باید مثبت باشند.', errorEn: 'Curve parameters must be positive.' };
      }
      const R = (V * V) / (127 * (e + fs));
      return { valid: true, value: R, formattedValue: fmtNum(R), unit: 'm', outputSymbolTex: 'R_{\\min}', outputLabelFa: 'حداقل شعاع ایمن پیچ افقی', outputLabelEn: 'Minimum Safe Horizontal Curve Radius' };
    },
  },
  eq_traffic_flow_qkv: {
    id: 'eq_traffic_flow_qkv',
    mode: 'canonical',
    titleFa: 'محاسبه سریع حجم جریان ترافیک (q = k · v)',
    titleEn: 'Traffic Stream Flow Calculator (q = k · v)',
    equationTex: 'q = k \\cdot v',
    inputs: [
      { key: 'k', symbolTex: 'k', labelFa: 'تراکم ترافیک', labelEn: 'Density k', unit: 'veh/km', defaultValue: 25, min: 0, max: 180, step: 5 },
      { key: 'v', symbolTex: 'v', labelFa: 'سرعت میانگین مکانی', labelEn: 'Space-Mean Speed v', unit: 'km/h', defaultValue: 75, min: 0, max: 140, step: 5 },
    ],
    evaluate: ({ k, v }) => {
      if (k < 0 || v < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'veh/h', outputSymbolTex: 'q', outputLabelFa: 'جریان ترافیک', outputLabelEn: 'Traffic Flow', errorFa: 'تراکم و سرعت نباید منفی باشند.', errorEn: 'Density and speed must be non-negative.' };
      }
      const q = k * v;
      return {
        valid: true,
        value: q,
        formattedValue: fmtNum(q),
        unit: 'veh/h',
        outputSymbolTex: 'q',
        outputLabelFa: 'نرخ جریان ترافیک ساعتی',
        outputLabelEn: 'Traffic Flow Rate (veh/h)',
        interpretationFa: q > 2000 ? 'نزدیک به ظرفیت اشباع یک خط آزادراه (~2200–2400 veh/h/ln).' : 'در محدوده جریان آزاد تا میانی یک خط عبوری.',
        interpretationEn: q > 2000 ? 'Near single-lane freeway capacity (~2200–2400 veh/h/ln).' : 'Within free-flow to moderate single-lane demand.',
      };
    },
  },
  eq_aci_ec: {
    id: 'eq_aci_ec',
    mode: 'canonical',
    titleFa: 'محاسبه سریع مدول الاستیسیته بتن (ACI 318)',
    titleEn: 'ACI 318 Concrete Modulus Calculator (E_c)',
    equationTex: "E_c = 4700\\sqrt{f'_c}",
    inputs: [
      { key: 'fc', symbolTex: "f'_c", labelFa: 'مقاومت فشاری ۲۸ روزه بتن', labelEn: 'Concrete Strength f′_c', unit: 'MPa', defaultValue: 30, min: 15, max: 90, step: 5, positiveOnly: true },
    ],
    evaluate: ({ fc }) => {
      if (!(fc > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'MPa', outputSymbolTex: 'E_c', outputLabelFa: 'مدول الاستیسیته بتن', outputLabelEn: 'Concrete Modulus E_c', errorFa: 'مقاومت بتن f′_c باید مثبت باشد.', errorEn: 'f′_c must be positive.' };
      }
      const Ec = 4700 * Math.sqrt(fc);
      return {
        valid: true,
        value: Ec,
        formattedValue: fmtNum(Ec),
        unit: 'MPa',
        outputSymbolTex: 'E_c',
        outputLabelFa: 'مدول الاستیسیته سکانتی بتن',
        outputLabelEn: 'Secant Elastic Modulus E_c',
        interpretationFa: `معادل ${(Ec / 1000).toFixed(2)} GPa؛ نسبت مدولی فولاد به بتن n = E_s/E_c ≈ ${(200000 / Ec).toFixed(2)}.`,
        interpretationEn: `Equals ${(Ec / 1000).toFixed(2)} GPa; steel-to-concrete modular ratio n = E_s/E_c ≈ ${(200000 / Ec).toFixed(2)}.`,
      };
    },
  },
  eq_aci_vc: {
    id: 'eq_aci_vc',
    mode: 'canonical',
    titleFa: 'محاسبه سریع مقاومت برشی بتن (ACI 318 V_c)',
    titleEn: 'ACI 318 Concrete Shear Capacity (V_c)',
    equationTex: "V_c = 0.17\\lambda\\sqrt{f'_c}\\,b_w d",
    inputs: [
      { key: 'fc', symbolTex: "f'_c", labelFa: 'مقاومت فشاری بتن', labelEn: 'Concrete f′_c', unit: 'MPa', defaultValue: 30, min: 15, max: 70, step: 5, positiveOnly: true },
      { key: 'bw', symbolTex: 'b_w', labelFa: 'عرض جان تیر', labelEn: 'Web Width b_w', unit: 'mm', defaultValue: 350, min: 100, step: 25, positiveOnly: true },
      { key: 'd', symbolTex: 'd', labelFa: 'عمق مؤثر مقطع', labelEn: 'Effective Depth d', unit: 'mm', defaultValue: 450, min: 100, step: 25, positiveOnly: true },
      { key: 'lam', symbolTex: '\\lambda', labelFa: 'ضریب بتن سبک (معمولی=1)', labelEn: 'Lightweight λ', unit: '—', defaultValue: 1.0, min: 0.75, max: 1.0, step: 0.05, positiveOnly: true },
    ],
    evaluate: ({ fc, bw, d, lam }) => {
      if (!(fc > 0) || !(bw > 0) || !(d > 0) || !(lam > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN', outputSymbolTex: 'V_c', outputLabelFa: 'مقاومت برشی بتن', outputLabelEn: 'Concrete Shear V_c', errorFa: 'همه ورودی‌ها باید مثبت باشند.', errorEn: 'All inputs must be positive.' };
      }
      const Vc = (0.17 * lam * Math.sqrt(fc) * bw * d) / 1000;
      return {
        valid: true,
        value: Vc,
        formattedValue: fmtNum(Vc),
        unit: 'kN',
        outputSymbolTex: 'V_c',
        outputLabelFa: 'مقاومت برشی اسمی بتن',
        outputLabelEn: 'Nominal Concrete Shear Strength',
        interpretationFa: `ظرفیت برشی طراحی بتن (با φ = 0.75) برابر φV_c = ${fmtNum(0.75 * Vc)} kN است.`,
        interpretationEn: `Factored concrete shear resistance (φ = 0.75): φV_c = ${fmtNum(0.75 * Vc)} kN.`,
      };
    },
  },
  eq_aci_vs: {
    id: 'eq_aci_vs',
    mode: 'canonical',
    titleFa: 'محاسبه سریع مقاومت برشی خاموت‌ها (V_s = A_v f_yt d / s)',
    titleEn: 'RC Stirrup Shear Strength Calculator (V_s)',
    equationTex: 'V_s = \\frac{A_v f_{yt} d}{s}',
    inputs: [
      { key: 'Av', symbolTex: 'A_v', labelFa: 'مساحت ساق‌های خاموت', labelEn: 'Stirrup Area A_v', unit: 'mm²', defaultValue: 157, min: 20, step: 10, positiveOnly: true },
      { key: 'fyt', symbolTex: 'f_{yt}', labelFa: 'تنش تسلیم خاموت', labelEn: 'Stirrup Yield f_yt', unit: 'MPa', defaultValue: 400, min: 240, max: 500, step: 20, positiveOnly: true },
      { key: 'd', symbolTex: 'd', labelFa: 'عمق مؤثر تیر', labelEn: 'Effective Depth d', unit: 'mm', defaultValue: 450, min: 100, step: 25, positiveOnly: true },
      { key: 's', symbolTex: 's', labelFa: 'فاصله خاموت‌ها', labelEn: 'Spacing s', unit: 'mm', defaultValue: 150, min: 40, max: 600, step: 10, positiveOnly: true },
    ],
    evaluate: ({ Av, fyt, d, s }) => {
      if (!(Av > 0) || !(fyt > 0) || !(d > 0) || !(s > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN', outputSymbolTex: 'V_s', outputLabelFa: 'برش خاموت', outputLabelEn: 'Stirrup Shear V_s', errorFa: 'همه ورودی‌ها باید مثبت باشند.', errorEn: 'All inputs must be positive.' };
      }
      const Vs = (Av * fyt * d) / (s * 1000);
      return {
        valid: true,
        value: Vs,
        formattedValue: fmtNum(Vs),
        unit: 'kN',
        outputSymbolTex: 'V_s',
        outputLabelFa: 'مقاومت برشی اسمی خاموت‌ها',
        outputLabelEn: 'Nominal Stirrup Shear Capacity',
        interpretationFa: s > d / 2 ? 'توجه: فاصله خاموت s از d/2 بیشتر شده؛ حداکثر فاصله مجاز آیین‌نامه را کنترل کنید.' : `سهم طراحی خاموت‌ها (با φ = 0.75) برابر φV_s = ${fmtNum(0.75 * Vs)} kN است.`,
        interpretationEn: s > d / 2 ? 'Note: stirrup spacing s exceeds d/2; verify ACI max spacing limits.' : `Design stirrup contribution (φ = 0.75): φV_s = ${fmtNum(0.75 * Vs)} kN.`,
      };
    },
  },
  eq_steel_mp: {
    id: 'eq_steel_mp',
    mode: 'canonical',
    titleFa: 'محاسبه سریع لنگر پلاستیک مقطع فولادی (M_p = F_y Z_x)',
    titleEn: 'Steel Plastic Moment Calculator (M_p = F_y Z_x)',
    equationTex: 'M_p = F_y Z_x',
    inputs: [
      { key: 'Fy', symbolTex: 'F_y', labelFa: 'تنش تسلیم فولاد', labelEn: 'Yield Stress F_y', unit: 'MPa', defaultValue: 240, min: 150, max: 550, step: 10, positiveOnly: true },
      { key: 'Zx', symbolTex: 'Z_x', labelFa: 'اساس مقطع پلاستیک', labelEn: 'Plastic Modulus Z_x', unit: 'cm³', defaultValue: 628, min: 10, step: 20, positiveOnly: true },
    ],
    evaluate: ({ Fy, Zx }) => {
      if (!(Fy > 0) || !(Zx > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN·m', outputSymbolTex: 'M_p', outputLabelFa: 'لنگر پلاستیک', outputLabelEn: 'Plastic Moment M_p', errorFa: 'F_y و Z_x باید مثبت باشند.', errorEn: 'F_y and Z_x must be positive.' };
      }
      // Fy [MPa = N/mm²] * Zx [cm³ = 1000 mm³] / 1e6 = Fy * Zx / 1000 kN·m
      const Mp = (Fy * Zx) / 1000;
      return {
        valid: true,
        value: Mp,
        formattedValue: fmtNum(Mp),
        unit: 'kN·m',
        outputSymbolTex: 'M_p',
        outputLabelFa: 'ظرفیت لنگر پلاستیک مقطع',
        outputLabelEn: 'Plastic Moment Capacity M_p',
        interpretationFa: `ظرفیت خمشی طراحی LRFD برای مقطع فشرده (φ_b = 0.90): φM_p = ${fmtNum(0.9 * Mp)} kN·m.`,
        interpretationEn: `LRFD design bending strength for compact section (φ_b = 0.90): φM_p = ${fmtNum(0.9 * Mp)} kN·m.`,
      };
    },
  },
  eq_slenderness_ratio: {
    id: 'eq_slenderness_ratio',
    mode: 'canonical',
    titleFa: 'محاسبه سریع نسبت لاغری ستون (λ = KL / r)',
    titleEn: 'Column Slenderness Ratio Calculator (KL / r)',
    equationTex: '\\lambda = \\frac{KL}{r}',
    inputs: [
      { key: 'K', symbolTex: 'K', labelFa: 'ضریب طول مؤثر', labelEn: 'Effective Factor K', unit: '—', defaultValue: 1.0, min: 0.5, max: 2.5, step: 0.1, positiveOnly: true },
      { key: 'L', symbolTex: 'L', labelFa: 'ارتفاع آزاد ستون', labelEn: 'Column Length L', unit: 'm', defaultValue: 3.6, min: 0.2, step: 0.2, positiveOnly: true },
      { key: 'r', symbolTex: 'r', labelFa: 'شعاع ژیراسیون حداقل', labelEn: 'Min Radius r', unit: 'mm', defaultValue: 55, min: 5, step: 5, positiveOnly: true },
    ],
    evaluate: ({ K, L, r }) => {
      if (!(K > 0) || !(L > 0) || !(r > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: '\\lambda', outputLabelFa: 'نسبت لاغری', outputLabelEn: 'Slenderness λ', errorFa: 'همه ورودی‌ها باید مثبت باشند.', errorEn: 'All inputs must be positive.' };
      }
      const lam = (K * L * 1000) / r;
      return {
        valid: true,
        value: lam,
        formattedValue: fmtNum(lam),
        unit: 'بی‌بعد',
        outputSymbolTex: '\\lambda',
        outputLabelFa: 'نسبت لاغری ستون',
        outputLabelEn: 'Column Slenderness Ratio',
        interpretationFa: lam > 200 ? 'هشدار آیین‌نامه (مبحث ۱۰ / AISC): نسبت لاغری ستون فشاری از حد مجاز 200 فراتر رفته است!' : 'در محدوده مجاز لاغری اعضای فشاری (KL/r ≤ 200).',
        interpretationEn: lam > 200 ? 'AISC Warning: compression member slenderness exceeds recommended limit of 200!' : 'Within standard AISC compression slenderness limit (≤ 200).',
      };
    },
  },
  eq_continuity_qav: {
    id: 'eq_continuity_qav',
    mode: 'canonical',
    titleFa: 'محاسبه سریع دبی جریان سیال (Q = A · V)',
    titleEn: 'Fluid Continuity Discharge Calculator (Q = A · V)',
    equationTex: 'Q = A \\cdot V',
    inputs: [
      { key: 'A', symbolTex: 'A', labelFa: 'سطح مقطع جریان', labelEn: 'Flow Area A', unit: 'm²', defaultValue: 0.25, min: 0.001, step: 0.05, positiveOnly: true },
      { key: 'V', symbolTex: 'V', labelFa: 'سرعت متوسط جریان', labelEn: 'Velocity V', unit: 'm/s', defaultValue: 1.8, min: 0, step: 0.2 },
    ],
    evaluate: ({ A, V }) => {
      if (!(A > 0) || V < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm³/s', outputSymbolTex: 'Q', outputLabelFa: 'دبی حجمی', outputLabelEn: 'Discharge Q', errorFa: 'A باید مثبت و V غیرمنفی باشد.', errorEn: 'A must be positive and V non-negative.' };
      }
      const Q = A * V;
      return {
        valid: true,
        value: Q,
        formattedValue: fmtNum(Q),
        unit: 'm³/s',
        outputSymbolTex: 'Q',
        outputLabelFa: 'دبی حجمی جریان',
        outputLabelEn: 'Volumetric Flow Rate Q',
        interpretationFa: `معادل ${(Q * 1000).toFixed(1)} لیتر بر ثانیه (L/s).`,
        interpretationEn: `Equivalent to ${(Q * 1000).toFixed(1)} L/s.`,
      };
    },
  },
  eq_reynolds: {
    id: 'eq_reynolds',
    mode: 'canonical',
    titleFa: 'محاسبه سریع عدد رینولدز و تشخیص رژیم جریان',
    titleEn: 'Reynolds Number & Flow Regime Calculator',
    equationTex: '\\text{Re} = \\frac{\\rho V D}{\\mu}',
    inputs: [
      { key: 'rho', symbolTex: '\\rho', labelFa: 'چگالی سیال (آب=1000)', labelEn: 'Density ρ', unit: 'kg/m³', defaultValue: 1000, min: 0.1, step: 50, positiveOnly: true },
      { key: 'V', symbolTex: 'V', labelFa: 'سرعت جریان', labelEn: 'Velocity V', unit: 'm/s', defaultValue: 1.5, min: 0, step: 0.2 },
      { key: 'D', symbolTex: 'D', labelFa: 'قطر داخلی لوله', labelEn: 'Diameter D', unit: 'm', defaultValue: 0.2, min: 0.005, step: 0.05, positiveOnly: true },
      { key: 'mu', symbolTex: '\\mu', labelFa: 'ویسکوزیته دینامیکی', labelEn: 'Viscosity μ', unit: 'Pa·s', defaultValue: 0.001, min: 0.00001, step: 0.0002, positiveOnly: true },
    ],
    evaluate: ({ rho, V, D, mu }) => {
      if (!(rho > 0) || V < 0 || !(D > 0) || !(mu > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: '\\text{Re}', outputLabelFa: 'عدد رینولدز', outputLabelEn: 'Reynolds Number', errorFa: 'پارامترهای سیال و لوله باید مثبت باشند.', errorEn: 'Fluid and pipe inputs must be positive.' };
      }
      const Re = (rho * V * D) / mu;
      const regFa = Re < 2000 ? 'جریان آرام (Laminar: Re < 2000)' : Re <= 4000 ? 'ناحیه گذار (Transitional: 2000–4000)' : 'جریان آشفته (Turbulent: Re > 4000)';
      const regEn = Re < 2000 ? 'Laminar flow (Re < 2000)' : Re <= 4000 ? 'Transitional regime (2000–4000)' : 'Turbulent flow (Re > 4000)';
      return { valid: true, value: Re, formattedValue: fmtNum(Re), unit: 'بی‌بعد', outputSymbolTex: '\\text{Re}', outputLabelFa: 'عدد رینولدز', outputLabelEn: 'Reynolds Number', interpretationFa: regFa, interpretationEn: regEn };
    },
  },
  eq_froude: {
    id: 'eq_froude',
    mode: 'canonical',
    titleFa: 'محاسبه سریع عدد فرود در کانال باز (Fr = V / √gy)',
    titleEn: 'Open-Channel Froude Number Calculator',
    equationTex: '\\text{Fr} = \\frac{V}{\\sqrt{g y}}',
    inputs: [
      { key: 'V', symbolTex: 'V', labelFa: 'سرعت متوسط جریان', labelEn: 'Velocity V', unit: 'm/s', defaultValue: 1.5, min: 0, step: 0.2 },
      { key: 'y', symbolTex: 'y', labelFa: 'عمق هیدرولیکی جریان', labelEn: 'Hydraulic Depth y', unit: 'm', defaultValue: 1.0, min: 0.02, step: 0.1, positiveOnly: true },
    ],
    evaluate: ({ V, y }) => {
      if (V < 0 || !(y > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: '\\text{Fr}', outputLabelFa: 'عدد فرود', outputLabelEn: 'Froude Number', errorFa: 'عمق y باید مثبت و سرعت غیرمنفی باشد.', errorEn: 'Depth y must be positive and V non-negative.' };
      }
      const Fr = V / Math.sqrt(9.81 * y);
      const regFa = Math.abs(Fr - 1) < 0.03 ? 'جریان بحرانی (Fr ≈ 1)' : Fr < 1 ? 'جریان زیربحرانی / آرام (Subcritical: Fr < 1)' : 'جریان فوق‌بحرانی / تند (Supercritical: Fr > 1)';
      const regEn = Math.abs(Fr - 1) < 0.03 ? 'Critical flow (Fr ≈ 1)' : Fr < 1 ? 'Subcritical flow (Fr < 1)' : 'Supercritical flow (Fr > 1)';
      return { valid: true, value: Fr, formattedValue: fmtNum(Fr), unit: 'بی‌بعد', outputSymbolTex: '\\text{Fr}', outputLabelFa: 'عدد فرود', outputLabelEn: 'Froude Number', interpretationFa: regFa, interpretationEn: regEn };
    },
  },
  eq_darcy_weisbach: {
    id: 'eq_darcy_weisbach',
    mode: 'canonical',
    titleFa: 'محاسبه سریع افت هد اصطکاکی لوله (دارسی–وایسباخ)',
    titleEn: 'Darcy–Weisbach Friction Head Loss Calculator',
    equationTex: 'h_f = f \\frac{L}{D} \\frac{V^2}{2g}',
    inputs: [
      { key: 'f', symbolTex: 'f', labelFa: 'ضریب اصطکاک مودی', labelEn: 'Friction Factor f', unit: '—', defaultValue: 0.02, min: 0.005, max: 0.1, step: 0.002, positiveOnly: true },
      { key: 'L', symbolTex: 'L', labelFa: 'طول خط لوله', labelEn: 'Pipe Length L', unit: 'm', defaultValue: 500, min: 1, step: 50, positiveOnly: true },
      { key: 'D', symbolTex: 'D', labelFa: 'قطر داخلی لوله', labelEn: 'Diameter D', unit: 'm', defaultValue: 0.25, min: 0.01, step: 0.05, positiveOnly: true },
      { key: 'V', symbolTex: 'V', labelFa: 'سرعت جریان', labelEn: 'Velocity V', unit: 'm/s', defaultValue: 1.8, min: 0, step: 0.2 },
    ],
    evaluate: ({ f, L, D, V }) => {
      if (!(f > 0) || !(L > 0) || !(D > 0) || V < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm', outputSymbolTex: 'h_f', outputLabelFa: 'افت هد اصطکاکی', outputLabelEn: 'Head Loss h_f', errorFa: 'ورودی‌های لوله باید مثبت باشند.', errorEn: 'Pipe inputs must be positive.' };
      }
      const hf = f * (L / D) * ((V * V) / (2 * 9.81));
      return {
        valid: true,
        value: hf,
        formattedValue: fmtNum(hf),
        unit: 'm',
        outputSymbolTex: 'h_f',
        outputLabelFa: 'افت هد اصطکاکی طولی',
        outputLabelEn: 'Friction Head Loss (m water)',
        interpretationFa: `معادل افت فشار ΔP = γ·h_f ≈ ${(9.81 * hf).toFixed(1)} kPa در طول لوله.`,
        interpretationEn: `Equivalent pressure drop ΔP = γ·h_f ≈ ${(9.81 * hf).toFixed(1)} kPa.`,
      };
    },
  },
  eq_rational_runoff: {
    id: 'eq_rational_runoff',
    mode: 'canonical',
    titleFa: 'محاسبه سریع دبی اوج سیلاب به روش منطقی (Q = CiA)',
    titleEn: 'Rational Method Peak Runoff Calculator (Q = CiA)',
    equationTex: 'Q = \\frac{C \\cdot i \\cdot A}{360}',
    inputs: [
      { key: 'C', symbolTex: 'C', labelFa: 'ضریب رواناب حوضه', labelEn: 'Runoff Coeff. C', unit: '—', defaultValue: 0.75, min: 0.05, max: 1.0, step: 0.05, positiveOnly: true },
      { key: 'i', symbolTex: 'i', labelFa: 'شدت بارندگی طرح', labelEn: 'Rainfall Intensity i', unit: 'mm/hr', defaultValue: 45, min: 1, step: 5, positiveOnly: true },
      { key: 'A', symbolTex: 'A', labelFa: 'مساحت حوضه آبریز', labelEn: 'Catchment Area A', unit: 'ha', defaultValue: 12, min: 0.1, step: 1, positiveOnly: true },
    ],
    evaluate: ({ C, i, A }) => {
      if (!(C > 0) || C > 1 || !(i > 0) || !(A > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm³/s', outputSymbolTex: 'Q', outputLabelFa: 'دبی اوج سیلاب', outputLabelEn: 'Peak Runoff Q', errorFa: 'ضریب رواناب (0 تا 1)، شدت بارش و مساحت باید معتبر باشند.', errorEn: 'Valid C (0–1), i, and A are required.' };
      }
      const Q = (C * i * A) / 360;
      return { valid: true, value: Q, formattedValue: fmtNum(Q), unit: 'm³/s', outputSymbolTex: 'Q', outputLabelFa: 'دبی اوج رواناب شهری', outputLabelEn: 'Peak Stormwater Discharge' };
    },
  },
  eq_compound_interest: {
    id: 'eq_compound_interest',
    mode: 'canonical',
    titleFa: 'محاسبه سریع ارزش آینده سرمایه (F = P(1+i)ⁿ)',
    titleEn: 'Engineering Economics Compound Future Value',
    equationTex: 'F = P(1 + i)^n',
    inputs: [
      { key: 'P', symbolTex: 'P', labelFa: 'ارزش حاضر (سرمایه)', labelEn: 'Present Value P', unit: 'واحد', defaultValue: 1000, min: 0, step: 100 },
      { key: 'i', symbolTex: 'i', labelFa: 'نرخ بهره سالانه (%)', labelEn: 'Interest Rate i (%)', unit: '%', defaultValue: 12, min: 0, max: 100, step: 1 },
      { key: 'n', symbolTex: 'n', labelFa: 'تعداد دوره‌ها', labelEn: 'Periods n', unit: 'سال', defaultValue: 5, min: 0, max: 60, step: 1 },
    ],
    evaluate: ({ P, i, n }) => {
      if (P < 0 || i < 0 || n < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'واحد', outputSymbolTex: 'F', outputLabelFa: 'ارزش آینده', outputLabelEn: 'Future Value F', errorFa: 'مقادیر مالی نمی‌توانند منفی باشند.', errorEn: 'Financial inputs must be non-negative.' };
      }
      const F = P * Math.pow(1 + i / 100, n);
      return {
        valid: true,
        value: F,
        formattedValue: fmtNum(F),
        unit: 'واحد پولی',
        outputSymbolTex: 'F',
        outputLabelFa: 'ارزش آینده معادل',
        outputLabelEn: 'Compound Future Value',
        interpretationFa: `ضریب رشد سرمایه (F/P) = ${fmtNum(Math.pow(1 + i / 100, n))}.`,
        interpretationEn: `Compound amount factor (F/P) = ${fmtNum(Math.pow(1 + i / 100, n))}.`,
      };
    },
  },
  eq_evm_spi: {
    id: 'eq_evm_spi',
    mode: 'canonical',
    titleFa: 'محاسبه سریع شاخص عملکرد زمان پروژه (SPI = EV / PV)',
    titleEn: 'Earned Value Schedule Performance Index (SPI)',
    equationTex: '\\text{SPI} = \\frac{\\text{EV}}{\\text{PV}}',
    inputs: [
      { key: 'EV', symbolTex: '\\text{EV}', labelFa: 'ارزش کسب‌شده', labelEn: 'Earned Value EV', unit: 'واحد', defaultValue: 420, min: 0, step: 20 },
      { key: 'PV', symbolTex: '\\text{PV}', labelFa: 'ارزش برنامه‌ریزی‌شده', labelEn: 'Planned Value PV', unit: 'واحد', defaultValue: 500, min: 1, step: 20, positiveOnly: true },
    ],
    evaluate: ({ EV, PV }) => {
      if (EV < 0 || !(PV > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: '\\text{SPI}', outputLabelFa: 'شاخص زمان SPI', outputLabelEn: 'SPI', errorFa: 'PV باید مثبت و EV غیرمنفی باشد.', errorEn: 'PV must be positive and EV non-negative.' };
      }
      const spi = EV / PV;
      return {
        valid: true,
        value: spi,
        formattedValue: fmtNum(spi),
        unit: 'بی‌بعد',
        outputSymbolTex: '\\text{SPI}',
        outputLabelFa: 'شاخص عملکرد زمان‌بندی',
        outputLabelEn: 'Schedule Performance Index',
        interpretationFa: spi >= 1 ? `پروژه جلوتر یا مطابق برنامه است (انحراف زمان SV = +${fmtNum(EV - PV)}).` : `پروژه از برنامه عقب است (انحراف زمان SV = ${fmtNum(EV - PV)}).`,
        interpretationEn: spi >= 1 ? `On or ahead of schedule (SV = +${fmtNum(EV - PV)}).` : `Behind schedule (SV = ${fmtNum(EV - PV)}).`,
      };
    },
  },
  eq_evm_cpi: {
    id: 'eq_evm_cpi',
    mode: 'canonical',
    titleFa: 'محاسبه سریع شاخص عملکرد هزینه پروژه (CPI = EV / AC)',
    titleEn: 'Earned Value Cost Performance Index (CPI)',
    equationTex: '\\text{CPI} = \\frac{\\text{EV}}{\\text{AC}}',
    inputs: [
      { key: 'EV', symbolTex: '\\text{EV}', labelFa: 'ارزش کسب‌شده', labelEn: 'Earned Value EV', unit: 'واحد', defaultValue: 420, min: 0, step: 20 },
      { key: 'AC', symbolTex: '\\text{AC}', labelFa: 'هزینه واقعی صرف‌شده', labelEn: 'Actual Cost AC', unit: 'واحد', defaultValue: 480, min: 1, step: 20, positiveOnly: true },
    ],
    evaluate: ({ EV, AC }) => {
      if (EV < 0 || !(AC > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: '\\text{CPI}', outputLabelFa: 'شاخص هزینه CPI', outputLabelEn: 'CPI', errorFa: 'AC باید مثبت و EV غیرمنفی باشد.', errorEn: 'AC must be positive and EV non-negative.' };
      }
      const cpi = EV / AC;
      return {
        valid: true,
        value: cpi,
        formattedValue: fmtNum(cpi),
        unit: 'بی‌بعد',
        outputSymbolTex: '\\text{CPI}',
        outputLabelFa: 'شاخص عملکرد هزینه',
        outputLabelEn: 'Cost Performance Index',
        interpretationFa: cpi >= 1 ? `صرفه‌جویی بودجه (انحراف هزینه CV = +${fmtNum(EV - AC)}).` : `اضافه‌هزینه پروژه (CV = ${fmtNum(EV - AC)})؛ هزینه نهایی حدود ${(1 / cpi).toFixed(2)}× بودجه اولیه برآورد می‌شود.`,
        interpretationEn: cpi >= 1 ? `Under budget (CV = +${fmtNum(EV - AC)}).` : `Over budget (CV = ${fmtNum(EV - AC)}); projected final cost ≈ ${(1 / cpi).toFixed(2)}× BAC.`,
      };
    },
  },
  eq_cable_tension: {
    id: 'eq_cable_tension',
    mode: 'canonical',
    titleFa: 'محاسبه سریع کشش افقی کابل سهموی پل معلق (H = wL² / 8f)',
    titleEn: 'Parabolic Suspension Cable Tension Calculator',
    equationTex: 'H = \\frac{wL^2}{8f}',
    inputs: [
      { key: 'w', symbolTex: 'w', labelFa: 'بار گسترده عرشه', labelEn: 'Deck Load w', unit: 'kN/m', defaultValue: 40, min: 1, step: 5, positiveOnly: true },
      { key: 'L', symbolTex: 'L', labelFa: 'طول دهانه اصلی', labelEn: 'Main Span L', unit: 'm', defaultValue: 200, min: 5, step: 10, positiveOnly: true },
      { key: 'f', symbolTex: 'f', labelFa: 'خیز میانی کابل (Sag)', labelEn: 'Cable Sag f', unit: 'm', defaultValue: 20, min: 0.5, step: 2, positiveOnly: true },
    ],
    evaluate: ({ w, L, f }) => {
      if (!(w > 0) || !(L > 0) || !(f > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN', outputSymbolTex: 'H', outputLabelFa: 'کشش افقی کابل', outputLabelEn: 'Horizontal Tension H', errorFa: 'همه ورودی‌ها باید مثبت باشند.', errorEn: 'All inputs must be positive.' };
      }
      const H = (w * L * L) / (8 * f);
      const Tmax = Math.hypot(H, (w * L) / 2);
      return {
        valid: true,
        value: H,
        formattedValue: fmtNum(H),
        unit: 'kN',
        outputSymbolTex: 'H',
        outputLabelFa: 'مؤلفه افقی کشش کابل',
        outputLabelEn: 'Horizontal Cable Tension H',
        interpretationFa: `حداکثر کشش کل در تکیه‌گاه برج‌ها T_max = ${fmtNum(Tmax)} kN (نسبت خیز f/L = ${(f / L).toFixed(3)}).`,
        interpretationEn: `Peak total tension at tower saddles T_max = ${fmtNum(Tmax)} kN (sag ratio f/L = ${(f / L).toFixed(3)}).`,
      };
    },
  },
  eq_plate_rigidity: {
    id: 'eq_plate_rigidity',
    mode: 'canonical',
    titleFa: 'محاسبه سریع سختی خمشی ورق کیرشهف (D)',
    titleEn: 'Kirchhoff Plate Flexural Rigidity Calculator (D)',
    equationTex: 'D = \\frac{Eh^3}{12(1-\\nu^2)}',
    inputs: [
      { key: 'E', symbolTex: 'E', labelFa: 'مدول الاستیسیته', labelEn: 'Modulus E', unit: 'GPa', defaultValue: 25, min: 1, step: 5, positiveOnly: true },
      { key: 'h', symbolTex: 'h', labelFa: 'ضخامت دال/ورق', labelEn: 'Thickness h', unit: 'm', defaultValue: 0.20, min: 0.005, step: 0.02, positiveOnly: true },
      { key: 'nu', symbolTex: '\\nu', labelFa: 'ضریب پواسون', labelEn: 'Poisson ν', unit: '—', defaultValue: 0.2, min: 0, max: 0.49, step: 0.05 },
    ],
    evaluate: ({ E, h, nu }) => {
      if (!(E > 0) || !(h > 0) || nu < 0 || nu >= 0.5) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN·m', outputSymbolTex: 'D', outputLabelFa: 'سختی خمشی ورق', outputLabelEn: 'Plate Rigidity D', errorFa: 'E و h باید مثبت و 0 ≤ ν < 0.5 باشد.', errorEn: 'E, h must be positive and 0 ≤ ν < 0.5.' };
      }
      // E [GPa] = E * 1e6 kN/m² -> D [kN·m]
      const D = (E * 1e6 * h * h * h) / (12 * (1 - nu * nu));
      return { valid: true, value: D, formattedValue: fmtNum(D), unit: 'kN·m', outputSymbolTex: 'D', outputLabelFa: 'سختی خمشی ورق در واحد عرض', outputLabelEn: 'Plate Flexural Rigidity D' };
    },
  },
  eq_newton_second: {
    id: 'eq_newton_second',
    mode: 'canonical',
    titleFa: 'محاسبه سریع قانون دوم نیوتن (F = m · a)',
    titleEn: 'Newton’s Second Law Calculator (F = m · a)',
    equationTex: 'F = m \\cdot a',
    inputs: [
      { key: 'm', symbolTex: 'm', labelFa: 'جرم جسم', labelEn: 'Mass m', unit: 'kg', defaultValue: 500, min: 0.1, step: 50, positiveOnly: true },
      { key: 'a', symbolTex: 'a', labelFa: 'شتاب خطی', labelEn: 'Acceleration a', unit: 'm/s²', defaultValue: 2.5, step: 0.5 },
    ],
    evaluate: ({ m, a }) => {
      if (!(m > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'N', outputSymbolTex: 'F', outputLabelFa: 'نیروی خالص', outputLabelEn: 'Net Force F', errorFa: 'جرم m باید مثبت باشد.', errorEn: 'Mass m must be positive.' };
      }
      const F = m * a;
      return {
        valid: true,
        value: F,
        formattedValue: fmtNum(F),
        unit: 'N',
        outputSymbolTex: 'F',
        outputLabelFa: 'نیروی خالص وارد بر جسم',
        outputLabelEn: 'Net Applied Force F',
        interpretationFa: `معادل ${(F / 1000).toFixed(3)} kN.`,
        interpretationEn: `Equivalent to ${(F / 1000).toFixed(3)} kN.`,
      };
    },
  },
  eq_kinetic_energy: {
    id: 'eq_kinetic_energy',
    mode: 'canonical',
    titleFa: 'محاسبه سریع انرژی جنبشی (E_k = ½ m v²)',
    titleEn: 'Kinetic Energy Calculator (E_k = ½ m v²)',
    equationTex: 'E_k = \\frac{1}{2} m v^2',
    inputs: [
      { key: 'm', symbolTex: 'm', labelFa: 'جرم جسم', labelEn: 'Mass m', unit: 'kg', defaultValue: 1000, min: 0.1, step: 100, positiveOnly: true },
      { key: 'v', symbolTex: 'v', labelFa: 'سرعت حرکت', labelEn: 'Velocity v', unit: 'm/s', defaultValue: 5.0, step: 0.5 },
    ],
    evaluate: ({ m, v }) => {
      if (!(m > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'J', outputSymbolTex: 'E_k', outputLabelFa: 'انرژی جنبشی', outputLabelEn: 'Kinetic Energy', errorFa: 'جرم باید مثبت باشد.', errorEn: 'Mass must be positive.' };
      }
      const Ek = 0.5 * m * v * v;
      return {
        valid: true,
        value: Ek,
        formattedValue: fmtNum(Ek),
        unit: 'J',
        outputSymbolTex: 'E_k',
        outputLabelFa: 'انرژی جنبشی انتقالی',
        outputLabelEn: 'Translational Kinetic Energy',
        interpretationFa: `معادل ${(Ek / 1000).toFixed(2)} kJ (کیلوژول).`,
        interpretationEn: `Equivalent to ${(Ek / 1000).toFixed(2)} kJ.`,
      };
    },
  },
  eq_potential_energy: {
    id: 'eq_potential_energy',
    mode: 'canonical',
    titleFa: 'محاسبه سریع انرژی پتانسیل گرانشی (E_p = m g h)',
    titleEn: 'Gravitational Potential Energy Calculator (mgh)',
    equationTex: 'E_p = m g h',
    inputs: [
      { key: 'm', symbolTex: 'm', labelFa: 'جرم', labelEn: 'Mass m', unit: 'kg', defaultValue: 1000, min: 0.1, step: 100, positiveOnly: true },
      { key: 'h', symbolTex: 'h', labelFa: 'ارتفاع از مبنا', labelEn: 'Elevation h', unit: 'm', defaultValue: 12, step: 1 },
    ],
    evaluate: ({ m, h }) => {
      if (!(m > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'J', outputSymbolTex: 'E_p', outputLabelFa: 'انرژی پتانسیل', outputLabelEn: 'Potential Energy', errorFa: 'جرم باید مثبت باشد.', errorEn: 'Mass must be positive.' };
      }
      const Ep = m * 9.81 * h;
      return { valid: true, value: Ep, formattedValue: fmtNum(Ep), unit: 'J', outputSymbolTex: 'E_p', outputLabelFa: 'انرژی پتانسیل گرانشی', outputLabelEn: 'Gravitational Potential Energy', interpretationFa: `معادل ${(Ep / 1000).toFixed(2)} kJ (با g = 9.81 m/s²).`, interpretationEn: `Equivalent to ${(Ep / 1000).toFixed(2)} kJ (using g = 9.81 m/s²).` };
    },
  },
  eq_hydrostatic_pressure: {
    id: 'eq_hydrostatic_pressure',
    mode: 'canonical',
    titleFa: 'محاسبه سریع فشار هیدرواستاتیک سیال (P = ρ g h)',
    titleEn: 'Hydrostatic Pressure Calculator (P = ρ g h)',
    equationTex: 'P = \\rho g h',
    inputs: [
      { key: 'rho', symbolTex: '\\rho', labelFa: 'چگالی سیال (آب=1000)', labelEn: 'Density ρ', unit: 'kg/m³', defaultValue: 1000, min: 1, step: 50, positiveOnly: true },
      { key: 'h', symbolTex: 'h', labelFa: 'عمق از سطح آزاد', labelEn: 'Depth h', unit: 'm', defaultValue: 8.0, min: 0, step: 0.5 },
    ],
    evaluate: ({ rho, h }) => {
      if (!(rho > 0) || h < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kPa', outputSymbolTex: 'P', outputLabelFa: 'فشار هیدرواستاتیک', outputLabelEn: 'Hydrostatic Pressure', errorFa: 'چگالی باید مثبت و عمق غیرمنفی باشد.', errorEn: 'Density must be positive and depth non-negative.' };
      }
      const P_kPa = (rho * 9.81 * h) / 1000;
      return { valid: true, value: P_kPa, formattedValue: fmtNum(P_kPa), unit: 'kPa', outputSymbolTex: 'P', outputLabelFa: 'فشار نسبی هیدرواستاتیک', outputLabelEn: 'Hydrostatic Gauge Pressure' };
    },
  },
  eq_normal_zscore: {
    id: 'eq_normal_zscore',
    mode: 'canonical',
    titleFa: 'محاسبه سریع نمره استاندارد نرمال (Z-Score)',
    titleEn: 'Standard Normal Z-Score Calculator',
    equationTex: 'Z = \\frac{X - \\mu}{\\sigma}',
    inputs: [
      { key: 'X', symbolTex: 'X', labelFa: 'مقدار مشاهده‌شده', labelEn: 'Observed Value X', unit: '—', defaultValue: 36, step: 1 },
      { key: 'mu', symbolTex: '\\mu', labelFa: 'میانگین جامعه', labelEn: 'Mean μ', unit: '—', defaultValue: 30, step: 1 },
      { key: 'sigma', symbolTex: '\\sigma', labelFa: 'انحراف معیار', labelEn: 'Std Dev σ', unit: '—', defaultValue: 3.5, min: 0.01, step: 0.5, positiveOnly: true },
    ],
    evaluate: ({ X, mu, sigma }) => {
      if (!(sigma > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: 'Z', outputLabelFa: 'نمره استاندارد Z', outputLabelEn: 'Z-Score', errorFa: 'انحراف معیار σ باید مثبت باشد.', errorEn: 'Standard deviation σ must be positive.' };
      }
      const Z = (X - mu) / sigma;
      return {
        valid: true,
        value: Z,
        formattedValue: fmtNum(Z),
        unit: 'بی‌بعد',
        outputSymbolTex: 'Z',
        outputLabelFa: 'متغیر نرمال استاندارد Z',
        outputLabelEn: 'Standard Normal Z-Score',
        interpretationFa: `داده X به اندازه ${Math.abs(Z).toFixed(2)} انحراف معیار ${Z >= 0 ? 'بالاتر' : 'پایین‌تر'} از میانگین قرار دارد.`,
        interpretationEn: `Value X lies ${Math.abs(Z).toFixed(2)} standard deviations ${Z >= 0 ? 'above' : 'below'} the mean.`,
      };
    },
  },
  // --- 21 Expanded University-Wide Tier 1 Canonical Calculators ---
  eq_geotech_pi: {
    id: 'eq_geotech_pi',
    mode: 'canonical',
    titleFa: 'محاسبه شاخص خمیری خاک (PI = LL − PL)',
    titleEn: 'Atterberg Plasticity Index Calculator',
    equationTex: '\\text{PI} = \\text{LL} - \\text{PL}',
    inputs: [
      { key: 'LL', symbolTex: '\\text{LL}', labelFa: 'حد روانی', labelEn: 'Liquid Limit LL', unit: '%', defaultValue: 48, min: 0, step: 1 },
      { key: 'PL', symbolTex: '\\text{PL}', labelFa: 'حد خمیری', labelEn: 'Plastic Limit PL', unit: '%', defaultValue: 22, min: 0, step: 1 },
    ],
    evaluate: ({ LL, PL }) => {
      if (LL < PL || LL < 0 || PL < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: '%', outputSymbolTex: '\\text{PI}', outputLabelFa: 'شاخص خمیری PI', outputLabelEn: 'Plasticity Index PI', errorFa: 'حد روانی LL باید بزرگ‌تر یا مساوی حد خمیری PL و نامنفی باشد.', errorEn: 'Liquid Limit LL must be ≥ Plastic Limit PL and non-negative.' };
      }
      const PI = LL - PL;
      const aLine = Math.max(0, 0.73 * (LL - 20));
      const soilClass = LL >= 50 ? (PI >= aLine ? 'CH (رس با خمیری زیاد)' : 'MH (لای با خمیری زیاد)') : (PI >= aLine && PI >= 7 ? 'CL (رس با خمیری کم)' : 'ML (لای با خمیری کم)');
      return {
        valid: true,
        value: PI,
        formattedValue: fmtNum(PI),
        unit: '%',
        outputSymbolTex: '\\text{PI}',
        outputLabelFa: 'شاخص خمیری خاک',
        outputLabelEn: 'Plasticity Index PI',
        interpretationFa: `خط A کازاگرانده برابر ${aLine.toFixed(1)}% است ← رده USCS ریزدانه: ${soilClass}.`,
        interpretationEn: `Casagrande A-line = ${aLine.toFixed(1)}% → USCS fines classification: ${soilClass}.`,
      };
    },
  },
  eq_geotech_li: {
    id: 'eq_geotech_li',
    mode: 'canonical',
    titleFa: 'محاسبه شاخص روانی خاک (LI)',
    titleEn: 'Liquidity Index Calculator',
    equationTex: '\\text{LI} = \\frac{w - \\text{PL}}{\\text{LL} - \\text{PL}}',
    inputs: [
      { key: 'w', symbolTex: 'w', labelFa: 'رطوبت طبیعی', labelEn: 'Natural Moisture w', unit: '%', defaultValue: 35, min: 0, step: 1 },
      { key: 'PL', symbolTex: '\\text{PL}', labelFa: 'حد خمیری', labelEn: 'Plastic Limit PL', unit: '%', defaultValue: 20, min: 0, step: 1 },
      { key: 'LL', symbolTex: '\\text{LL}', labelFa: 'حد روانی', labelEn: 'Liquid Limit LL', unit: '%', defaultValue: 50, min: 1, step: 1 },
    ],
    evaluate: ({ w, PL, LL }) => {
      if (!(LL > PL)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'بی‌بعد', outputSymbolTex: '\\text{LI}', outputLabelFa: 'شاخص روانی LI', outputLabelEn: 'Liquidity Index LI', errorFa: 'حد روانی LL باید اکیداً بزرگ‌تر از PL باشد (PI > 0).', errorEn: 'LL must strictly exceed PL (PI > 0).' };
      }
      const LI = (w - PL) / (LL - PL);
      const stateFa = LI < 0 ? 'نیمه‌جامد سفت (پیش‌تحکیم‌یافته)' : LI <= 1 ? 'حالت خمیری نرم تا متوسط' : 'بسیار حساس / مستعد روان‌شدن (Quick Clay)';
      const stateEn = LI < 0 ? 'Stiff semi-solid (overconsolidated)' : LI <= 1 ? 'Plastic consistency' : 'Sensitive / quick clay (flows upon remolding)';
      return {
        valid: true,
        value: LI,
        formattedValue: fmtNum(LI),
        unit: 'بی‌بعد',
        outputSymbolTex: '\\text{LI}',
        outputLabelFa: 'شاخص روانی خاک',
        outputLabelEn: 'Liquidity Index LI',
        interpretationFa: `وضعیت قوام طبیعی رس: ${stateFa}.`,
        interpretationEn: `In-situ clay state: ${stateEn}.`,
      };
    },
  },
  eq_geotech_gamma_d: {
    id: 'eq_geotech_gamma_d',
    mode: 'canonical',
    titleFa: 'محاسبه وزن مخصوص خشک خاک (γ_d = γ / (1 + w))',
    titleEn: 'Dry Unit Weight Calculator',
    equationTex: '\\gamma_d = \\frac{\\gamma}{1 + w}',
    inputs: [
      { key: 'gamma', symbolTex: '\\gamma', labelFa: 'وزن مخصوص مرطوب', labelEn: 'Bulk Unit Weight γ', unit: 'kN/m³', defaultValue: 19.8, min: 1, step: 0.2, positiveOnly: true },
      { key: 'wPct', symbolTex: 'w', labelFa: 'درصد رطوبت خاک', labelEn: 'Water Content w', unit: '%', defaultValue: 10, min: 0, step: 0.5 },
    ],
    evaluate: ({ gamma, wPct }) => {
      if (!(gamma > 0) || wPct < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN/m³', outputSymbolTex: '\\gamma_d', outputLabelFa: 'وزن مخصوص خشک', outputLabelEn: 'Dry Unit Weight', errorFa: 'وزن مخصوص مرطوب باید مثبت و رطوبت نامنفی باشد.', errorEn: 'Bulk unit weight must be positive and water content non-negative.' };
      }
      const gd = gamma / (1 + wPct / 100);
      return {
        valid: true,
        value: gd,
        formattedValue: fmtNum(gd),
        unit: 'kN/m³',
        outputSymbolTex: '\\gamma_d',
        outputLabelFa: 'وزن مخصوص خشک خاک',
        outputLabelEn: 'Dry Unit Weight γ_d',
        interpretationFa: `با تبدیل درصد رطوبت به اعشار (w = ${(wPct / 100).toFixed(3)})، وزن مخصوص خشک برای کنترل تراکم پراکتور محاسبه شد.`,
        interpretationEn: `Using decimal moisture w = ${(wPct / 100).toFixed(3)}, dry unit weight is ready for Proctor RC checks.`,
      };
    },
  },
  eq_geotech_cu: {
    id: 'eq_geotech_cu',
    mode: 'canonical',
    titleFa: 'محاسبه ضریب یکنواختی دانه‌بندی (C_u = D₆₀ / D₁₀)',
    titleEn: 'Hazen Uniformity Coefficient Calculator',
    equationTex: 'C_u = \\frac{D_{60}}{D_{10}}',
    inputs: [
      { key: 'D60', symbolTex: 'D_{60}', labelFa: 'قطر ۶۰٪ عبوری', labelEn: 'D₆₀ Grain Size', unit: 'mm', defaultValue: 1.2, min: 0.001, step: 0.1, positiveOnly: true },
      { key: 'D10', symbolTex: 'D_{10}', labelFa: 'قطر مؤثر ۱۰٪ عبوری', labelEn: 'D₁₀ Effective Size', unit: 'mm', defaultValue: 0.15, min: 0.001, step: 0.05, positiveOnly: true },
    ],
    evaluate: ({ D60, D10 }) => {
      if (!(D60 > 0) || !(D10 > 0) || D60 < D10) {
        return { valid: false, value: null, formattedValue: '—', unit: 'بی‌بعد', outputSymbolTex: 'C_u', outputLabelFa: 'ضریب یکنواختی C_u', outputLabelEn: 'Uniformity Coefficient C_u', errorFa: 'باید D₆₀ ≥ D₁₀ > 0 باشد.', errorEn: 'Must satisfy D₆₀ ≥ D₁₀ > 0.' };
      }
      const Cu = D60 / D10;
      return {
        valid: true,
        value: Cu,
        formattedValue: fmtNum(Cu),
        unit: 'بی‌بعد',
        outputSymbolTex: 'C_u',
        outputLabelFa: 'ضریب یکنواختی دانه‌بندی',
        outputLabelEn: 'Coefficient of Uniformity C_u',
        interpretationFa: Cu >= 6 ? 'شرط یکنواختی خاک خوب‌دانه‌بندی‌شده برای هر دو رده شن (≥4) و ماسه (≥6) برقرار است.' : Cu >= 4 ? 'شرط یکنواختی برای شن خوب‌دانه‌بندی‌شده (GW ≥ 4) برقرار است (برای ماسه نیاز به C_u ≥ 6).' : 'دانه‌بندی یکنواخت/بددانه‌بندی‌شده (Poorly Graded).',
        interpretationEn: Cu >= 6 ? 'Satisfies well-graded C_u criterion for both gravel (≥4) and sand (≥6).' : Cu >= 4 ? 'Satisfies GW (≥4) but falls below SW (≥6).' : 'Uniformly / poorly graded coarse soil.',
      };
    },
  },
  eq_geotech_icr: {
    id: 'eq_geotech_icr',
    mode: 'canonical',
    titleFa: 'محاسبه گرادیان هیدرولیکی بحرانی جوشش (i_cr)',
    titleEn: 'Critical Hydraulic Gradient Calculator',
    equationTex: 'i_{cr} = \\frac{G_s - 1}{1 + e}',
    inputs: [
      { key: 'Gs', symbolTex: 'G_s', labelFa: 'چگالی ویژه دانه‌ها', labelEn: 'Specific Gravity G_s', unit: '—', defaultValue: 2.65, min: 1.5, step: 0.05, positiveOnly: true },
      { key: 'e', symbolTex: 'e', labelFa: 'نسبت پوکی خاک', labelEn: 'Void Ratio e', unit: '—', defaultValue: 0.65, min: 0.1, step: 0.05, positiveOnly: true },
    ],
    evaluate: ({ Gs, e }) => {
      if (!(Gs > 1) || !(e >= 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'بی‌بعد', outputSymbolTex: 'i_{cr}', outputLabelFa: 'گرادیان بحرانی', outputLabelEn: 'Critical Gradient', errorFa: 'باید G_s > 1 و نسبت پوکی e نامنفی باشد.', errorEn: 'Requires G_s > 1 and e ≥ 0.' };
      }
      const icr = (Gs - 1) / (1 + e);
      return {
        valid: true,
        value: icr,
        formattedValue: fmtNum(icr),
        unit: 'm/m (بی‌بعد)',
        outputSymbolTex: 'i_{cr}',
        outputLabelFa: 'گرادیان هیدرولیکی بحرانی',
        outputLabelEn: 'Critical Hydraulic Gradient i_cr',
        interpretationFa: `برای ایمنی در برابر جوشش کف گود (FS ≥ 3)، گرادیان خروجی باید کمتر از ${(icr / 3).toFixed(2)} نگه داشته شود.`,
        interpretationEn: `To maintain FS ≥ 3 against sand boiling, exit gradient must stay below ${(icr / 3).toFixed(2)}.`,
      };
    },
  },
  eq_geotech_ocr: {
    id: 'eq_geotech_ocr',
    mode: 'canonical',
    titleFa: 'محاسبه نسبت پیش‌تحکیمی رس (OCR = σ′_p / σ′_0)',
    titleEn: 'Overconsolidation Ratio (OCR) Calculator',
    equationTex: '\\text{OCR} = \\frac{\\sigma\'_p}{\\sigma\'_0}',
    inputs: [
      { key: 'sp', symbolTex: "\\sigma'_p", labelFa: 'تنش پیش‌تحکیمی', labelEn: 'Preconsolidation Stress σ′_p', unit: 'kPa', defaultValue: 240, min: 1, step: 10, positiveOnly: true },
      { key: 's0', symbolTex: "\\sigma'_0", labelFa: 'تنش مؤثر کنونی', labelEn: 'Current Effective Stress σ′_0', unit: 'kPa', defaultValue: 120, min: 1, step: 10, positiveOnly: true },
    ],
    evaluate: ({ sp, s0 }) => {
      if (!(sp > 0) || !(s0 > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'بی‌بعد', outputSymbolTex: '\\text{OCR}', outputLabelFa: 'نسبت پیش‌تحکیمی', outputLabelEn: 'OCR', errorFa: 'تنش‌های مؤثر باید مثبت باشند.', errorEn: 'Effective stresses must be positive.' };
      }
      const ocr = sp / s0;
      return {
        valid: true,
        value: ocr,
        formattedValue: fmtNum(ocr),
        unit: 'بی‌بعد',
        outputSymbolTex: '\\text{OCR}',
        outputLabelFa: 'نسبت پیش‌تحکیمی خاک',
        outputLabelEn: 'Overconsolidation Ratio',
        interpretationFa: ocr > 1.05 ? 'خاک پیش‌تحکیم‌یافته (OC): برای Δσ′ ≤ σ′_p − σ′_0 نشست با شاخص کوچک C_r محاسبه می‌شود.' : ocr >= 0.95 ? 'خاک عادی‌تحکیم‌یافته (NC): نشست بلافاصله با شاخص فشردگی C_c رخ می‌دهد.' : 'خاک زیرتحکیم‌یافته (در حال تحکیم زیر وزن خود).',
        interpretationEn: ocr > 1.05 ? 'Overconsolidated (OC) clay: recompression index C_r governs up to σ′_p.' : ocr >= 0.95 ? 'Normally consolidated (NC) clay: virgin compression index C_c governs immediately.' : 'Underconsolidated clay currently consolidating under self-weight.',
      };
    },
  },
  eq_geotech_eff_stress: {
    id: 'eq_geotech_eff_stress',
    mode: 'canonical',
    titleFa: 'محاسبه تنش مؤثر ترزاقی (σ′ = σ − u)',
    titleEn: 'Terzaghi Effective Stress Calculator',
    equationTex: "\\sigma' = \\sigma - u",
    inputs: [
      { key: 'sigma', symbolTex: '\\sigma', labelFa: 'تنش قائم کل', labelEn: 'Total Stress σ', unit: 'kPa', defaultValue: 180, min: 0, step: 5 },
      { key: 'u', symbolTex: 'u', labelFa: 'فشار آب حفره‌ای', labelEn: 'Pore Water Pressure u', unit: 'kPa', defaultValue: 60, min: 0, step: 5 },
    ],
    evaluate: ({ sigma, u }) => {
      if (sigma < 0 || u < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kPa', outputSymbolTex: "\\sigma'", outputLabelFa: 'تنش مؤثر', outputLabelEn: 'Effective Stress', errorFa: 'تنش کل و فشار آب حفره‌ای باید نامنفی باشند.', errorEn: 'Total stress and pore pressure must be non-negative.' };
      }
      const eff = sigma - u;
      return {
        valid: true,
        value: eff,
        formattedValue: fmtNum(eff),
        unit: 'kPa',
        outputSymbolTex: "\\sigma'",
        outputLabelFa: 'تنش مؤثر اسکلت خاک',
        outputLabelEn: 'Effective Stress σ′',
        interpretationFa: eff <= 0 ? 'هشدار بحرانی: تنش مؤثر صفر یا منفی شده است (پدیده جوشش یا روانگرایی کامل!).' : `اسکلت دانه‌ای خاک ${((eff / Math.max(sigma, 1e-6)) * 100).toFixed(1)}٪ از تنش کل را تحمل می‌کند.`,
        interpretationEn: eff <= 0 ? 'Critical warning: effective stress vanished (boiling or full liquefaction!).' : `Soil grain skeleton carries ${((eff / Math.max(sigma, 1e-6)) * 100).toFixed(1)}% of total overburden stress.`,
      };
    },
  },
  eq_aci_fr: {
    id: 'eq_aci_fr',
    mode: 'canonical',
    titleFa: 'محاسبه مدول گسیختگی بتن (ACI 318)',
    titleEn: 'ACI 318 Concrete Modulus of Rupture Calculator',
    equationTex: "f_r = 0.62\\,\\lambda\\sqrt{f'_c}",
    inputs: [
      { key: 'fc', symbolTex: "f'_c", labelFa: 'مقاومت فشاری مشخصه بتن', labelEn: 'Concrete Strength f′_c', unit: 'MPa', defaultValue: 25, min: 15, step: 5, positiveOnly: true },
      { key: 'lambda', symbolTex: '\\lambda', labelFa: 'ضریب بتن سبک (معمولی = 1)', labelEn: 'Lightweight Factor λ', unit: '—', defaultValue: 1.0, min: 0.75, max: 1.0, step: 0.05, positiveOnly: true },
    ],
    evaluate: ({ fc, lambda }) => {
      if (!(fc > 0) || !(lambda > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'MPa', outputSymbolTex: 'f_r', outputLabelFa: 'مدول گسیختگی f_r', outputLabelEn: 'Modulus of Rupture f_r', errorFa: 'مقاومت فشاری f′_c و ضریب λ باید مثبت باشند.', errorEn: 'f′_c and λ must be positive.' };
      }
      const fr = 0.62 * lambda * Math.sqrt(fc);
      return {
        valid: true,
        value: fr,
        formattedValue: fmtNum(fr),
        unit: 'MPa',
        outputSymbolTex: 'f_r',
        outputLabelFa: 'مدول گسیختگی خمشی بتن',
        outputLabelEn: 'Concrete Modulus of Rupture f_r',
        interpretationFa: `تنش کششی آستانه ترک‌خوردگی خمشی حدود ${((fr / fc) * 100).toFixed(1)}٪ مقاومت فشاری بتن است (ACI 318 Table 19.2.3.1).`,
        interpretationEn: `Flexural cracking stress is ${((fr / fc) * 100).toFixed(1)}% of compressive strength f′_c.`,
      };
    },
  },
  eq_aci_mcr: {
    id: 'eq_aci_mcr',
    mode: 'canonical',
    titleFa: 'محاسبه لنگر ترک‌خوردگی تیر مستطیلی بتنی (M_cr)',
    titleEn: 'RC Section Cracking Moment Calculator',
    equationTex: 'M_{cr} = \\frac{f_r I_g}{y_t}',
    inputs: [
      { key: 'fr', symbolTex: 'f_r', labelFa: 'مدول گسیختگی بتن', labelEn: 'Modulus of Rupture f_r', unit: 'MPa', defaultValue: 3.1, min: 0.5, step: 0.1, positiveOnly: true },
      { key: 'Ig', symbolTex: 'I_g', labelFa: 'ممان اینرسی ترک‌نخورده', labelEn: 'Gross Inertia I_g (×10⁶)', unit: '×10⁶ mm⁴', defaultValue: 3125, min: 1, step: 100, positiveOnly: true },
      { key: 'yt', symbolTex: 'y_t', labelFa: 'فاصله تار کششی از تار خنثی', labelEn: 'Extreme Tension Fiber y_t', unit: 'mm', defaultValue: 250, min: 10, step: 10, positiveOnly: true },
    ],
    evaluate: ({ fr, Ig, yt }) => {
      if (!(fr > 0) || !(Ig > 0) || !(yt > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN·m', outputSymbolTex: 'M_{cr}', outputLabelFa: 'لنگر ترک‌خوردگی', outputLabelEn: 'Cracking Moment', errorFa: 'همه ورودی‌ها باید مثبت باشند.', errorEn: 'All inputs must be positive.' };
      }
      const Mcr = (fr * Ig) / yt; // MPa * (10^6 mm^4) / mm = 10^6 N·mm = kN·m
      return {
        valid: true,
        value: Mcr,
        formattedValue: fmtNum(Mcr),
        unit: 'kN·m',
        outputSymbolTex: 'M_{cr}',
        outputLabelFa: 'لنگر ترک‌خوردگی مقطع بتنی',
        outputLabelEn: 'Cracking Moment M_cr',
        interpretationFa: `اگر لنگر بهره‌برداری M_a از ${( (2 / 3) * Mcr ).toFixed(1)} kN·m بیشتر شود، مقطع ترک‌خورده و ممان اینرسی مؤثر I_e کاهش می‌یابد.`,
        interpretationEn: `Service moments above ${( (2 / 3) * Mcr ).toFixed(1)} kN·m reduce effective stiffness I_e per ACI 318-19.`,
      };
    },
  },
  eq_aci_lambda_s: {
    id: 'eq_aci_lambda_s',
    mode: 'canonical',
    titleFa: 'محاسبه ضریب اثر ابعاد برش بتن (ACI 318-19)',
    titleEn: 'ACI 318-19 Shear Size Effect Factor Calculator',
    equationTex: '\\lambda_s = \\sqrt{\\frac{2}{1 + 0.004\\,d}} \\le 1.0',
    inputs: [
      { key: 'd', symbolTex: 'd', labelFa: 'عمق مؤثر عضو بتنی', labelEn: 'Effective Depth d', unit: 'mm', defaultValue: 600, min: 50, step: 50, positiveOnly: true },
    ],
    evaluate: ({ d }) => {
      if (!(d > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'بی‌بعد', outputSymbolTex: '\\lambda_s', outputLabelFa: 'ضریب اثر ابعاد λ_s', outputLabelEn: 'Size Effect Factor λ_s', errorFa: 'عمق مؤثر d باید مثبت باشد.', errorEn: 'Effective depth d must be positive.' };
      }
      const ls = Math.min(1.0, Math.sqrt(2 / (1 + 0.004 * d)));
      return {
        valid: true,
        value: ls,
        formattedValue: fmtNum(ls),
        unit: 'بی‌بعد',
        outputSymbolTex: '\\lambda_s',
        outputLabelFa: 'ضریب اثر ابعاد در برش',
        outputLabelEn: 'Shear Size Effect Factor λ_s',
        interpretationFa: d <= 250 ? 'برای d ≤ 250 mm کاهش اثر ابعاد رخ نمی‌دهد (λ_s = 1.0).' : `در این عمق، مقاومت برشی بتن فاقد حداقل خاموت به میزان ${((1 - ls) * 100).toFixed(1)}٪ کاهش می‌یابد.`,
        interpretationEn: d <= 250 ? 'No size-effect penalty for d ≤ 250 mm (λ_s = 1.0).' : `Concrete shear strength V_c without minimum stirrups drops by ${((1 - ls) * 100).toFixed(1)}%.`,
      };
    },
  },
  eq_aisc_fe: {
    id: 'eq_aisc_fe',
    mode: 'canonical',
    titleFa: 'محاسبه تنش کمانش الاستیک اویلر (AISC 360)',
    titleEn: 'AISC 360 Elastic Buckling Stress (F_e) Calculator',
    equationTex: 'F_e = \\frac{\\pi^2 E}{(L_c / r)^2}',
    inputs: [
      { key: 'E', symbolTex: 'E', labelFa: 'مدول الاستیسیته فولاد', labelEn: 'Steel Modulus E', unit: 'MPa', defaultValue: 200000, min: 10000, step: 10000, positiveOnly: true },
      { key: 'slenderness', symbolTex: 'L_c/r', labelFa: 'نسبت لاغری مؤثر ستون', labelEn: 'Effective Slenderness L_c/r', unit: '—', defaultValue: 80, min: 5, step: 5, positiveOnly: true },
    ],
    evaluate: ({ E, slenderness }) => {
      if (!(E > 0) || !(slenderness > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'MPa', outputSymbolTex: 'F_e', outputLabelFa: 'تنش کمانش اویلر F_e', outputLabelEn: 'Elastic Buckling Stress F_e', errorFa: 'مدول الاستیسیته و نسبت لاغری باید مثبت باشند.', errorEn: 'Modulus E and slenderness L_c/r must be positive.' };
      }
      const Fe = (Math.PI * Math.PI * E) / (slenderness * slenderness);
      return {
        valid: true,
        value: Fe,
        formattedValue: fmtNum(Fe),
        unit: 'MPa',
        outputSymbolTex: 'F_e',
        outputLabelFa: 'تنش کمانش الاستیک اویلر',
        outputLabelEn: 'Elastic Buckling Stress F_e',
        interpretationFa: `برای فولاد ST37 (F_y = 240 MPa)، نسبت F_y/F_e = ${(240 / Fe).toFixed(2)} است (${240 / Fe <= 2.25 ? 'کمانش غیرالاستیک' : 'کمانش الاستیک'}).`,
        interpretationEn: `Against F_y = 240 MPa steel, F_y/F_e = ${(240 / Fe).toFixed(2)} (${240 / Fe <= 2.25 ? 'inelastic' : 'elastic'} buckling regime).`,
      };
    },
  },
  eq_aisc_lp: {
    id: 'eq_aisc_lp',
    mode: 'canonical',
    titleFa: 'محاسبه طول مهارنشده حدی پلاستیک تیر فولادی (L_p)',
    titleEn: 'AISC 360 Plastic Unbraced Length Limit (L_p)',
    equationTex: 'L_p = 1.76\\,r_y\\sqrt{\\frac{E}{F_y}}',
    inputs: [
      { key: 'ry', symbolTex: 'r_y', labelFa: 'شعاع ژیراسیون محور ضعیف', labelEn: 'Weak-Axis Radius r_y', unit: 'mm', defaultValue: 45, min: 5, step: 5, positiveOnly: true },
      { key: 'E', symbolTex: 'E', labelFa: 'مدول الاستیسیته', labelEn: 'Modulus E', unit: 'MPa', defaultValue: 200000, min: 10000, step: 10000, positiveOnly: true },
      { key: 'Fy', symbolTex: 'F_y', labelFa: 'تنش تسلیم فولاد', labelEn: 'Yield Stress F_y', unit: 'MPa', defaultValue: 240, min: 100, step: 10, positiveOnly: true },
    ],
    evaluate: ({ ry, E, Fy }) => {
      if (!(ry > 0) || !(E > 0) || !(Fy > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm', outputSymbolTex: 'L_p', outputLabelFa: 'طول حدی پلاستیک L_p', outputLabelEn: 'Limiting Length L_p', errorFa: 'همه پارامترها باید مثبت باشند.', errorEn: 'All inputs must be positive.' };
      }
      const Lp_m = (1.76 * ry * Math.sqrt(E / Fy)) / 1000;
      return {
        valid: true,
        value: Lp_m,
        formattedValue: fmtNum(Lp_m),
        unit: 'm',
        outputSymbolTex: 'L_p',
        outputLabelFa: 'طول مهارنشده حدی پلاستیک',
        outputLabelEn: 'Plastic Unbraced Length L_p',
        interpretationFa: `اگر فاصله مهار جانبی بال فشاری L_b ≤ ${Lp_m.toFixed(2)} m باشد، کمانش پیچشی–جانبی رخ نداده و M_n = M_p است.`,
        interpretationEn: `If unbraced length L_b ≤ ${Lp_m.toFixed(2)} m, full plastic moment M_p develops without LTB.`,
      };
    },
  },
  eq_aisc_tension_yield: {
    id: 'eq_aisc_tension_yield',
    mode: 'canonical',
    titleFa: 'ظرفیت کششی تسلیم مقطع ناخالص (AISC D2)',
    titleEn: 'AISC 360 Tension Yielding Capacity (P_n = F_y A_g)',
    equationTex: 'P_{n,y} = F_y A_g',
    inputs: [
      { key: 'Fy', symbolTex: 'F_y', labelFa: 'تنش تسلیم فولاد', labelEn: 'Yield Stress F_y', unit: 'MPa', defaultValue: 240, min: 100, step: 10, positiveOnly: true },
      { key: 'Ag', symbolTex: 'A_g', labelFa: 'سطح مقطع ناخالص', labelEn: 'Gross Area A_g', unit: 'mm²', defaultValue: 4000, min: 100, step: 200, positiveOnly: true },
    ],
    evaluate: ({ Fy, Ag }) => {
      if (!(Fy > 0) || !(Ag > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN', outputSymbolTex: 'P_{n,y}', outputLabelFa: 'ظرفیت کششی اسمی', outputLabelEn: 'Nominal Tension Strength', errorFa: 'تنش تسلیم و سطح مقطع باید مثبت باشند.', errorEn: 'F_y and A_g must be positive.' };
      }
      const Pn = (Fy * Ag) / 1000;
      return {
        valid: true,
        value: Pn,
        formattedValue: fmtNum(Pn),
        unit: 'kN',
        outputSymbolTex: 'P_{n,y}',
        outputLabelFa: 'مقاومت کششی اسمی تسلیم',
        outputLabelEn: 'Nominal Tensile Yielding P_{n,y}',
        interpretationFa: `مقاومت طراحی LRFD (φ_t = 0.90) برابر ${(0.9 * Pn).toFixed(1)} kN و مقاومت مجاز ASD (Ω_t = 1.67) برابر ${(Pn / 1.67).toFixed(1)} kN است.`,
        interpretationEn: `LRFD design strength φ_t P_n = ${(0.9 * Pn).toFixed(1)} kN; ASD allowable P_n/Ω_t = ${(Pn / 1.67).toFixed(1)} kN.`,
      };
    },
  },
  eq_aisc_b1: {
    id: 'eq_aisc_b1',
    mode: 'canonical',
    titleFa: 'محاسبه ضریب بزرگ‌نمایی مرتبه دوم B_1 (AISC 360)',
    titleEn: 'AISC 360 P–δ Moment Amplifier B_1',
    equationTex: 'B_1 = \\frac{C_m}{1 - \\alpha P_r / P_{e1}} \\ge 1.0',
    inputs: [
      { key: 'Cm', symbolTex: 'C_m', labelFa: 'ضریب لنگر معادل', labelEn: 'Equivalent Moment Factor C_m', unit: '—', defaultValue: 0.85, min: 0.2, max: 1.0, step: 0.05, positiveOnly: true },
      { key: 'Pr', symbolTex: 'P_r', labelFa: 'بار محوری فشاری طراحی', labelEn: 'Required Axial Load P_r', unit: 'kN', defaultValue: 800, min: 0, step: 50 },
      { key: 'Pe1', symbolTex: 'P_{e1}', labelFa: 'بار کمانش اویلر ستون', labelEn: 'Euler Buckling Load P_{e1}', unit: 'kN', defaultValue: 4000, min: 100, step: 200, positiveOnly: true },
    ],
    evaluate: ({ Cm, Pr, Pe1 }) => {
      if (!(Cm > 0) || !(Pe1 > 0) || Pr < 0 || Pr >= Pe1) {
        return { valid: false, value: null, formattedValue: '—', unit: 'بی‌بعد', outputSymbolTex: 'B_1', outputLabelFa: 'ضریب B_1', outputLabelEn: 'Amplifier B_1', errorFa: 'بار محوری P_r باید کمتر از بار کمانش اویلر P_{e1} باشد (ناپایداری کمانشی!).', errorEn: 'Axial load P_r must be strictly less than Euler load P_{e1}.' };
      }
      const B1 = Math.max(1.0, Cm / (1 - Pr / Pe1));
      return {
        valid: true,
        value: B1,
        formattedValue: fmtNum(B1),
        unit: 'بی‌بعد',
        outputSymbolTex: 'B_1',
        outputLabelFa: 'ضریب بزرگ‌نمایی P–δ',
        outputLabelEn: 'P–δ Amplifier B_1',
        interpretationFa: B1 === 1.0 ? 'حداقل مقدار آیین‌نامه‌ای B_1 = 1.0 حاکم است (اثر P–δ ناچیز).' : `لنگر مرتبه اول ستون به میزان ${((B1 - 1) * 100).toFixed(1)}٪ بزرگ‌نمایی می‌شود.`,
        interpretationEn: B1 === 1.0 ? 'Minimum floor B_1 = 1.0 governs (negligible P–δ amplification).' : `First-order moment is amplified by ${((B1 - 1) * 100).toFixed(1)}%.`,
      };
    },
  },
  eq_hydraulics_jump: {
    id: 'eq_hydraulics_jump',
    mode: 'canonical',
    titleFa: 'محاسبه عمق مزدوج پرش هیدرولیکی (بلانژه)',
    titleEn: 'Hydraulic Jump Sequent Depth Calculator (Bélanger)',
    equationTex: '\\frac{y_2}{y_1} = \\frac{1}{2}\\left(\\sqrt{1 + 8\\,\\text{Fr}_1^2} - 1\\right)',
    inputs: [
      { key: 'y1', symbolTex: 'y_1', labelFa: 'عمق بالادست (فوق‌بحرانی)', labelEn: 'Upstream Depth y_1', unit: 'm', defaultValue: 0.4, min: 0.05, step: 0.05, positiveOnly: true },
      { key: 'Fr1', symbolTex: '\\text{Fr}_1', labelFa: 'عدد فرود بالادست (> 1)', labelEn: 'Upstream Froude Fr_1', unit: '—', defaultValue: 4.5, min: 1.01, step: 0.2, positiveOnly: true },
    ],
    evaluate: ({ y1, Fr1 }) => {
      if (!(y1 > 0) || !(Fr1 > 1)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm', outputSymbolTex: 'y_2', outputLabelFa: 'عمق پایین‌دست y_2', outputLabelEn: 'Sequent Depth y_2', errorFa: 'برای وقوع پرش هیدرولیکی باید y_1 > 0 و جریان بالادست فوق‌بحرانی (Fr_1 > 1) باشد.', errorEn: 'Hydraulic jump requires y_1 > 0 and supercritical flow Fr_1 > 1.' };
      }
      const y2 = 0.5 * y1 * (Math.sqrt(1 + 8 * Fr1 * Fr1) - 1);
      const dE = Math.pow(y2 - y1, 3) / (4 * y1 * y2);
      return {
        valid: true,
        value: y2,
        formattedValue: fmtNum(y2),
        unit: 'm',
        outputSymbolTex: 'y_2',
        outputLabelFa: 'عمق مزدوج پایین‌دست پرش',
        outputLabelEn: 'Downstream Sequent Depth y_2',
        interpretationFa: `افت انرژی مستهلک‌شده در حوضچه آرامش ΔE = ${dE.toFixed(2)} m است.`,
        interpretationEn: `Head loss dissipated across the hydraulic jump is ΔE = ${dE.toFixed(2)} m.`,
      };
    },
  },
  eq_hydraulics_bod5: {
    id: 'eq_hydraulics_bod5',
    mode: 'canonical',
    titleFa: 'محاسبه اکسیژن‌خواهی بیوشیمیایی فاضلاب (BOD_t)',
    titleEn: 'First-Order BOD Kinetics Calculator',
    equationTex: '\\text{BOD}_t = L_0\\left(1 - e^{-k_d t}\\right)',
    inputs: [
      { key: 'L0', symbolTex: 'L_0', labelFa: 'BOD نهایی فاضلاب', labelEn: 'Ultimate BOD L_0', unit: 'mg/L', defaultValue: 300, min: 1, step: 10, positiveOnly: true },
      { key: 'kd', symbolTex: 'k_d', labelFa: 'ضریب نرخ تجزیه (پایه e)', labelEn: 'Decay Rate k_d (base e)', unit: 'day⁻¹', defaultValue: 0.23, min: 0.01, step: 0.02, positiveOnly: true },
      { key: 't', symbolTex: 't', labelFa: 'زمان انکوباسیون', labelEn: 'Time t', unit: 'day', defaultValue: 5, min: 0.5, step: 1, positiveOnly: true },
    ],
    evaluate: ({ L0, kd, t }) => {
      if (!(L0 > 0) || !(kd > 0) || !(t > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'mg/L', outputSymbolTex: '\\text{BOD}_t', outputLabelFa: 'BOD مصرفی', outputLabelEn: 'Exerted BOD_t', errorFa: 'همه پارامترها باید مثبت باشند.', errorEn: 'All parameters must be positive.' };
      }
      const bod = L0 * (1 - Math.exp(-kd * t));
      return {
        valid: true,
        value: bod,
        formattedValue: fmtNum(bod),
        unit: 'mg/L',
        outputSymbolTex: '\\text{BOD}_t',
        outputLabelFa: `اکسیژن‌خواهی طی ${t} روز`,
        outputLabelEn: `Exerted BOD at t = ${t} d`,
        interpretationFa: `معادل ${((bod / L0) * 100).toFixed(1)}٪ از کل بار آلی قابل تجزیه تا روز ${t} مصرف شده است.`,
        interpretationEn: `${((bod / L0) * 100).toFixed(1)}% of ultimate carbonaceous demand is exerted by day ${t}.`,
      };
    },
  },
  eq_srv_curv_refr: {
    id: 'eq_srv_curv_refr',
    mode: 'canonical',
    titleFa: 'تصحیح انحنای زمین و شکست نور در ترازیابی',
    titleEn: 'Earth Curvature & Refraction Correction Calculator',
    equationTex: 'C_{cr} = 0.0675\\,K^2',
    inputs: [
      { key: 'K', symbolTex: 'K', labelFa: 'طول قرائت (فاصله دید)', labelEn: 'Sight Distance K', unit: 'km', defaultValue: 0.5, min: 0.01, step: 0.1, positiveOnly: true },
    ],
    evaluate: ({ K }) => {
      if (!(K > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm', outputSymbolTex: 'C_{cr}', outputLabelFa: 'تصحیح ترکیبی', outputLabelEn: 'Curvature-Refraction Correction', errorFa: 'طول قرائت K باید مثبت باشد.', errorEn: 'Sight distance K must be positive.' };
      }
      const ccr = 0.0675 * K * K;
      return {
        valid: true,
        value: ccr,
        formattedValue: fmtNum(ccr),
        unit: 'm',
        outputSymbolTex: 'C_{cr}',
        outputLabelFa: 'خطای ترکیبی انحنا و شکست',
        outputLabelEn: 'Combined Error C_{cr}',
        interpretationFa: `معادل ${(ccr * 1000).toFixed(2)} mm خطای سیستماتیک در قرائت شاخص؛ با برابر گرفتن طول BS و FS حذف می‌شود.`,
        interpretationEn: `Equals ${(ccr * 1000).toFixed(2)} mm systematic rod error; eliminated by balancing BS and FS distances.`,
      };
    },
  },
  eq_srv_prismoidal: {
    id: 'eq_srv_prismoidal',
    mode: 'canonical',
    titleFa: 'محاسبه حجم دقیق عملیات خاکی (فرمول منشوری)',
    titleEn: 'Prismoidal Earthwork Volume Calculator',
    equationTex: 'V_{\\text{prism}} = \\frac{L}{6}\\left(A_1 + 4A_m + A_2\\right)',
    inputs: [
      { key: 'L', symbolTex: 'L', labelFa: 'فاصله دو ایستگاه', labelEn: 'Station Spacing L', unit: 'm', defaultValue: 50, min: 1, step: 5, positiveOnly: true },
      { key: 'A1', symbolTex: 'A_1', labelFa: 'مساحت مقطع ابتدایی', labelEn: 'Start Area A_1', unit: 'm²', defaultValue: 42, min: 0, step: 2 },
      { key: 'Am', symbolTex: 'A_m', labelFa: 'مساحت مقطع میانی', labelEn: 'Mid Area A_m', unit: 'm²', defaultValue: 50, min: 0, step: 2 },
      { key: 'A2', symbolTex: 'A_2', labelFa: 'مساحت مقطع انتهایی', labelEn: 'End Area A_2', unit: 'm²', defaultValue: 64, min: 0, step: 2 },
    ],
    evaluate: ({ L, A1, Am, A2 }) => {
      if (!(L > 0) || A1 < 0 || Am < 0 || A2 < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm³', outputSymbolTex: 'V_{\\text{prism}}', outputLabelFa: 'حجم منشوری', outputLabelEn: 'Prismoidal Volume', errorFa: 'فاصله باید مثبت و مساحت‌ها نامنفی باشند.', errorEn: 'Spacing must be positive and areas non-negative.' };
      }
      const Vp = (L / 6) * (A1 + 4 * Am + A2);
      const Ve = (L / 2) * (A1 + A2);
      return {
        valid: true,
        value: Vp,
        formattedValue: fmtNum(Vp),
        unit: 'm³',
        outputSymbolTex: 'V_{\\text{prism}}',
        outputLabelFa: 'حجم دقیق منشوری عملیات خاکی',
        outputLabelEn: 'Prismoidal Earthwork Volume',
        interpretationFa: `روش میانگین دو انتها حجم ${Ve.toFixed(1)} m³ می‌دهد (اختلاف تصحیح منشوری: ${(Ve - Vp).toFixed(1)} m³).`,
        interpretationEn: `Average-end-area method yields ${Ve.toFixed(1)} m³ (prismoidal correction = ${(Ve - Vp).toFixed(1)} m³).`,
      };
    },
  },
  eq_cpm_tf: {
    id: 'eq_cpm_tf',
    mode: 'canonical',
    titleFa: 'محاسبه شناوری کل فعالیت در شبکه CPM (TF)',
    titleEn: 'CPM Total Float Calculator (TF = LS − ES)',
    equationTex: '\\text{TF} = \\text{LS} - \\text{ES}',
    inputs: [
      { key: 'LS', symbolTex: '\\text{LS}', labelFa: 'دیرترین شروع فعالیت', labelEn: 'Late Start LS', unit: 'day', defaultValue: 12, min: 0, step: 1 },
      { key: 'ES', symbolTex: '\\text{ES}', labelFa: 'زودترین شروع فعالیت', labelEn: 'Early Start ES', unit: 'day', defaultValue: 7, min: 0, step: 1 },
    ],
    evaluate: ({ LS, ES }) => {
      if (LS < 0 || ES < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'روز', outputSymbolTex: '\\text{TF}', outputLabelFa: 'شناوری کل', outputLabelEn: 'Total Float', errorFa: 'زمان‌های شروع باید نامنفی باشند.', errorEn: 'Start times must be non-negative.' };
      }
      const TF = LS - ES;
      return {
        valid: true,
        value: TF,
        formattedValue: fmtNum(TF),
        unit: 'روز',
        outputSymbolTex: '\\text{TF}',
        outputLabelFa: 'شناوری کل فعالیت',
        outputLabelEn: 'Total Float TF',
        interpretationFa: TF === 0 ? 'این فعالیت روی مسیر بحرانی قرار دارد (هر روز تأخیر = تأخیر کل پروژه).' : TF > 0 ? `تا ${TF} روز تأخیر بدون تغییر تاریخ پایان پروژه مجاز است.` : 'شناوری منفی: پروژه هم‌اکنون از موعد مقرر عقب است و نیاز به تسریع (Crashing) دارد!',
        interpretationEn: TF === 0 ? 'Critical-path activity (zero float).' : TF > 0 ? `Up to ${TF} days of delay tolerated without delaying project finish.` : 'Negative float: project is behind deadline and requires schedule compression!',
      };
    },
  },
  eq_evm_eac: {
    id: 'eq_evm_eac',
    mode: 'canonical',
    titleFa: 'پیش‌بینی هزینه نهایی پروژه در EVM (EAC = BAC / CPI)',
    titleEn: 'Earned Value Estimate at Completion (EAC)',
    equationTex: '\\text{EAC} = \\frac{\\text{BAC}}{\\text{CPI}}',
    inputs: [
      { key: 'BAC', symbolTex: '\\text{BAC}', labelFa: 'بودجه مصوب کل پروژه', labelEn: 'Budget at Completion BAC', unit: 'M', defaultValue: 1000, min: 1, step: 50, positiveOnly: true },
      { key: 'CPI', symbolTex: '\\text{CPI}', labelFa: 'شاخص عملکرد هزینه', labelEn: 'Cost Performance Index CPI', unit: '—', defaultValue: 0.85, min: 0.1, step: 0.05, positiveOnly: true },
    ],
    evaluate: ({ BAC, CPI }) => {
      if (!(BAC > 0) || !(CPI > 0)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'M', outputSymbolTex: '\\text{EAC}', outputLabelFa: 'برآورد هزینه نهایی', outputLabelEn: 'Estimate at Completion', errorFa: 'بودجه BAC و شاخص CPI باید مثبت باشند.', errorEn: 'BAC and CPI must be positive.' };
      }
      const EAC = BAC / CPI;
      const VAC = BAC - EAC;
      return {
        valid: true,
        value: EAC,
        formattedValue: fmtNum(EAC),
        unit: 'M',
        outputSymbolTex: '\\text{EAC}',
        outputLabelFa: 'برآورد هزینه تکمیل پروژه',
        outputLabelEn: 'Estimate at Completion EAC',
        interpretationFa: VAC < 0 ? `پیش‌بینی کسری بودجه (VAC) برابر ${Math.abs(VAC).toFixed(1)} واحد در پایان پروژه.` : `پروژه با صرفه‌جویی ${VAC.toFixed(1)} واحد زیر بودجه تکمیل خواهد شد.`,
        interpretationEn: VAC < 0 ? `Projected cost overrun at completion: ${Math.abs(VAC).toFixed(1)} units.` : `Projected cost underrun savings: ${VAC.toFixed(1)} units.`,
      };
    },
  },
  eq_pert_te: {
    id: 'eq_pert_te',
    mode: 'canonical',
    titleFa: 'محاسبه زمان مورد انتظار سه‌نقطه‌ای PERT (t_e)',
    titleEn: 'PERT Three-Point Expected Duration Calculator',
    equationTex: 't_e = \\frac{t_o + 4t_m + t_p}{6}',
    inputs: [
      { key: 'to', symbolTex: 't_o', labelFa: 'زمان خوش‌بینانه', labelEn: 'Optimistic t_o', unit: 'day', defaultValue: 6, min: 0.1, step: 1, positiveOnly: true },
      { key: 'tm', symbolTex: 't_m', labelFa: 'محتمل‌ترین زمان', labelEn: 'Most Likely t_m', unit: 'day', defaultValue: 10, min: 0.1, step: 1, positiveOnly: true },
      { key: 'tp', symbolTex: 't_p', labelFa: 'زمان بدبینانه', labelEn: 'Pessimistic t_p', unit: 'day', defaultValue: 20, min: 0.1, step: 1, positiveOnly: true },
    ],
    evaluate: ({ to, tm, tp }) => {
      if (!(to > 0) || !(tm >= to) || !(tp >= tm)) {
        return { valid: false, value: null, formattedValue: '—', unit: 'روز', outputSymbolTex: 't_e', outputLabelFa: 'زمان مورد انتظار', outputLabelEn: 'Expected Duration t_e', errorFa: 'باید ترتیب منطقی 0 < t_o ≤ t_m ≤ t_p برقرار باشد.', errorEn: 'Must satisfy 0 < t_o ≤ t_m ≤ t_p.' };
      }
      const te = (to + 4 * tm + tp) / 6;
      const sd = (tp - to) / 6;
      return {
        valid: true,
        value: te,
        formattedValue: fmtNum(te),
        unit: 'روز',
        outputSymbolTex: 't_e',
        outputLabelFa: 'زمان مورد انتظار PERT',
        outputLabelEn: 'PERT Expected Duration t_e',
        interpretationFa: `انحراف معیار فعالیت σ = ${sd.toFixed(2)} روز و واریانس σ² = ${(sd * sd).toFixed(2)} است.`,
        interpretationEn: `Activity standard deviation σ = ${sd.toFixed(2)} d (variance σ² = ${(sd * sd).toFixed(2)}).`,
      };
    },
  },
  eq_bogue_c3s: {
    id: 'eq_bogue_c3s',
    mode: 'canonical',
    titleFa: 'محاسبه سریع فازهای کلینکر بوگ (ASTM C150: C₃S, C₂S, C₃A, C₄AF)',
    titleEn: 'ASTM C150 Bogue Clinker Phase Quick Calculator',
    equationTex: '\\text{C}_3\\text{S} = 4.071\\,C - 7.600\\,S - 6.718\\,A - 1.430\\,F - 2.852\\,\\bar{S}',
    inputs: [
      { key: 'C', symbolTex: 'C\\;(\\text{CaO})', labelFa: 'درصد اکسید کلسیم', labelEn: 'CaO (%)', unit: '%', defaultValue: 64.0, min: 50, max: 72, step: 0.5 },
      { key: 'S', symbolTex: 'S\\;(\\text{SiO}_2)', labelFa: 'درصد سیلیس', labelEn: 'SiO₂ (%)', unit: '%', defaultValue: 21.0, min: 15, max: 28, step: 0.2 },
      { key: 'A', symbolTex: 'A\\;(\\text{Al}_2\\text{O}_3)', labelFa: 'درصد آلومینا', labelEn: 'Al₂O₃ (%)', unit: '%', defaultValue: 5.2, min: 1, max: 12, step: 0.2 },
      { key: 'F', symbolTex: 'F\\;(\\text{Fe}_2\\text{O}_3)', labelFa: 'درصد اکسید آهن', labelEn: 'Fe₂O₃ (%)', unit: '%', defaultValue: 3.3, min: 0.2, max: 8, step: 0.1 },
      { key: 'Sbar', symbolTex: '\\bar{S}\\;(\\text{SO}_3)', labelFa: 'درصد تری‌اکسید گوگرد', labelEn: 'SO₃ (%)', unit: '%', defaultValue: 2.5, min: 0, max: 5, step: 0.1 },
    ],
    evaluate: ({ C, S, A, F, Sbar }) => {
      if (C <= 0 || S <= 0 || A < 0 || F < 0 || Sbar < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: '%', outputSymbolTex: '\\text{C}_3\\text{S}', outputLabelFa: 'درصد آلیت', outputLabelEn: 'Alite C₃S', errorFa: 'درصد اکسیدهای کلینکر باید نامنفی و معتبر باشد.', errorEn: 'Oxide percentages must be valid and non-negative.' };
      }
      const c3s = 4.071 * C - 7.6 * S - 6.718 * A - 1.43 * F - 2.852 * Sbar;
      const c2s = 2.867 * S - 0.7544 * c3s;
      const c3a = Math.max(0, 2.65 * A - 1.692 * F);
      const c4af = 3.043 * F;
      const typeNoteFa = c3a <= 5 ? 'مطابق شرط C₃A تیپ V (ضدسولفات)' : c3a <= 8 ? 'مطابق شرط C₃A تیپ II (ضدسولفات متوسط)' : 'تیپ I معمولی (حساس به سولفات)';
      const typeNoteEn = c3a <= 5 ? 'Meets ASTM Type V C₃A ≤ 5%' : c3a <= 8 ? 'Meets ASTM Type II C₃A ≤ 8%' : 'Type I general use (C₃A > 8%)';
      return {
        valid: true,
        value: c3s,
        formattedValue: fmtNum(c3s),
        unit: '%',
        outputSymbolTex: '\\text{C}_3\\text{S}',
        outputLabelFa: 'درصد فاز آلیت (C₃S)',
        outputLabelEn: 'Alite Phase (C₃S)',
        interpretationFa: `سایر فازهای بوگ: $\\text{C}_2\\text{S} = ${c2s.toFixed(1)}\\%$، $\\text{C}_3\\text{A} = ${c3a.toFixed(1)}\\%$، $\\text{C}_4\\text{AF} = ${c4af.toFixed(1)}\\%$ — ${typeNoteFa}.`,
        interpretationEn: `Other Bogue phases: $\\text{C}_2\\text{S} = ${c2s.toFixed(1)}\\%$, $\\text{C}_3\\text{A} = ${c3a.toFixed(1)}\\%$, $\\text{C}_4\\text{AF} = ${c4af.toFixed(1)}\\%$ — ${typeNoteEn}.`,
      };
    },
  },
  eq_bogue_c3a: {
    id: 'eq_bogue_c3a',
    mode: 'canonical',
    titleFa: 'محاسبه سریع تری‌کلسیم آلومینات بوگ (C₃A)',
    titleEn: 'Bogue Tricalcium Aluminate (C₃A) Calculator',
    equationTex: '\\text{C}_3\\text{A} = 2.650\\,A - 1.692\\,F',
    inputs: [
      { key: 'A', symbolTex: 'A\\;(\\text{Al}_2\\text{O}_3)', labelFa: 'درصد آلومینا', labelEn: 'Al₂O₃ (%)', unit: '%', defaultValue: 5.0, min: 0.5, max: 12, step: 0.1 },
      { key: 'F', symbolTex: 'F\\;(\\text{Fe}_2\\text{O}_3)', labelFa: 'درصد اکسید آهن', labelEn: 'Fe₂O₃ (%)', unit: '%', defaultValue: 3.8, min: 0.1, max: 8, step: 0.1 },
    ],
    evaluate: ({ A, F }) => {
      if (A < 0 || F < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: '%', outputSymbolTex: '\\text{C}_3\\text{A}', outputLabelFa: 'درصد C₃A', outputLabelEn: 'C₃A (%)', errorFa: 'درصد اکسیدها نباید منفی باشد.', errorEn: 'Oxide percentages cannot be negative.' };
      }
      const c3a = Math.max(0, 2.65 * A - 1.692 * F);
      const c4af = 3.043 * F;
      const sumCheck = c4af + 2 * c3a;
      return {
        valid: true,
        value: c3a,
        formattedValue: fmtNum(c3a),
        unit: '%',
        outputSymbolTex: '\\text{C}_3\\text{A}',
        outputLabelFa: 'درصد تری‌کلسیم آلومینات',
        outputLabelEn: 'Tricalcium Aluminate (C₃A)',
        interpretationFa: `$\\text{C}_4\\text{AF} = ${c4af.toFixed(1)}\\%$ و $\\text{C}_4\\text{AF}+2\\text{C}_3\\text{A} = ${sumCheck.toFixed(1)}\\%$ (${c3a <= 5 && sumCheck <= 25 ? 'مجاز برای سیمان تیپ V' : c3a <= 8 ? 'مجاز برای سیمان تیپ II' : 'مناسب محیط غیرسولفاته تیپ I'}).`,
        interpretationEn: `$\\text{C}_4\\text{AF} = ${c4af.toFixed(1)}\\%$, $\\text{C}_4\\text{AF}+2\\text{C}_3\\text{A} = ${sumCheck.toFixed(1)}\\%$ (${c3a <= 5 && sumCheck <= 25 ? 'ASTM Type V compliant' : c3a <= 8 ? 'ASTM Type II compliant' : 'Type I general use'}).`,
      };
    },
  },
  eq_hydration_heat_bogue: {
    id: 'eq_hydration_heat_bogue',
    mode: 'canonical',
    titleFa: 'محاسبه سریع گرمای کل هیدراتاسیون سیمان (H_total)',
    titleEn: 'Cement Total Heat of Hydration Quick Calculator',
    equationTex: 'H_{\\text{total}} \\approx 500\\,f_{C_3S} + 260\\,f_{C_2S} + 865\\,f_{C_3A} + 420\\,f_{C_4AF}',
    inputs: [
      { key: 'fC3S', symbolTex: 'f_{C_3S}', labelFa: 'کسر وزنی آلیت', labelEn: 'Alite fraction f_{C3S}', unit: '—', defaultValue: 0.54, min: 0, max: 0.85, step: 0.02 },
      { key: 'fC2S', symbolTex: 'f_{C_2S}', labelFa: 'کسر وزنی بلیت', labelEn: 'Belite fraction f_{C2S}', unit: '—', defaultValue: 0.20, min: 0, max: 0.70, step: 0.02 },
      { key: 'fC3A', symbolTex: 'f_{C_3A}', labelFa: 'کسر وزنی C₃A', labelEn: 'C₃A fraction f_{C3A}', unit: '—', defaultValue: 0.08, min: 0, max: 0.20, step: 0.01 },
      { key: 'fC4AF', symbolTex: 'f_{C_4AF}', labelFa: 'کسر وزنی فریت', labelEn: 'Ferrite fraction f_{C4AF}', unit: '—', defaultValue: 0.10, min: 0, max: 0.25, step: 0.01 },
    ],
    evaluate: ({ fC3S, fC2S, fC3A, fC4AF }) => {
      const sum = fC3S + fC2S + fC3A + fC4AF;
      if (fC3S < 0 || fC2S < 0 || fC3A < 0 || fC4AF < 0 || sum > 1.02) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kJ/kg', outputSymbolTex: 'H_{\\text{total}}', outputLabelFa: 'گرمای کل هیدراتاسیون', outputLabelEn: 'Total Heat of Hydration', errorFa: 'کسرهای وزنی باید نامنفی و مجموع آن‌ها حداکثر ۱ باشد.', errorEn: 'Mass fractions must be non-negative and sum to ≤ 1.0.' };
      }
      const H = 500 * fC3S + 260 * fC2S + 865 * fC3A + 420 * fC4AF;
      const clsFa = H < 360 ? 'سیمان کم‌حرارت (مناسب بتن حجیم)' : H <= 440 ? 'گرمای هیدراتاسیون متوسط (تیپ II)' : 'گرمای هیدراتاسیون بالا (تیپ I / III)';
      const clsEn = H < 360 ? 'Low-heat cement (suitable for mass concrete)' : H <= 440 ? 'Moderate heat (Type II)' : 'High heat of hydration (Type I / III)';
      return {
        valid: true,
        value: H,
        formattedValue: fmtNum(H),
        unit: 'kJ/kg',
        outputSymbolTex: 'H_{\\text{total}}',
        outputLabelFa: 'گرمای کل هیدراتاسیون',
        outputLabelEn: 'Total Heat of Hydration',
        interpretationFa: `معادل ${(H / 4.184).toFixed(1)} cal/g (مجموع کسر کلینکر ${(sum * 100).toFixed(0)}%) — ${clsFa}.`,
        interpretationEn: `Equivalent to ${(H / 4.184).toFixed(1)} cal/g (total clinker ${(sum * 100).toFixed(0)}%) — ${clsEn}.`,
      };
    },
  },
  eq_equivalent_alkali: {
    id: 'eq_equivalent_alkali',
    mode: 'canonical',
    titleFa: 'محاسبه قلیائیت معادل سیمان برای کنترل ASR',
    titleEn: 'Equivalent Alkali Content (ASR) Calculator',
    equationTex: '\\text{Na}_2\\text{O}_{\\text{eq}} = \\text{Na}_2\\text{O} + 0.658\\,\\text{K}_2\\text{O}',
    inputs: [
      { key: 'Na2O', symbolTex: '\\text{Na}_2\\text{O}', labelFa: 'درصد اکسید سدیم', labelEn: 'Na₂O (%)', unit: '%', defaultValue: 0.22, min: 0, max: 3, step: 0.02 },
      { key: 'K2O', symbolTex: '\\text{K}_2\\text{O}', labelFa: 'درصد اکسید پتاسیم', labelEn: 'K₂O (%)', unit: '%', defaultValue: 0.55, min: 0, max: 3, step: 0.02 },
    ],
    evaluate: ({ Na2O, K2O }) => {
      if (Na2O < 0 || K2O < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: '%', outputSymbolTex: '\\text{Na}_2\\text{O}_{\\text{eq}}', outputLabelFa: 'قلیائیت معادل', outputLabelEn: 'Equivalent Alkali', errorFa: 'درصد اکسیدها نباید منفی باشد.', errorEn: 'Oxide percentages cannot be negative.' };
      }
      const eq = Na2O + 0.658 * K2O;
      const lowAlkali = eq <= 0.6;
      return {
        valid: true,
        value: eq,
        formattedValue: fmtNum(eq),
        unit: '%',
        outputSymbolTex: '\\text{Na}_2\\text{O}_{\\text{eq}}',
        outputLabelFa: 'قلیائیت معادل (Na₂O_eq)',
        outputLabelEn: 'Equivalent Alkali (Na₂O_eq)',
        interpretationFa: lowAlkali ? 'در محدوده سیمان کم‌قلیا (≤ 0.60% ASTM C150) — ریسک پایین ASR.' : 'بیشتر از حد 0.60% سیمان کم‌قلیا — در صورت سنگدانه واکنش‌زا، مصرف پوزولان (خاکستر بادی/میکروسیلیس) الزامی است.',
        interpretationEn: lowAlkali ? 'Qualifies as ASTM C150 Low-Alkali Cement (≤ 0.60%) — low ASR risk.' : 'Exceeds 0.60% low-alkali limit — SCM mitigation required with reactive aggregates.',
      };
    },
  },
  eq_hydrostatic_gamma_h: {
    id: 'eq_hydrostatic_gamma_h',
    mode: 'canonical',
    titleFa: 'محاسبه سریع فشار هیدرواستاتیک سیال (p = γ h)',
    titleEn: 'Hydrostatic Fluid Pressure Quick Calculator (p = ρgh)',
    equationTex: 'p = \\rho g h = \\gamma h',
    inputs: [
      { key: 'rho', symbolTex: '\\rho', labelFa: 'چگالی سیال (آب ≈ 1000)', labelEn: 'Fluid Density ρ', unit: 'kg/m³', defaultValue: 1000, min: 100, step: 10, positiveOnly: true },
      { key: 'h', symbolTex: 'h', labelFa: 'عمق زیر سطح آزاد', labelEn: 'Submergence Depth h', unit: 'm', defaultValue: 8.5, min: 0, step: 0.5 },
    ],
    evaluate: ({ rho, h }) => {
      if (rho <= 0 || h < 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kPa', outputSymbolTex: 'p', outputLabelFa: 'فشار نسبی هیدرواستاتیک', outputLabelEn: 'Gauge Hydrostatic Pressure', errorFa: 'چگالی باید مثبت و عمق نامنفی باشد.', errorEn: 'Density must be positive and depth non-negative.' };
      }
      const pKpa = (rho * 9.81 * h) / 1000;
      return {
        valid: true,
        value: pKpa,
        formattedValue: fmtNum(pKpa),
        unit: 'kPa',
        outputSymbolTex: 'p',
        outputLabelFa: 'فشار نسبی هیدرواستاتیک',
        outputLabelEn: 'Gauge Hydrostatic Pressure',
        interpretationFa: `معادل ${(pKpa / 100).toFixed(2)} bar یا ${(pKpa / 101.325).toFixed(2)} اتمسفر (فشار مطلق ≈ ${(pKpa + 101.325).toFixed(1)} kPa).`,
        interpretationEn: `Equivalent to ${(pKpa / 100).toFixed(2)} bar or ${(pKpa / 101.325).toFixed(2)} atm (absolute ≈ ${(pKpa + 101.325).toFixed(1)} kPa).`,
      };
    },
  },
  eq_hazen_williams_headloss: {
    id: 'eq_hazen_williams_headloss',
    mode: 'canonical',
    titleFa: 'محاسبه افت هد لوله هیزن–ویلیامز (SI)',
    titleEn: 'Hazen–Williams Pipe Head Loss Quick Calculator (SI)',
    equationTex: 'h_{\\text{HW}} = 10.67 \\frac{L\\,Q^{1.852}}{C^{1.852}\\,D^{4.87}}',
    inputs: [
      { key: 'L', symbolTex: 'L', labelFa: 'طول خط لوله', labelEn: 'Pipe Length L', unit: 'm', defaultValue: 1200, min: 1, step: 50, positiveOnly: true },
      { key: 'Q', symbolTex: 'Q', labelFa: 'دبی جریان', labelEn: 'Discharge Q', unit: 'm³/s', defaultValue: 0.12, min: 0.001, step: 0.01, positiveOnly: true },
      { key: 'C', symbolTex: 'C', labelFa: 'ضریب هیزن–ویلیامز (پلی‌اتیلن≈140)', labelEn: 'Hazen–Williams C', unit: '—', defaultValue: 130, min: 60, max: 160, step: 5, positiveOnly: true },
      { key: 'D', symbolTex: 'D', labelFa: 'قطر داخلی لوله', labelEn: 'Internal Diameter D', unit: 'm', defaultValue: 0.3, min: 0.05, step: 0.02, positiveOnly: true },
    ],
    evaluate: ({ L, Q, C, D }) => {
      if (L <= 0 || Q <= 0 || C <= 0 || D <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm', outputSymbolTex: 'h_{\\text{HW}}', outputLabelFa: 'افت هد اصطکاکی', outputLabelEn: 'Friction Head Loss', errorFa: 'تمام پارامترهای خط لوله باید مثبت باشند.', errorEn: 'All pipe parameters must be strictly positive.' };
      }
      const hf = 10.67 * L * Math.pow(Q, 1.852) / (Math.pow(C, 1.852) * Math.pow(D, 4.87));
      const V = Q / (Math.PI * D * D / 4);
      const slopePct = (hf / L) * 1000;
      return {
        valid: true,
        value: hf,
        formattedValue: fmtNum(hf),
        unit: 'm',
        outputSymbolTex: 'h_{\\text{HW}}',
        outputLabelFa: 'افت هد اصطکاکی هیزن–ویلیامز',
        outputLabelEn: 'Hazen–Williams Head Loss',
        interpretationFa: `سرعت جریان $V = ${V.toFixed(2)}\\,\\text{m/s}$ (${V >= 0.6 && V <= 2.5 ? 'در بازه مجاز نشریه ۳-۱۱۷' : V < 0.6 ? 'خطر ته‌نشینی (<0.6 m/s)' : 'سرعت بالا (>2.5 m/s)'}) و شیب هیدرولیکی ${slopePct.toFixed(2)} m/km.`,
        interpretationEn: `Velocity $V = ${V.toFixed(2)}\\,\\text{m/s}$ and hydraulic gradient ${slopePct.toFixed(2)} m/km.`,
      };
    },
  },
  eq_manning_discharge: {
    id: 'eq_manning_discharge',
    mode: 'canonical',
    titleFa: 'محاسبه دبی جریان یکنواخت مانینگ در کانال ذوزنقه‌ای/مستطیلی',
    titleEn: 'Manning Uniform Open-Channel Discharge Calculator (SI)',
    equationTex: 'Q = \\frac{1}{n} A R^{2/3} S_0^{1/2}',
    inputs: [
      { key: 'b', symbolTex: 'b', labelFa: 'عرض کف کانال', labelEn: 'Bottom Width b', unit: 'm', defaultValue: 3.0, min: 0.2, step: 0.2, positiveOnly: true },
      { key: 'y', symbolTex: 'y', labelFa: 'عمق جریان', labelEn: 'Flow Depth y', unit: 'm', defaultValue: 1.2, min: 0.05, step: 0.1, positiveOnly: true },
      { key: 'z', symbolTex: 'z', labelFa: 'شیب دیواره (0=مستطیلی)', labelEn: 'Side Slope z (H:V)', unit: '—', defaultValue: 1.5, min: 0, max: 5, step: 0.5 },
      { key: 'n', symbolTex: 'n', labelFa: 'ضریب زبری مانینگ', labelEn: 'Manning n', unit: 's/m¹/³', defaultValue: 0.015, min: 0.009, max: 0.1, step: 0.001, positiveOnly: true },
      { key: 'S0', symbolTex: 'S_0', labelFa: 'شیب طولی کف کانال', labelEn: 'Bed Slope S_0', unit: 'm/m', defaultValue: 0.001, min: 0.00005, step: 0.0005, positiveOnly: true },
    ],
    evaluate: ({ b, y, z, n, S0 }) => {
      if (b <= 0 || y <= 0 || z < 0 || n <= 0 || S0 <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm³/s', outputSymbolTex: 'Q', outputLabelFa: 'دبی عبور کانال', outputLabelEn: 'Channel Discharge Q', errorFa: 'ابعاد کانال، زبری و شیب بستر باید معتبر و مثبت باشند.', errorEn: 'Channel dimensions, roughness n, and slope S_0 must be positive.' };
      }
      const A = (b + z * y) * y;
      const P = b + 2 * y * Math.sqrt(1 + z * z);
      const R = A / P;
      const T = b + 2 * z * y;
      const Q = (1 / n) * A * Math.pow(R, 2 / 3) * Math.sqrt(S0);
      const V = Q / A;
      const Fr = V / Math.sqrt(9.81 * (A / T));
      return {
        valid: true,
        value: Q,
        formattedValue: fmtNum(Q),
        unit: 'm³/s',
        outputSymbolTex: 'Q',
        outputLabelFa: 'دبی جریان یکنواخت مانینگ',
        outputLabelEn: 'Manning Uniform Discharge',
        interpretationFa: `$V = ${V.toFixed(2)}\\,\\text{m/s}$، $R = ${R.toFixed(2)}\\,\\text{m}$ و عدد فرود $Fr = ${Fr.toFixed(2)}$ (${Fr < 1 ? 'زیربحرانی' : Fr > 1 ? 'فوق‌بحرانی' : 'بحرانی'}).`,
        interpretationEn: `$V = ${V.toFixed(2)}\\,\\text{m/s}$, $R = ${R.toFixed(2)}\\,\\text{m}$, $Fr = ${Fr.toFixed(2)}$ (${Fr < 1 ? 'Subcritical' : Fr > 1 ? 'Supercritical' : 'Critical'}).`,
      };
    },
  },
  eq_specific_energy: {
    id: 'eq_specific_energy',
    mode: 'canonical',
    titleFa: 'محاسبه سریع انرژی مخصوص، عمق بحرانی و رژیم جریان کانال باز',
    titleEn: 'Specific Energy E, Critical Depth y_c & Froude Quick Calculator',
    equationTex: 'E = y + \\frac{V^2}{2g}, \\quad y_c = \\left(\\frac{q^2}{g}\\right)^{1/3}',
    inputs: [
      { key: 'q', symbolTex: 'q', labelFa: 'دبی واحد عرض (Q/b)', labelEn: 'Unit Discharge q = Q/b', unit: 'm²/s', defaultValue: 3.0, min: 0.1, step: 0.25, positiveOnly: true },
      { key: 'y', symbolTex: 'y', labelFa: 'عمق جریان کانال', labelEn: 'Flow Depth y', unit: 'm', defaultValue: 1.4, min: 0.05, step: 0.1, positiveOnly: true },
    ],
    evaluate: ({ q, y }) => {
      if (q <= 0 || y <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm', outputSymbolTex: 'E', outputLabelFa: 'انرژی مخصوص', outputLabelEn: 'Specific Energy E', errorFa: 'دبی واحد عرض و عمق جریان باید مثبت باشند.', errorEn: 'Unit discharge q and depth y must be strictly positive.' };
      }
      const g = 9.81;
      const V = q / y;
      const E = y + (V * V) / (2 * g);
      const yc = Math.cbrt((q * q) / g);
      const Emin = 1.5 * yc;
      const Fr = V / Math.sqrt(g * y);
      return {
        valid: true,
        value: E,
        formattedValue: fmtNum(E),
        unit: 'm',
        outputSymbolTex: 'E',
        outputLabelFa: 'انرژی مخصوص جریان',
        outputLabelEn: 'Specific Energy E',
        interpretationFa: `$y_c = ${yc.toFixed(2)}\\,\\text{m}$، $E_{\\min} = ${Emin.toFixed(2)}\\,\\text{m}$ و $Fr = ${Fr.toFixed(2)}$ (${Fr < 0.98 ? 'جریان زیربحرانی — کنترل از پایین‌دست' : Fr > 1.02 ? 'جریان فوق‌بحرانی — کنترل از بالادست' : 'جریان بحرانی'}).`,
        interpretationEn: `$y_c = ${yc.toFixed(2)}\\,\\text{m}$, $E_{\\min} = ${Emin.toFixed(2)}\\,\\text{m}$, $Fr = ${Fr.toFixed(2)}$ (${Fr < 0.98 ? 'Subcritical' : Fr > 1.02 ? 'Supercritical' : 'Critical'}).`,
      };
    },
  },
  eq_ogee_spillway: {
    id: 'eq_ogee_spillway',
    mode: 'canonical',
    titleFa: 'محاسبه دبی تخلیه سرریز اوجی (Q = C_d L_eff H_d^{3/2})',
    titleEn: 'Ogee Spillway Discharge Quick Calculator',
    equationTex: 'Q = C_d\\,L_{\\text{eff}}\\,H_d^{3/2}',
    inputs: [
      { key: 'Cd', symbolTex: 'C_d', labelFa: 'ضریب دبی سرریز (SI ≈ 2.1–2.2)', labelEn: 'Discharge Coefficient C_d', unit: 'm¹/²/s', defaultValue: 2.15, min: 1.2, max: 2.4, step: 0.05, positiveOnly: true },
      { key: 'Leff', symbolTex: 'L_{\\text{eff}}', labelFa: 'طول مؤثر تاج سرریز', labelEn: 'Effective Crest Length L_{eff}', unit: 'm', defaultValue: 40, min: 1, step: 2, positiveOnly: true },
      { key: 'Hd', symbolTex: 'H_d', labelFa: 'هد کل روی تاج', labelEn: 'Total Head over Crest H_d', unit: 'm', defaultValue: 2.8, min: 0.1, step: 0.2, positiveOnly: true },
    ],
    evaluate: ({ Cd, Leff, Hd }) => {
      if (Cd <= 0 || Leff <= 0 || Hd <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm³/s', outputSymbolTex: 'Q', outputLabelFa: 'دبی تخلیه سرریز', outputLabelEn: 'Spillway Discharge', errorFa: 'ضریب دبی، طول مؤثر و هد باید مثبت باشند.', errorEn: 'All spillway inputs must be positive.' };
      }
      const Q = Cd * Leff * Math.pow(Hd, 1.5);
      return {
        valid: true,
        value: Q,
        formattedValue: fmtNum(Q),
        unit: 'm³/s',
        outputSymbolTex: 'Q',
        outputLabelFa: 'دبی عبور از سرریز اوجی',
        outputLabelEn: 'Ogee Spillway Discharge',
        interpretationFa: `دبی واحد طول تاج برابر $q = ${(Q / Leff).toFixed(2)}\\,\\text{m}^2/\\text{s}$ (حداکثر توان تخلیه بدون فشار منفی مخرب تا $H/H_d \\le 1.33$).`,
        interpretationEn: `Unit crest discharge $q = ${(Q / Leff).toFixed(2)}\\,\\text{m}^2/\\text{s}$ (cavitation-safe up to $H/H_d \\le 1.33$).`,
      };
    },
  },
  eq_shields_bed_shear: {
    id: 'eq_shields_bed_shear',
    mode: 'canonical',
    titleFa: 'محاسبه تنش برشی بستر و پارامتر شیلدز آستانه حرکت رسوب',
    titleEn: 'Bed Shear Stress τ_0 & Shields Parameter θ_* Quick Calculator',
    equationTex: '\\tau_0 = \\gamma R S_0, \\quad \\theta_* = \\frac{\\tau_0}{(G_s - 1)\\gamma d_{50}}',
    inputs: [
      { key: 'R', symbolTex: 'R', labelFa: 'شعاع هیدرولیکی جریان', labelEn: 'Hydraulic Radius R', unit: 'm', defaultValue: 1.5, min: 0.05, step: 0.1, positiveOnly: true },
      { key: 'S0', symbolTex: 'S_0', labelFa: 'شیب انرژی/بستر', labelEn: 'Energy/Bed Slope S_0', unit: 'm/m', defaultValue: 0.0012, min: 0.00005, step: 0.0002, positiveOnly: true },
      { key: 'd50mm', symbolTex: 'd_{50}', labelFa: 'قطر میانه رسوب (mm)', labelEn: 'Median Grain Size d_{50}', unit: 'mm', defaultValue: 12, min: 0.1, step: 1, positiveOnly: true },
      { key: 'Gs', symbolTex: 'G_s', labelFa: 'چگالی ویژه رسوب (کوارتز=2.65)', labelEn: 'Specific Gravity G_s', unit: '—', defaultValue: 2.65, min: 1.2, max: 4, step: 0.05 },
    ],
    evaluate: ({ R, S0, d50mm, Gs }) => {
      if (R <= 0 || S0 <= 0 || d50mm <= 0 || Gs <= 1) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: '\\theta_*', outputLabelFa: 'پارامتر بی‌بعد شیلدز', outputLabelEn: 'Shields Parameter', errorFa: 'پارامترها باید مثبت و G_s > 1 باشد.', errorEn: 'Inputs must be positive with G_s > 1.' };
      }
      const gamma = 9810;
      const tau0 = gamma * R * S0;
      const uStar = Math.sqrt(tau0 / 1000);
      const theta = tau0 / ((Gs - 1) * gamma * (d50mm / 1000));
      const mobile = theta >= 0.047;
      return {
        valid: true,
        value: theta,
        formattedValue: fmtNum(theta),
        unit: 'بی‌بعد',
        outputSymbolTex: '\\theta_*',
        outputLabelFa: 'عدد بی‌بعد شیلدز',
        outputLabelEn: 'Shields Mobility Parameter',
        interpretationFa: `$\\tau_0 = ${tau0.toFixed(1)}\\,\\text{Pa}$ و $u_* = ${uStar.toFixed(3)}\\,\\text{m/s}$ — ${mobile ? 'بیش از آستانه بحرانی ($\\theta_c \\approx 0.047$): رسوب بستر در حال حرکت و فرسایش است.' : 'کمتر از آستانه بحرانی ($\\theta_c \\approx 0.047$): بستر پایدار است.'}`,
        interpretationEn: `$\\tau_0 = ${tau0.toFixed(1)}\\,\\text{Pa}$, $u_* = ${uStar.toFixed(3)}\\,\\text{m/s}$ — ${mobile ? 'Exceeds critical Shields threshold (~0.047): bed is mobile.' : 'Below critical threshold (~0.047): bed remains stable.'}`,
      };
    },
  },
  eq_hec18_pier_scour: {
    id: 'eq_hec18_pier_scour',
    mode: 'canonical',
    titleFa: 'برآورد عمق آبشستگی موضعی پایه پل (HEC-18 / CSU)',
    titleEn: 'HEC-18 Bridge Pier Local Scour Depth Calculator',
    equationTex: '\\frac{y_s}{y_1} = 2.0\\,K_1 K_2 K_3 \\left(\\frac{a}{y_1}\\right)^{0.65} Fr_1^{0.43}',
    inputs: [
      { key: 'a', symbolTex: 'a', labelFa: 'عرض پایه پل', labelEn: 'Pier Width a', unit: 'm', defaultValue: 1.5, min: 0.2, step: 0.1, positiveOnly: true },
      { key: 'y1', symbolTex: 'y_1', labelFa: 'عمق جریان بالادست', labelEn: 'Upstream Depth y_1', unit: 'm', defaultValue: 3.5, min: 0.2, step: 0.2, positiveOnly: true },
      { key: 'Fr1', symbolTex: 'Fr_1', labelFa: 'عدد فرود بالادست', labelEn: 'Approach Froude Fr_1', unit: '—', defaultValue: 0.45, min: 0.05, max: 2.5, step: 0.05, positiveOnly: true },
      { key: 'K', symbolTex: 'K_1 K_2 K_3', labelFa: 'حاصل‌ضرب ضرایب اصلاح K', labelEn: 'Combined Factor K_1 K_2 K_3', unit: '—', defaultValue: 1.1, min: 0.5, max: 4, step: 0.1, positiveOnly: true },
    ],
    evaluate: ({ a, y1, Fr1, K }) => {
      if (a <= 0 || y1 <= 0 || Fr1 <= 0 || K <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm', outputSymbolTex: 'y_s', outputLabelFa: 'عمق آبشستگی پایه پل', outputLabelEn: 'Pier Scour Depth', errorFa: 'همه ورودی‌های پایه پل باید مثبت باشند.', errorEn: 'All pier scour inputs must be strictly positive.' };
      }
      const ys = y1 * 2.0 * K * Math.pow(a / y1, 0.65) * Math.pow(Fr1, 0.43);
      return {
        valid: true,
        value: ys,
        formattedValue: fmtNum(ys),
        unit: 'm',
        outputSymbolTex: 'y_s',
        outputLabelFa: 'عمق آبشستگی موضعی (HEC-18)',
        outputLabelEn: 'Local Pier Scour Depth y_s',
        interpretationFa: `نسبت $y_s/a = ${(ys / a).toFixed(2)}$ — تراز کف پی یا شمع پایه پل باید با حاشیه ایمنی کافی پایین‌تر از عمق ${ys.toFixed(2)} m اجرا شود.`,
        interpretationEn: `Ratio $y_s/a = ${(ys / a).toFixed(2)}$ — foundation embedment must safely clear ${ys.toFixed(2)} m scour depth.`,
      };
    },
  },
  eq_scs_cn_runoff: {
    id: 'eq_scs_cn_runoff',
    mode: 'canonical',
    titleFa: 'محاسبه عمق رواناب مستقیم به روش SCS–CN (NRCS)',
    titleEn: 'SCS Curve Number (CN) Direct Runoff Quick Calculator',
    equationTex: 'Q = \\frac{(P - 0.2S)^2}{P + 0.8S}, \\quad S = \\frac{25400}{\\text{CN}} - 254',
    inputs: [
      { key: 'P', symbolTex: 'P', labelFa: 'عمق بارش کل رگبار', labelEn: 'Total Storm Rainfall P', unit: 'mm', defaultValue: 85, min: 1, step: 5, positiveOnly: true },
      { key: 'CN', symbolTex: '\\text{CN}', labelFa: 'شماره منحنی حوضه (30–98)', labelEn: 'Curve Number CN', unit: '—', defaultValue: 78, min: 30, max: 98, step: 2 },
    ],
    evaluate: ({ P, CN }) => {
      if (P <= 0 || CN < 30 || CN > 100) {
        return { valid: false, value: null, formattedValue: '—', unit: 'mm', outputSymbolTex: 'Q', outputLabelFa: 'عمق رواناب مستقیم', outputLabelEn: 'Direct Runoff Depth', errorFa: 'بارش باید مثبت و شماره منحنی CN بین 30 تا 100 باشد.', errorEn: 'Rainfall P must be positive and CN between 30 and 100.' };
      }
      const S = 25400 / CN - 254;
      const Ia = 0.2 * S;
      const Q = P <= Ia ? 0 : Math.pow(P - Ia, 2) / (P + 0.8 * S);
      return {
        valid: true,
        value: Q,
        formattedValue: fmtNum(Q),
        unit: 'mm',
        outputSymbolTex: 'Q',
        outputLabelFa: 'عمق رواناب مستقیم (SCS-CN)',
        outputLabelEn: 'Direct Runoff Depth Q',
        interpretationFa: `نگهداشت پتانسیل $S = ${S.toFixed(1)}\\,\\text{mm}$ و تلفات اولیه $I_a = 0.2S = ${Ia.toFixed(1)}\\,\\text{mm}$ (${Q === 0 ? 'بارش کمتر از تلفات اولیه بوده و روانابی تولید نمی‌شود' : `ضریب رواناب مؤثر ${(Q / P * 100).toFixed(1)}%`}).`,
        interpretationEn: `Potential retention $S = ${S.toFixed(1)}\\,\\text{mm}$, initial abstraction $I_a = ${Ia.toFixed(1)}\\,\\text{mm}$ (effective runoff ratio ${(Q / P * 100).toFixed(1)}%).`,
      };
    },
  },
  eq_thiem_well: {
    id: 'eq_thiem_well',
    mode: 'canonical',
    titleFa: 'محاسبه قابلیت انتقال آبخوان محصور (معادله تیئم)',
    titleEn: 'Thiem Confined-Aquifer Transmissivity Quick Calculator',
    equationTex: 'T = \\frac{Q}{2\\pi (s_1 - s_2)} \\ln\\left(\\frac{r_2}{r_1}\\right)',
    inputs: [
      { key: 'Q', symbolTex: 'Q', labelFa: 'دبی پمپاژ ثابت چاه', labelEn: 'Steady Pumping Rate Q', unit: 'm³/day', defaultValue: 1800, min: 10, step: 100, positiveOnly: true },
      { key: 's1', symbolTex: 's_1', labelFa: 'افت چاه مشاهده‌ای نزدیک', labelEn: 'Near Drawdown s_1', unit: 'm', defaultValue: 3.4, min: 0.1, step: 0.2, positiveOnly: true },
      { key: 's2', symbolTex: 's_2', labelFa: 'افت چاه مشاهده‌ای دور', labelEn: 'Far Drawdown s_2', unit: 'm', defaultValue: 1.6, min: 0.05, step: 0.2, positiveOnly: true },
      { key: 'r1', symbolTex: 'r_1', labelFa: 'فاصله شعاعی نزدیک', labelEn: 'Near Radius r_1', unit: 'm', defaultValue: 20, min: 1, step: 5, positiveOnly: true },
      { key: 'r2', symbolTex: 'r_2', labelFa: 'فاصله شعاعی دور', labelEn: 'Far Radius r_2', unit: 'm', defaultValue: 120, min: 2, step: 10, positiveOnly: true },
    ],
    evaluate: ({ Q, s1, s2, r1, r2 }) => {
      if (Q <= 0 || r1 <= 0 || r2 <= r1 || s1 <= s2) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm²/day', outputSymbolTex: 'T', outputLabelFa: 'قابلیت انتقال آبخوان', outputLabelEn: 'Aquifer Transmissivity T', errorFa: 'باید r_2 > r_1 و افت نزدیک s_1 > s_2 باشد.', errorEn: 'Requires r_2 > r_1 and near drawdown s_1 > s_2.' };
      }
      const T = (Q / (2 * Math.PI * (s1 - s2))) * Math.log(r2 / r1);
      return {
        valid: true,
        value: T,
        formattedValue: fmtNum(T),
        unit: 'm²/day',
        outputSymbolTex: 'T',
        outputLabelFa: 'قابلیت انتقال آبخوان (T = Kb)',
        outputLabelEn: 'Aquifer Transmissivity T',
        interpretationFa: T > 250 ? 'آبخوان با قابلیت انتقال بالا (مناسب بهره‌برداری شرب/کشاورزی منطقه‌ای).' : 'قابلیت انتقال متوسط تا پایین — مدیریت فاصله چاه‌ها جهت جلوگیری از تداخل افت ضروری است.',
        interpretationEn: T > 250 ? 'High-transmissivity aquifer suitable for regional supply.' : 'Moderate/low transmissivity — manage well spacing to curb drawdown interference.',
      };
    },
  },
  eq_clarifier_sor_td: {
    id: 'eq_clarifier_sor_td',
    mode: 'canonical',
    titleFa: 'محاسبه نرخ بارگذاری سطحی (SOR) و زمان ماند حوض ته‌نشینی',
    titleEn: 'Clarifier Surface Overflow Rate (SOR) & Detention Time Calculator',
    equationTex: '\\text{SOR} = \\frac{Q}{L \\cdot W}, \\quad t_d = \\frac{L \\cdot W \\cdot H}{Q}',
    inputs: [
      { key: 'Q', symbolTex: 'Q', labelFa: 'دبی ورودی حوضچه', labelEn: 'Inflow Discharge Q', unit: 'm³/day', defaultValue: 9600, min: 100, step: 500, positiveOnly: true },
      { key: 'L', symbolTex: 'L', labelFa: 'طول حوض ته‌نشینی', labelEn: 'Basin Length L', unit: 'm', defaultValue: 30, min: 4, step: 2, positiveOnly: true },
      { key: 'W', symbolTex: 'W', labelFa: 'عرض حوض ته‌نشینی', labelEn: 'Basin Width W', unit: 'm', defaultValue: 10, min: 2, step: 1, positiveOnly: true },
      { key: 'H', auxiliary: true, symbolTex: 'H', labelFa: 'عمق مفید حوضچه', labelEn: 'Effective Depth H', unit: 'm', defaultValue: 3.5, min: 1.5, max: 6, step: 0.25, positiveOnly: true },
    ],
    evaluate: ({ Q, L, W, H }) => {
      if (Q <= 0 || L <= 0 || W <= 0 || H <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm/day', outputSymbolTex: '\\text{SOR}', outputLabelFa: 'نرخ بارگذاری سطحی', outputLabelEn: 'Surface Overflow Rate', errorFa: 'دبی و ابعاد حوضچه باید مثبت باشند.', errorEn: 'Flow rate and clarifier dimensions must be positive.' };
      }
      const A = L * W;
      const sor = Q / A;
      const tdHr = (A * H / Q) * 24;
      const ok = sor >= 20 && sor <= 45;
      return {
        valid: true,
        value: sor,
        formattedValue: fmtNum(sor),
        unit: 'm³/m²·day',
        outputSymbolTex: '\\text{SOR}',
        outputLabelFa: 'نرخ بارگذاری سطحی (SOR)',
        outputLabelEn: 'Surface Overflow Rate',
        interpretationFa: `زمان ماند هیدرولیکی $t_d = ${tdHr.toFixed(2)}\\,\\text{hr}$ — ${ok ? 'در محدوده استاندارد حوض ته‌نشینی تصفیه‌خانه (20–45 m/day).' : sor > 45 ? 'بیش از حد مجاز؛ ریسک فرار لخته‌ها به سرریز خروجی!' : 'بسیار محافظه‌کارانه (ابعاد حوضچه بزرگ‌تر از نیاز معمول).'}`,
        interpretationEn: `Hydraulic detention time $t_d = ${tdHr.toFixed(2)}\\,\\text{hr}$ (${ok ? 'within standard 20–45 m/day clarifier range' : sor > 45 ? 'high overflow rate — risk of floc carryover' : 'conservative sizing'}).`,
      };
    },
  },
  eq_camp_gradient_g: {
    id: 'eq_camp_gradient_g',
    mode: 'canonical',
    titleFa: 'محاسبه گرادیان سرعت کمپ–استاین (G) و عدد Gτ در انعقاد/لخته‌سازی',
    titleEn: 'Camp–Stein Velocity Gradient G & Camp Number Gτ Calculator',
    equationTex: 'G = \\sqrt{\\frac{P}{\\mu V}}, \\quad G\\tau = G \\cdot t',
    inputs: [
      { key: 'P', symbolTex: 'P', labelFa: 'توان منتقل‌شده به آب', labelEn: 'Water Power P', unit: 'W', defaultValue: 1800, min: 10, step: 100, positiveOnly: true },
      { key: 'V', symbolTex: 'V', labelFa: 'حجم حوضچه اختلاط/لخته‌سازی', labelEn: 'Basin Volume V', unit: 'm³', defaultValue: 600, min: 0.5, step: 25, positiveOnly: true },
      { key: 'tMin', auxiliary: true, symbolTex: '\\tau', labelFa: 'زمان ماند (دقیقه)', labelEn: 'Detention Time (min)', unit: 'min', defaultValue: 30, min: 0.2, step: 2, positiveOnly: true },
      { key: 'mu', symbolTex: '\\mu', labelFa: 'ویسکوزیته دینامیکی (20°C≈0.001)', labelEn: 'Dynamic Viscosity μ', unit: 'Pa·s', defaultValue: 0.001, min: 0.0004, max: 0.002, step: 0.0001, positiveOnly: true },
    ],
    evaluate: ({ P, V, tMin, mu }) => {
      if (P <= 0 || V <= 0 || tMin <= 0 || mu <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 's⁻¹', outputSymbolTex: 'G', outputLabelFa: 'گرادیان سرعت کمپ', outputLabelEn: 'Velocity Gradient G', errorFa: 'همه ورودی‌های اختلاط باید مثبت باشند.', errorEn: 'All mixing parameters must be positive.' };
      }
      const G = Math.sqrt(P / (mu * V));
      const Gtau = G * tMin * 60;
      const regimeFa = G > 500 ? 'ناحیه اختلاط سریع انعقاد (Rapid Mix)' : G >= 15 && G <= 80 ? 'ناحیه استاندارد لخته‌سازی (Flocculation)' : 'شدت اختلاط خارج از بازه متعارف انعقاد/لخته‌سازی';
      const regimeEn = G > 500 ? 'Rapid-mix coagulation regime' : G >= 15 && G <= 80 ? 'Standard flocculation regime' : 'Outside typical rapid-mix/flocculation range';
      return {
        valid: true,
        value: G,
        formattedValue: fmtNum(G),
        unit: 's⁻¹',
        outputSymbolTex: 'G',
        outputLabelFa: 'گرادیان سرعت (G)',
        outputLabelEn: 'Velocity Gradient G',
        interpretationFa: `عدد کمپ $G\\tau = ${Math.round(Gtau).toLocaleString('en-US')}$ — ${regimeFa}.`,
        interpretationEn: `Camp number $G\\tau = ${Math.round(Gtau).toLocaleString('en-US')}$ — ${regimeEn}.`,
      };
    },
  },
  eq_streeter_phelps_do_sag: {
    id: 'eq_streeter_phelps_do_sag',
    mode: 'canonical',
    titleFa: 'محاسبه کمبود بحرانی اکسیژن رودخانه (استریتر–فلپس)',
    titleEn: 'Streeter–Phelps Critical DO Deficit Quick Calculator',
    equationTex: 'D(t) = \\frac{k_d L_0}{k_r - k_d}(e^{-k_d t} - e^{-k_r t}) + D_0 e^{-k_r t}',
    inputs: [
      { key: 'L0', symbolTex: 'L_0', labelFa: 'BOD نهایی مخلوط اولیه', labelEn: 'Initial Ultimate BOD L_0', unit: 'mg/L', defaultValue: 25, min: 1, step: 2, positiveOnly: true },
      { key: 'D0', symbolTex: 'D_0', labelFa: 'کمبود اکسیژن اولیه', labelEn: 'Initial DO Deficit D_0', unit: 'mg/L', defaultValue: 1.5, min: 0, max: 10, step: 0.5 },
      { key: 'kd', symbolTex: 'k_d', labelFa: 'ثابت مصرف اکسیژن', labelEn: 'Deoxygenation Rate k_d', unit: 'day⁻¹', defaultValue: 0.25, min: 0.05, max: 2, step: 0.05, positiveOnly: true },
      { key: 'kr', symbolTex: 'k_r', labelFa: 'ثابت هوادهی مجدد', labelEn: 'Reaeration Rate k_r', unit: 'day⁻¹', defaultValue: 0.55, min: 0.05, max: 5, step: 0.05, positiveOnly: true },
    ],
    evaluate: ({ L0, D0, kd, kr }) => {
      if (L0 <= 0 || D0 < 0 || kd <= 0 || kr <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'mg/L', outputSymbolTex: 'D_c', outputLabelFa: 'بیشینه کمبود اکسیژن', outputLabelEn: 'Critical DO Deficit D_c', errorFa: 'ضرایب سینتیکی و L_0 باید مثبت باشند.', errorEn: 'Kinetic rates and L_0 must be positive.' };
      }
      let tc: number;
      let Dc: number;
      if (Math.abs(kr - kd) < 1e-6) {
        tc = Math.max(0, (1 / kd) - D0 / (kd * L0));
        Dc = (kd * L0 * tc + D0) * Math.exp(-kd * tc);
      } else {
        const inner = (kr / kd) * (1 - (D0 * (kr - kd)) / (kd * L0));
        tc = inner > 1 ? Math.log(inner) / (kr - kd) : 0;
        Dc = ((kd * L0) / (kr - kd)) * (Math.exp(-kd * tc) - Math.exp(-kr * tc)) + D0 * Math.exp(-kr * tc);
      }
      const DOmin = Math.max(0, 9.0 - Dc);
      return {
        valid: true,
        value: Dc,
        formattedValue: fmtNum(Dc),
        unit: 'mg/L',
        outputSymbolTex: 'D_c',
        outputLabelFa: 'بیشینه کمبود اکسیژن (D_c)',
        outputLabelEn: 'Critical DO Deficit D_c',
        interpretationFa: `زمان بحرانی $t_c = ${tc.toFixed(2)}\\,\\text{day}$ و با فرض $DO_{\\text{sat}} = 9\\,\\text{mg/L}$ کمینه اکسیژن $DO_{\\min} \\approx ${DOmin.toFixed(2)}\\,\\text{mg/L}$ (${DOmin >= 4 ? 'ایمن برای آبزیان ≥4 mg/L' : 'هشدار هیپوکسی (<4 mg/L)!'}).`,
        interpretationEn: `Critical time $t_c = ${tc.toFixed(2)}\\,\\text{day}$; assuming $DO_{\\text{sat}}=9\\,\\text{mg/L}$, $DO_{\\min} \\approx ${DOmin.toFixed(2)}\\,\\text{mg/L}$.`,
      };
    },
  },
  eq_wetland_kadlec_peclet: {
    id: 'eq_wetland_kadlec_peclet',
    mode: 'canonical',
    titleFa: 'محاسبه مساحت تالاب مصنوعی تصفیه فاضلاب (مدل k–C*)',
    titleEn: 'Constructed Wetland Area Quick Calculator (First-Order Model)',
    equationTex: 'A_w = \\frac{Q}{k_A} \\ln\\left(\\frac{C_{\\text{in}}}{C_{\\text{out}}}\\right)',
    inputs: [
      { key: 'Q', symbolTex: 'Q', labelFa: 'دبی فاضلاب ورودی', labelEn: 'Inflow Q', unit: 'm³/day', defaultValue: 200, min: 1, step: 20, positiveOnly: true },
      { key: 'kA', symbolTex: 'k_A', labelFa: 'ثابت نرخ سطحی حذف', labelEn: 'Areal Rate Constant k_A', unit: 'm/day', defaultValue: 0.12, min: 0.01, step: 0.02, positiveOnly: true },
      { key: 'Cin', symbolTex: 'C_{\\text{in}}', labelFa: 'غلظت آلاینده ورودی', labelEn: 'Influent C_{in}', unit: 'mg/L', defaultValue: 160, min: 5, step: 10, positiveOnly: true },
      { key: 'Cout', symbolTex: 'C_{\\text{out}}', labelFa: 'غلظت مجاز خروجی', labelEn: 'Target Effluent C_{out}', unit: 'mg/L', defaultValue: 25, min: 1, step: 5, positiveOnly: true },
    ],
    evaluate: ({ Q, kA, Cin, Cout }) => {
      if (Q <= 0 || kA <= 0 || Cin <= Cout || Cout <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm²', outputSymbolTex: 'A_w', outputLabelFa: 'مساحت تالاب مصنوعی', outputLabelEn: 'Wetland Area A_w', errorFa: 'ورودی‌ها باید مثبت و C_{in} > C_{out} باشد.', errorEn: 'Inputs must be positive with C_{in} > C_{out}.' };
      }
      const Aw = (Q / kA) * Math.log(Cin / Cout);
      const eff = ((Cin - Cout) / Cin) * 100;
      return {
        valid: true,
        value: Aw,
        formattedValue: fmtNum(Aw),
        unit: 'm²',
        outputSymbolTex: 'A_w',
        outputLabelFa: 'مساحت سطحی تالاب (A_w)',
        outputLabelEn: 'Constructed Wetland Area A_w',
        interpretationFa: `معادل ${(Aw / 10000).toFixed(2)} هکتار با راندمان حذف ${eff.toFixed(1)}% و بارگذاری هیدرولیکی ${(Q / Aw * 100).toFixed(1)} cm/day.`,
        interpretationEn: `Equivalent to ${(Aw / 10000).toFixed(2)} ha achieving ${eff.toFixed(1)}% removal.`,
      };
    },
  },
  eq_courant_cfl: {
    id: 'eq_courant_cfl',
    mode: 'canonical',
    titleFa: 'کنترل شرط پایداری عددی کورانت (CFL) در HEC-RAS / SWMM',
    titleEn: 'Courant–Friedrichs–Lewy (CFL) Stability Quick Calculator',
    equationTex: 'C_r = \\frac{(|V| + \\sqrt{g y})\\,\\Delta t}{\\Delta x} \\le 1',
    inputs: [
      { key: 'V', symbolTex: 'V', labelFa: 'سرعت متوسط جریان', labelEn: 'Flow Velocity V', unit: 'm/s', defaultValue: 2.2, min: 0, step: 0.2 },
      { key: 'y', symbolTex: 'y', labelFa: 'عمق جریان', labelEn: 'Flow Depth y', unit: 'm', defaultValue: 2.5, min: 0.05, step: 0.25, positiveOnly: true },
      { key: 'dt', symbolTex: '\\Delta t', labelFa: 'گام زمانی مدل', labelEn: 'Time Step Δt', unit: 's', defaultValue: 10, min: 0.5, step: 1, positiveOnly: true },
      { key: 'dx', symbolTex: '\\Delta x', labelFa: 'فاصله مکانی سلول/مقطع', labelEn: 'Grid Spacing Δx', unit: 'm', defaultValue: 80, min: 1, step: 5, positiveOnly: true },
    ],
    evaluate: ({ V, y, dt, dx }) => {
      if (y <= 0 || dt <= 0 || dx <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: '—', outputSymbolTex: 'C_r', outputLabelFa: 'عدد کورانت (CFL)', outputLabelEn: 'Courant Number C_r', errorFa: 'عمق و گام‌های زمانی/مکانی باید مثبت باشند.', errorEn: 'Depth y, Δt, and Δx must be positive.' };
      }
      const cWave = Math.sqrt(9.81 * y);
      const Cr = ((Math.abs(V) + cWave) * dt) / dx;
      const dtMax = dx / (Math.abs(V) + cWave);
      return {
        valid: true,
        value: Cr,
        formattedValue: fmtNum(Cr),
        unit: 'بی‌بعد',
        outputSymbolTex: 'C_r',
        outputLabelFa: 'عدد کورانت (C_r)',
        outputLabelEn: 'Courant Number C_r',
        interpretationFa: Cr <= 1 ? `پایدار عددی ($C_r \\le 1$) — سرعت موج گرانشی $\\sqrt{gy} = ${cWave.toFixed(2)}\\,\\text{m/s}$ و بیشینه گام مجاز $\\Delta t_{\\max} = ${dtMax.toFixed(1)}\\,\\text{s}$.` : `ناپایدار در روش صریح ($C_r > 1$)! گام زمانی را به کمتر از ${dtMax.toFixed(1)} ثانیه کاهش دهید.`,
        interpretationEn: Cr <= 1 ? `Numerically stable ($C_r \\le 1$); max stable $\\Delta t = ${dtMax.toFixed(1)}\\,\\text{s}$.` : `Exceeds CFL limit ($C_r > 1$); reduce $\\Delta t$ below ${dtMax.toFixed(1)} s.`,
      };
    },
  },
  eq_fluid_viscosity_capillarity: {
    id: 'eq_fluid_viscosity_capillarity',
    mode: 'canonical',
    titleFa: 'محاسبه صعود موئینگی آب در لوله پیزومتر (h_c)',
    titleEn: 'Capillary Rise Quick Calculator (h_c = 4σ cosθ / γD)',
    equationTex: 'h_c = \\frac{4\\,\\sigma\\,\\cos\\theta}{\\gamma\\,D}',
    inputs: [
      { key: 'Dmm', symbolTex: 'D', labelFa: 'قطر داخلی لوله پیزومتر', labelEn: 'Tube Diameter D', unit: 'mm', defaultValue: 4, min: 0.2, max: 50, step: 0.5, positiveOnly: true },
      { key: 'sigma', symbolTex: '\\sigma', labelFa: 'کشش سطحی آب (20°C = 0.0728)', labelEn: 'Surface Tension σ', unit: 'N/m', defaultValue: 0.0728, min: 0.01, max: 0.5, step: 0.005, positiveOnly: true },
      { key: 'thetaDeg', symbolTex: '\\theta', labelFa: 'زاویه تماس (آب–شیشه تمیز ≈ 0°)', labelEn: 'Contact Angle θ', unit: '°', defaultValue: 0, min: 0, max: 180, step: 5 },
      { key: 'gamma', symbolTex: '\\gamma', labelFa: 'وزن مخصوص سیال', labelEn: 'Specific Weight γ', unit: 'kN/m³', defaultValue: 9.789, min: 5, max: 140, step: 0.1, positiveOnly: true },
    ],
    evaluate: ({ Dmm, sigma, thetaDeg, gamma }) => {
      if (Dmm <= 0 || sigma <= 0 || gamma <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'mm', outputSymbolTex: 'h_c', outputLabelFa: 'صعود موئینگی', outputLabelEn: 'Capillary Rise h_c', errorFa: 'قطر، کشش سطحی و وزن مخصوص باید مثبت باشند.', errorEn: 'D, σ, and γ must be positive.' };
      }
      const hcM = (4 * sigma * Math.cos((thetaDeg * Math.PI) / 180)) / (gamma * 1000 * (Dmm / 1000));
      const hcMm = hcM * 1000;
      return {
        valid: true,
        value: hcMm,
        formattedValue: fmtNum(hcMm),
        unit: 'mm',
        outputSymbolTex: 'h_c',
        outputLabelFa: 'ارتفاع صعود موئینگی (h_c)',
        outputLabelEn: 'Capillary Rise h_c',
        interpretationFa: Math.abs(hcMm) > 2.5 ? `خطای موئینگی قابل‌توجه (${hcMm.toFixed(2)} mm)! برای حذف خطای قرائت پیزومتر، قطر لوله را به $D \\ge 12\\,\\text{mm}$ افزایش دهید.` : `خطای موئینگی ناچیز (${hcMm.toFixed(2)} mm) — مناسب برای قرائت دقیق پیزومتر.`,
        interpretationEn: Math.abs(hcMm) > 2.5 ? `Significant capillary bias (${hcMm.toFixed(2)} mm); use piezometer $D \\ge 12\\,\\text{mm}$.` : `Negligible capillary error (${hcMm.toFixed(2)} mm) for accurate piezometer readings.`,
      };
    },
  },
  eq_hydrostatic_gate_force: {
    id: 'eq_hydrostatic_gate_force',
    mode: 'canonical',
    titleFa: 'محاسبه نیروی هیدرواستاتیک و مرکز فشار دریچه مستطیلی مستغرق',
    titleEn: 'Submerged Rectangular Gate Force (F_R) & Center of Pressure (y_p)',
    equationTex: 'F_R = \\gamma\\,\\bar{h}\\,A, \\quad y_p = \\bar{y} + \\frac{I_{xc}}{\\bar{y}\\,A}',
    inputs: [
      { key: 'b', symbolTex: 'b', labelFa: 'عرض دریچه', labelEn: 'Gate Width b', unit: 'm', defaultValue: 2.5, min: 0.2, step: 0.25, positiveOnly: true },
      { key: 'L', symbolTex: 'L', labelFa: 'طول مایل دریچه', labelEn: 'Gate Length L', unit: 'm', defaultValue: 3.0, min: 0.2, step: 0.25, positiveOnly: true },
      { key: 'hTop', symbolTex: 'h_1', labelFa: 'عمق لبه بالایی تا سطح آب', labelEn: 'Top Edge Depth h_1', unit: 'm', defaultValue: 1.5, min: 0, step: 0.25 },
      { key: 'thetaDeg', symbolTex: '\\theta', labelFa: 'زاویه شیب دریچه نسبت به افق', labelEn: 'Gate Inclination θ', unit: '°', defaultValue: 60, min: 10, max: 90, step: 5 },
    ],
    evaluate: ({ b, L, hTop, thetaDeg }) => {
      if (b <= 0 || L <= 0 || hTop < 0 || thetaDeg <= 0 || thetaDeg > 90) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN', outputSymbolTex: 'F_R', outputLabelFa: 'نیروی کل دریچه', outputLabelEn: 'Resultant Gate Force F_R', errorFa: 'ابعاد باید مثبت و زاویه بین 10° تا 90° باشد.', errorEn: 'Dimensions must be positive and 10° ≤ θ ≤ 90°.' };
      }
      const sinT = Math.sin((thetaDeg * Math.PI) / 180);
      const hBar = hTop + 0.5 * L * sinT;
      const yBar = hBar / sinT;
      const A = b * L;
      const Ixc = (b * L ** 3) / 12;
      const FR = 9.81 * hBar * A;
      const yp = yBar + Ixc / (yBar * A);
      const ecc = yp - yBar;
      return {
        valid: true,
        value: FR,
        formattedValue: fmtNum(FR),
        unit: 'kN',
        outputSymbolTex: 'F_R',
        outputLabelFa: 'نیروی برآیند هیدرواستاتیک (F_R)',
        outputLabelEn: 'Hydrostatic Resultant Force F_R',
        interpretationFa: `عمق مرکز سطح $\\bar{h} = ${hBar.toFixed(2)}\\,\\text{m}$، فاصله مایل مرکز فشار $y_p = ${yp.toFixed(3)}\\,\\text{m}$ (خروج از مرکز $e = ${(ecc * 100).toFixed(1)}\\,\\text{cm}$ زیر مرکز سطح).`,
        interpretationEn: `Centroid depth $\\bar{h} = ${hBar.toFixed(2)}\\,\\text{m}$, center of pressure $y_p = ${yp.toFixed(3)}\\,\\text{m}$ (${(ecc * 100).toFixed(1)} cm below centroid).`,
      };
    },
  },
  eq_fluid_metacentric_gm: {
    id: 'eq_fluid_metacentric_gm',
    mode: 'canonical',
    titleFa: 'کنترل پایداری دورانی کیسون شناور (ارتفاع متاسنتریک GM)',
    titleEn: 'Floating Rectangular Caisson Metacentric Stability (GM) Calculator',
    equationTex: 'BM = \\frac{B^2}{12\\,d}, \\quad GM = BM - (KG - KB)',
    inputs: [
      { key: 'B', symbolTex: 'B', labelFa: 'عرض کیسون (بُعد غلتش)', labelEn: 'Caisson Width B', unit: 'm', defaultValue: 8.0, min: 1, step: 0.5, positiveOnly: true },
      { key: 'd', symbolTex: 'd', labelFa: 'آبخور مستغرق کیسون', labelEn: 'Submerged Draft d', unit: 'm', defaultValue: 3.2, min: 0.3, step: 0.2, positiveOnly: true },
      { key: 'KG', symbolTex: 'KG', labelFa: 'ارتفاع مرکز ثقل از کف', labelEn: 'Center of Gravity KG', unit: 'm', defaultValue: 2.8, min: 0.2, step: 0.2, positiveOnly: true },
    ],
    evaluate: ({ B, d, KG }) => {
      if (B <= 0 || d <= 0 || KG <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'm', outputSymbolTex: 'GM', outputLabelFa: 'ارتفاع متاسنتریک', outputLabelEn: 'Metacentric Height GM', errorFa: 'ابعاد و ارتفاع مرکز ثقل باید مثبت باشند.', errorEn: 'B, d, and KG must be positive.' };
      }
      const KB = d / 2;
      const BM = (B * B) / (12 * d);
      const BG = KG - KB;
      const GM = BM - BG;
      return {
        valid: true,
        value: GM,
        formattedValue: fmtNum(GM),
        unit: 'm',
        outputSymbolTex: 'GM',
        outputLabelFa: 'ارتفاع متاسنتریک (GM)',
        outputLabelEn: 'Metacentric Height GM',
        interpretationFa: GM > 0 ? `پایدار ($GM > 0$) — $KB = ${KB.toFixed(2)}\\,\\text{m}$، $BM = ${BM.toFixed(3)}\\,\\text{m}$ و $BG = ${BG.toFixed(2)}\\,\\text{m}$.` : `ناپایدار و در آستانه واژگونی ($GM \\le 0$)! عرض کیسون را افزایش دهید یا با بالاست‌ریزی $KG$ را پایین بیاورید.`,
        interpretationEn: GM > 0 ? `Stable ($GM > 0$): $KB = ${KB.toFixed(2)}\\,\\text{m}$, $BM = ${BM.toFixed(3)}\\,\\text{m}$, $BG = ${BG.toFixed(2)}\\,\\text{m}$.` : `Unstable ($GM \\le 0$): capsizing risk! Widen beam B or lower KG with ballast.`,
      };
    },
  },
  eq_fluid_venturi_meter: {
    id: 'eq_fluid_venturi_meter',
    mode: 'canonical',
    titleFa: 'محاسبه دبی واقعی و سرعت گلوگاه دبی‌سنج ونتوری (Venturi)',
    titleEn: 'Venturi Meter Discharge (Q) & Throat Velocity Calculator',
    equationTex: 'Q = C_d\\,A_2\\sqrt{\\frac{2\\,\\Delta p}{\\rho\\,(1 - \\beta^4)}}',
    inputs: [
      { key: 'D1mm', symbolTex: 'D_1', labelFa: 'قطر لوله اصلی', labelEn: 'Pipe Diameter D_1', unit: 'mm', defaultValue: 200, min: 25, step: 10, positiveOnly: true },
      { key: 'D2mm', symbolTex: 'D_2', labelFa: 'قطر گلوگاه ونتوری', labelEn: 'Throat Diameter D_2', unit: 'mm', defaultValue: 100, min: 15, step: 5, positiveOnly: true },
      { key: 'dpKpa', symbolTex: '\\Delta p', labelFa: 'افت فشار بین ورودی و گلوگاه', labelEn: 'Pressure Drop Δp', unit: 'kPa', defaultValue: 45, min: 0.5, step: 5, positiveOnly: true },
      { key: 'Cd', symbolTex: 'C_d', labelFa: 'ضریب دبی ونتوری (معمولاً 0.98)', labelEn: 'Discharge Coeff. C_d', unit: '—', defaultValue: 0.98, min: 0.5, max: 1.0, step: 0.01, positiveOnly: true },
    ],
    evaluate: ({ D1mm, D2mm, dpKpa, Cd }) => {
      if (D1mm <= D2mm || D2mm <= 0 || dpKpa <= 0 || Cd <= 0 || Cd > 1) {
        return { valid: false, value: null, formattedValue: '—', unit: 'L/s', outputSymbolTex: 'Q', outputLabelFa: 'دبی واقعی ونتوری', outputLabelEn: 'Venturi Discharge Q', errorFa: 'باید D_1 > D_2 > 0، افت فشار مثبت و 0 < C_d ≤ 1 باشد.', errorEn: 'Require D_1 > D_2 > 0, Δp > 0, and 0 < C_d ≤ 1.' };
      }
      const beta = D2mm / D1mm;
      const A2 = (Math.PI * (D2mm / 1000) ** 2) / 4;
      const rho = 998.2;
      const Q = Cd * A2 * Math.sqrt((2 * dpKpa * 1000) / (rho * (1 - beta ** 4)));
      const V2 = Q / A2;
      return {
        valid: true,
        value: Q * 1000,
        formattedValue: fmtNum(Q * 1000),
        unit: 'L/s',
        outputSymbolTex: 'Q',
        outputLabelFa: 'دبی عبوری (Q)',
        outputLabelEn: 'Venturi Flow Rate Q',
        interpretationFa: `معادل $Q = ${Q.toFixed(4)}\\,\\text{m}^3/\\text{s}$ با نسبت قطر $\\beta = ${beta.toFixed(2)}$ و سرعت گلوگاه $V_2 = ${V2.toFixed(2)}\\,\\text{m/s}$.`,
        interpretationEn: `Equals $Q = ${Q.toFixed(4)}\\,\\text{m}^3/\\text{s}$ with $\\beta = ${beta.toFixed(2)}$ and throat speed $V_2 = ${V2.toFixed(2)}\\,\\text{m/s}$.`,
      };
    },
  },
  eq_fluid_cv_momentum: {
    id: 'eq_fluid_cv_momentum',
    mode: 'canonical',
    titleFa: 'محاسبه نیروی بلوک مهار زانویی افقی لوله (مومنتوم حجم کنترل)',
    titleEn: 'Horizontal Pipe-Bend Thrust Block Force Calculator',
    equationTex: 'F_{\\text{block}} = 2\\,(p_g A + \\beta\\,\\rho\\,Q\\,V)\\,\\sin(\\theta / 2)',
    inputs: [
      { key: 'Dmm', symbolTex: 'D', labelFa: 'قطر داخلی لوله', labelEn: 'Pipe Diameter D', unit: 'mm', defaultValue: 500, min: 50, step: 50, positiveOnly: true },
      { key: 'Q', symbolTex: 'Q', labelFa: 'دبی عبوری', labelEn: 'Discharge Q', unit: 'm³/s', defaultValue: 0.45, min: 0.01, step: 0.05, positiveOnly: true },
      { key: 'pKpa', symbolTex: 'p_g', labelFa: 'فشار نسبی خط لوله', labelEn: 'Gauge Pressure p_g', unit: 'kPa', defaultValue: 400, min: 0, step: 25 },
      { key: 'thetaDeg', symbolTex: '\\theta', labelFa: 'زاویه انحراف زانویی', labelEn: 'Bend Deflection Angle θ', unit: '°', defaultValue: 90, min: 10, max: 180, step: 15 },
    ],
    evaluate: ({ Dmm, Q, pKpa, thetaDeg }) => {
      if (Dmm <= 0 || Q <= 0 || pKpa < 0 || thetaDeg <= 0 || thetaDeg > 180) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN', outputSymbolTex: 'F_{\\text{block}}', outputLabelFa: 'نیروی بلوک مهار', outputLabelEn: 'Thrust Block Force F_block', errorFa: 'قطر و دبی باید مثبت و زاویه بین 10° تا 180° باشد.', errorEn: 'D and Q must be positive with 10° ≤ θ ≤ 180°.' };
      }
      const A = (Math.PI * (Dmm / 1000) ** 2) / 4;
      const V = Q / A;
      const Fp = pKpa * A; // kN
      const Fm = (1.02 * 998.2 * Q * V) / 1000; // kN
      const Fblock = 2 * (Fp + Fm) * Math.sin(((thetaDeg / 2) * Math.PI) / 180);
      const pShare = ((Fp / (Fp + Fm)) * 100).toFixed(1);
      return {
        valid: true,
        value: Fblock,
        formattedValue: fmtNum(Fblock),
        unit: 'kN',
        outputSymbolTex: 'F_{\\text{block}}',
        outputLabelFa: 'برآیند نیروی وارد بر بلوک مهار (F_block)',
        outputLabelEn: 'Resultant Thrust Block Force F_block',
        interpretationFa: `سهم فشار استاتیکی (${pShare}%) بسیار غالب‌تر از سهم مومنتوم دینامیکی (${Fm.toFixed(2)} kN) است — سرعت خط $V = ${V.toFixed(2)}\\,\\text{m/s}$.`,
        interpretationEn: `Static pressure accounts for ${pShare}% of thrust vs. ${Fm.toFixed(2)} kN momentum flux at $V = ${V.toFixed(2)}\\,\\text{m/s}$.`,
      };
    },
  },
  eq_fluid_navier_blasius: {
    id: 'eq_fluid_navier_blasius',
    mode: 'canonical',
    titleFa: 'محاسبه ضخامت لایه مرزی بلازیوس / آشفته (δ(x)) و عدد رینولدز موضعی',
    titleEn: 'Blasius Laminar / Turbulent Boundary Layer Thickness δ(x) Calculator',
    equationTex: '\\frac{\\delta(x)}{x} = \\frac{5.0}{\\sqrt{Re_x}} \\; (Re_x < 5\\times 10^5)',
    inputs: [
      { key: 'U', symbolTex: 'U_\\infty', labelFa: 'سرعت جریان آزاد آب', labelEn: 'Free-Stream Velocity U_∞', unit: 'm/s', defaultValue: 0.5, min: 0.05, step: 0.1, positiveOnly: true },
      { key: 'x', symbolTex: 'x', labelFa: 'فاصله از لبه حمله صفحه', labelEn: 'Distance from Leading Edge x', unit: 'm', defaultValue: 0.6, min: 0.05, step: 0.1, positiveOnly: true },
      { key: 'nuE6', symbolTex: '\\nu', labelFa: 'ویسکوزیته سینماتیکی (×10⁻⁶)', labelEn: 'Kinematic Viscosity (×10⁻⁶)', unit: 'mm²/s', defaultValue: 1.004, min: 0.25, max: 3, step: 0.1, positiveOnly: true },
    ],
    evaluate: ({ U, x, nuE6 }) => {
      if (U <= 0 || x <= 0 || nuE6 <= 0) {
        return { valid: false, value: null, formattedValue: '—', unit: 'mm', outputSymbolTex: '\\delta', outputLabelFa: 'ضخامت لایه مرزی', outputLabelEn: 'Boundary Layer Thickness δ', errorFa: 'تمام ورودی‌ها باید مثبت باشند.', errorEn: 'All inputs must be positive.' };
      }
      const nu = nuE6 * 1e-6;
      const Rex = (U * x) / nu;
      const isLam = Rex < 5e5;
      const deltaMm = (isLam ? (5.0 * x) / Math.sqrt(Rex) : (0.37 * x) / Math.pow(Rex, 0.2)) * 1000;
      return {
        valid: true,
        value: deltaMm,
        formattedValue: fmtNum(deltaMm),
        unit: 'mm',
        outputSymbolTex: '\\delta',
        outputLabelFa: 'ضخامت لایه مرزی (δ)',
        outputLabelEn: 'Boundary Layer Thickness δ',
        interpretationFa: `عدد رینولدز موضعی $Re_x = ${Math.round(Rex).toLocaleString('en-US')}$ — رژیم ${isLam ? 'آرام بلازیوس ($Re_x < 5\\times 10^5$)' : 'آشفته ($\\delta \\approx 0.37 x / Re_x^{1/5}$)'}.`,
        interpretationEn: `Local $Re_x = ${Math.round(Rex).toLocaleString('en-US')}$ — ${isLam ? 'Laminar Blasius regime' : 'Turbulent 1/7th-power boundary layer'}.`,
      };
    },
  },
  eq_fluid_drag_similitude: {
    id: 'eq_fluid_drag_similitude',
    mode: 'canonical',
    titleFa: 'محاسبه نیروی درگ پایه پل (F_D) و مقیاس دبی مدل فرود (Q_m)',
    titleEn: 'Bridge Pier Drag Force (F_D) & Froude 1:L_r Model Discharge Calculator',
    equationTex: 'F_D = \\frac{1}{2}\\,C_D\\,\\rho\\,V^2\\,A, \\quad Q_m = \\frac{Q_p}{L_r^{5/2}}',
    inputs: [
      { key: 'CD', symbolTex: 'C_D', labelFa: 'ضریب درگ (دایره 1.2 / مربع 2.05)', labelEn: 'Drag Coefficient C_D', unit: '—', defaultValue: 1.2, min: 0.1, max: 2.5, step: 0.1, positiveOnly: true },
      { key: 'V', symbolTex: 'V', labelFa: 'سرعت سیلاب برخوردی', labelEn: 'Approach Flow Velocity V', unit: 'm/s', defaultValue: 3.5, min: 0.2, step: 0.25, positiveOnly: true },
      { key: 'A', symbolTex: 'A', labelFa: 'سطح تصویرشده مستغرق پایه (D×y)', labelEn: 'Submerged Frontal Area A', unit: 'm²', defaultValue: 7.2, min: 0.1, step: 0.5, positiveOnly: true },
      { key: 'Lr', auxiliary: true, symbolTex: 'L_r', labelFa: 'مقیاس مدل آزمایشگاهی فرود (1:L_r)', labelEn: 'Froude Model Scale L_r', unit: '—', defaultValue: 25, min: 1, step: 5, positiveOnly: true },
    ],
    evaluate: ({ CD, V, A, Lr }) => {
      if (CD <= 0 || V <= 0 || A <= 0 || Lr < 1) {
        return { valid: false, value: null, formattedValue: '—', unit: 'kN', outputSymbolTex: 'F_D', outputLabelFa: 'نیروی درگ پایه پل', outputLabelEn: 'Pier Drag Force F_D', errorFa: 'ورودی‌ها باید مثبت و مقیاس L_r ≥ 1 باشد.', errorEn: 'Inputs must be positive with L_r ≥ 1.' };
      }
      const FDkN = (0.5 * CD * 998.2 * V * V * A) / 1000;
      const Fratio = Lr ** 3;
      const Qratio = Math.pow(Lr, 2.5);
      return {
        valid: true,
        value: FDkN,
        formattedValue: fmtNum(FDkN),
        unit: 'kN',
        outputSymbolTex: 'F_D',
        outputLabelFa: 'نیروی هیدرودینامیکی درگ (F_D)',
        outputLabelEn: 'Hydrodynamic Drag Force F_D',
        interpretationFa: `در مدل فیزیکی فرود 1:${Lr}، نسبت مقیاس دبی $Q_r = ${Math.round(Qratio).toLocaleString('en-US')}$ و نیروی متناظر مدل برابر ${(FDkN * 1000 / Fratio).toFixed(2)} N است.`,
        interpretationEn: `In a 1:${Lr} Froude model, discharge ratio $Q_r = ${Math.round(Qratio).toLocaleString('en-US')}$ and scaled model force is ${(FDkN * 1000 / Fratio).toFixed(2)} N.`,
      };
    },
  },
};

// -----------------------------------------------------------------------------
// Tier 2: Safe Pure-TypeScript Algebraic Evaluator for Generic `LHS = RHS`
// Distinguish equations which share symbols but have different coefficients, signs,
// operations or outputs. Normalize typography only. In particular P/A + Pec/I
// must never silently select the P/A calculator.
function signature(tex: string): string {
  return tex
    .replace(/\\(?:cdot|times)(?![a-zA-Z])|[×·]/g, '*')
    .replace(/\\(?:quad|qquad|left|right|displaystyle)(?![a-zA-Z])|\\[,!;: ]|\s+/g, '')
    .replace(/\\[dt]frac/g, '\\frac')
    .replace(/\\(?:text|mathrm)\{([a-zA-Z]+)\}/g, '$1')
    .replace(/([_^])\{([a-zA-Z0-9])\}/g, '$1$2');
}

const exactCalculators = new Map<string, QuickCalcDefinition>();
const aliases: Record<string, string[]> = {
  eq_hazen_williams_headloss: ['h_{\\text{HW}}=\\frac{10.67LQ^{1.852}}{C^{1.852}D^{4.87}}'],
  eq_rayleigh_frequency: ['\\omega_R=\\sqrt{\\tilde k/\\tilde m}', '\\omega_R=\\sqrt{\\frac{\\tilde{k}}{\\tilde{m}}}'],
  eq_rayleigh_period: ['T_R=\\frac{2\\pi}{\\omega_R}'],
  eq_geotech_ocr: ["OCR=\\frac{\\sigma'_p}{\\sigma'_v}"],
  eq_aisc_fe: ['F_e=\\frac{\\pi^2 E}{(KL/r)^2}'],
  eq_hydraulics_bod5: ['BOD_5=L_0(1-e^{-k_d t})'],
  eq_geotech_li: ['LI=\\frac{w-PL}{PI}'],
  eq_aci_lambda_s: ['\\lambda_s=\\sqrt{\\frac{2}{1+0.004d}}'],
  eq_aisc_b1: ['B_1=\\frac{C_m}{1-\\alpha P_r/P_{e1}}'],
  eq_courant_cfl: ['C_r=\\frac{(V+\\sqrt{g y})\\Delta t}{\\Delta x}\\le 1'],
  eq_axial_elongation: ['\\delta=PL/EA', '\\delta=PL/AE', '\\delta=PL/(EA)', '\\delta=PL/(AE)'],
  eq_transverse_shear: ['\\tau=VQ/It', '\\tau=VQ/(It)'],
  eq_axial_stress: ['\\sigma=P/A'],
  eq_flexure_stress: ['\\sigma=My/I'],
  eq_natural_frequency: ['\\omega_n=\\sqrt{k/m}'],
  eq_natural_period: ['T_n=2\\pi\\sqrt{m/k}'],
  eq_fluid_drag_similitude: ['F_D=\\frac{1}{2}C_D\\rho V^2 A'],
  eq_hydrostatic_gamma_h: ['p=\\gamma h=\\rho g h'],
};

function checked(calc: QuickCalcDefinition): QuickCalcDefinition {
  return {
    ...calc,
    evaluate(values) {
      const fail = (fa: string, en: string): QuickCalcOutput => ({
        valid: false,
        value: null,
        formattedValue: '—',
        unit: '',
        outputSymbolTex: calc.equationTex.split('=')[0],
        outputLabelFa: 'نتیجه',
        outputLabelEn: 'Result',
        errorFa: fa,
        errorEn: en,
      });
      for (const f of calc.inputs) {
        const v = values[f.key];
        if (!Number.isFinite(v))
          return fail('همهٔ ورودی‌ها باید عدد معتبر باشند.', 'Enter a finite number in each field.');
        if (
          (f.min !== undefined && v < f.min) ||
          (f.max !== undefined && v > f.max) ||
          (f.positiveOnly && v <= 0)
        ) {
          return fail('مقدار ' + f.labelFa + ' خارج از محدوده است.', 'Out of range: ' + f.labelEn);
        }
      }
      const result = calc.evaluate(values);
      return result.valid && !Number.isFinite(result.value)
        ? fail('پاسخ عددی معتبر نیست.', 'No finite result.')
        : result;
    },
  };
}
for (const calc of Object.values(CANONICAL_CALCULATORS)) {
  const definition = checked(calc);
  for (const tex of [calc.equationTex, ...(aliases[calc.id] ?? [])])
    exactCalculators.set(signature(tex), definition);
}

// The hydraulics course groups several equations into one worked exercise.
// Keep these explicitly identified examples separate from direct substitution.
const worked: Record<string, string> = {
  eq_fluid_metacentric_gm: 'GM = BM - BG = \\frac{I_{\\min}}{\\forall_{\\text{disp}}} - BG',
  eq_fluid_cv_momentum:
    '\\sum \\mathbf{F} = \\dot{m}\\,(\\beta_2\\,\\mathbf{V}_2 - \\beta_1\\,\\mathbf{V}_1) = \\rho\\,Q\\,(\\beta_2\\,\\mathbf{V}_2 - \\beta_1\\,\\mathbf{V}_1)',
  eq_fluid_navier_blasius: '\\frac{\\delta(x)}{x} = \\frac{5.0}{\\sqrt{Re_x}}',
};
for (const [id, tex] of Object.entries(worked)) {
  exactCalculators.set(signature(tex), { ...checked(CANONICAL_CALCULATORS[id]), workedExample: true });
}

function buildGenericQuickCalculator(parsed: ParsedFormulaResult): QuickCalcDefinition | null {
  if (
    parsed.tokens.some((t) => t.tokenKind === 'unit' && t.baseSymbol !== 'unit:%') ||
    parsed.features.hasIntegral ||
    parsed.features.hasSummation ||
    parsed.features.hasMatrix ||
    parsed.features.hasDerivative
  )
    return null;
  let scalar = compileScalarEquation(parsed.rawTex);
  let residual = false;
  // A scalar balance without an isolated output can be solved as left − right = 0.
  // Never interpret derivative notation, vector products or chains as a balance.
  if (
    !scalar &&
    !/\\(?:times|partial|approx)|\bd\s*(?:\^|[a-zA-Z])|\^\{?\(?[A-Za-z]|(?:[A-Za-z}]|_\d)\s*(?:\\left)?\s*\(|[×']/.test(
      parsed.rawTex
    )
  ) {
    const sides = parsed.rawTex.split('=');
    if (
      sides.length === 2 &&
      /[+\-^*/]|\\frac/.test(sides[0]) &&
      !parsed.uniqueSymbols.some((t) => t.tokenKind === 'chemical')
    ) {
      scalar = compileScalarEquation('R_{bal}=(' + sides[0] + ')-(' + sides[1] + ')');
      if (!scalar?.inputs.size) return null;
      residual = true;
    }
  }
  if (!scalar) return null;
  const { lhs } = scalar;
  const inputs: QuickCalcInputField[] = Array.from(scalar.inputs, ([key, symbolTex]) => ({
    key,
    symbolTex,
    labelFa: 'مقدار',
    labelEn: 'Value',
    unit: '',
    defaultValue: 2,
  }));

  // Equal examples cause zero denominators (e.g. b-d), and damping ratios
  // larger than one make many square roots undefined. Only seed finite examples.
  const examples = [
    (_i: number) => 2,
    (i: number) => i + 1,
    (i: number) => inputs.length - i,
    (i: number) => (i + 1) / 10,
    (i: number) => (inputs.length - i) / 10,
    (i: number) => i + 10,
    (i: number) => -i - 1,
  ];
  const sample = examples.find((make) =>
    Number.isFinite(scalar.evaluate(Object.fromEntries(inputs.map((field, i) => [field.key, make(i)]))))
  );
  if (sample)
    inputs.forEach((f, i) => {
      f.defaultValue = sample(i);
    });
  if (!sample && (!inputs.length || residual)) return null;

  return {
    id: 'generic_algebraic',
    mode: 'generic_algebraic',
    residual,
    titleFa: residual ? 'اختلاف طرف چپ و راست' : 'جایگذاری عددی',
    titleEn: residual ? 'Residual (left minus right)' : 'Substitute values',
    equationTex: parsed.rawTex,
    inputs,
    steps: scalar.steps,
    evaluate: (vals) => {
      const out = inputs.every((f) => Number.isFinite(vals[f.key])) ? scalar.evaluate(vals) : NaN;
      if (!Number.isFinite(out)) {
        return {
          valid: false,
          value: null,
          formattedValue: '—',
          unit: '',
          outputSymbolTex: lhs,
          outputLabelFa: 'خروجی معادله',
          outputLabelEn: 'Computed Output',
          errorFa: 'نتیجه نامعتبر است (مثلاً تقسیم بر صفر یا ریشه عدد منفی).',
          errorEn: 'Invalid operation (e.g., division by zero or negative square root).',
        };
      }
      return {
        valid: true,
        value: out,
        formattedValue: fmtNum(out),
        unit: '',
        outputSymbolTex: lhs,
        outputLabelFa: 'نتیجهٔ محاسبه',
        outputLabelEn: 'Result',
        interpretationFa: 'محاسبه مستقیم جبری بر اساس مقادیر واردشده با فرض همخوانی واحدهای SI.',
        interpretationEn: 'Direct algebraic evaluation assuming consistent SI input units.',
      };
    },
  };
}

/**
 * Resolves the best Quick Value Plug-in Calculator for a parsed formula:
 *  1) Curated canonical civil engineering calculator (when recognized)
 *  2) Safe pure-TS generic algebraic evaluator (for any simple scalar LHS = RHS)
 *  3) null (for pure symbolic/differential/matrix expressions where scalar plug-in isn't meaningful)
 */
export function resolveQuickCalculator(
  parsed: ParsedFormulaResult,
  detectedDomain: KnowledgeDomainId,
  _ctx: FormulaContextInput
): QuickCalcDefinition | null {
  return resolveQuickCalculators(parsed, detectedDomain, _ctx)[0] ?? null;
}

/** Preserve a curated multi-equation model when one exists. Otherwise each
 * independent clause has its own output, parameters and substitution state. */
export function resolveQuickCalculators(
  parsed: ParsedFormulaResult,
  _domain: KnowledgeDomainId,
  context: FormulaContextInput
): QuickCalcDefinition[] {
  const direct = exactCalculators.get(signature(parsed.rawTex));
  if (direct) return [direct];
  const clauses = parsed.rawTex.split(/[,;]\s*\\q(?:uad|quad)\s*|\\(?:implies|Rightarrow)(?![a-zA-Z])/);
  if (clauses.length === 1) {
    const generic = courseCalculator(parsed, context.facultyId);
    return generic ? [generic] : [];
  }
  const options: QuickCalcDefinition[] = [];
  for (const clause of clauses) {
    const definition =
      exactCalculators.get(signature(clause)) ?? courseCalculator(parseFormulaAst(clause), context.facultyId);
    if (definition) options.push({ ...definition, workedExample: true });
  }
  // Keep the original explicit calculators first on multi-part lesson cards.
  return options.sort((a, b) => Number(!!a.residual) - Number(!!b.residual));
}

// These interpretations only apply to the exact lesson formula in the given faculty.
function courseCalculator(parsed: ParsedFormulaResult, faculty?: string) {
  const calc = buildGenericQuickCalculator(parsed);
  if (!calc) return null;
  const spec = courseModels.find(
    (m) => m.faculty === faculty && m.signatures.includes(signature(parsed.rawTex))
  );
  if (
    !spec ||
    calc.inputs.length !== spec.fields.length ||
    calc.inputs.some((f, i) => f.key !== spec.fields[i][0])
  )
    return calc;
  return checked({
    ...calc,
    mode: 'canonical',
    id: spec.id,
    titleFa: spec.fa,
    titleEn: spec.en,
    inputs: calc.inputs.map((f, i) => {
      const [, labelFa, labelEn, unit, defaultValue, limit] = spec.fields[i];
      return {
        ...f,
        labelFa,
        labelEn,
        unit,
        defaultValue,
        positiveOnly: limit === 'positive',
        min: limit === 'nonnegative' ? 0 : undefined,
      };
    }),
    evaluate(values) {
      return {
        ...calc.evaluate(values),
        unit: spec.unit,
        outputLabelFa: spec.fa,
        outputLabelEn: spec.en,
        interpretationFa: undefined,
        interpretationEn: undefined,
      };
    },
  });
}

interface CourseModel {
  faculty: string;
  signatures: string[];
  id: string;
  fa: string;
  en: string;
  unit: string;
  fields: [
    key: string,
    fa: string,
    en: string,
    unit: string,
    example: number,
    limit?: 'positive' | 'nonnegative',
  ][];
}

// Keep original symbol names and order. The generic evaluator works directly in
// the listed units, so only compatible sets with no hidden multiplier belong here.
const courseModels: CourseModel[] = [
  {
    faculty: 'fac03',
    signatures: ['W=W_s+W_w'],
    id: 'soil_total_weight',
    fa: 'وزن کل نمونهٔ خاک',
    en: 'Total weight of the soil sample',
    unit: 'kN',
    fields: [
      ['W_s', 'وزن ذرات جامد خاک', 'Weight of soil solids', 'kN', 16, 'positive'],
      ['W_w', 'وزن آب حفره‌ای', 'Weight of pore water', 'kN', 4, 'nonnegative'],
    ],
  },
  {
    faculty: 'fac03',
    signatures: ['V_v=V_w+V_a'],
    id: 'soil_void_volume',
    fa: 'حجم حفره‌های خاک',
    en: 'Volume of voids',
    unit: 'cm³',
    fields: [
      ['V_w', 'حجم آب حفره‌ای', 'Volume of pore water', 'cm³', 25, 'nonnegative'],
      ['V_a', 'حجم هوای حفره‌ای', 'Volume of pore air', 'cm³', 15, 'nonnegative'],
    ],
  },
  {
    faculty: 'fac03',
    signatures: ['V=V_s+V_v'],
    id: 'soil_total_volume',
    fa: 'حجم کل نمونهٔ خاک',
    en: 'Total soil volume',
    unit: 'cm³',
    fields: [
      ['V_s', 'حجم ذرات جامد خاک', 'Volume of soil solids', 'cm³', 60, 'positive'],
      ['V_v', 'حجم حفره‌های خاک', 'Volume of voids', 'cm³', 40, 'nonnegative'],
    ],
  },
  {
    faculty: 'fac09',
    signatures: ['H=h-N'],
    id: 'survey_height',
    fa: 'ارتفاع ارتومتریک',
    en: 'Orthometric height',
    unit: 'm',
    fields: [
      ['h', 'ارتفاع بیضوی', 'Ellipsoidal height', 'm', 123],
      ['N', 'ارتفاع ژئوئید', 'Geoid undulation', 'm', -7],
    ],
  },
  {
    faculty: 'fac12',
    signatures: ['I=\\frac{bh^3}{12}'],
    id: 'rectangle_inertia',
    fa: 'ممان دوم سطح مستطیل',
    en: 'Second moment of area',
    unit: 'm⁴',
    fields: [
      ['b', 'عرض', 'Width', 'm', 3, 'positive'],
      ['h', 'ارتفاع', 'Height', 'm', 4, 'positive'],
    ],
  },
  {
    faculty: 'fac04',
    signatures: ['q=uk', 'q=u*k'],
    id: 'traffic_space_flow',
    fa: 'نرخ جریان ترافیک',
    en: 'Traffic flow rate',
    unit: 'veh/h',
    fields: [
      ['u', 'سرعت متوسط مکانی', 'Space mean speed', 'km/h', 60, 'nonnegative'],
      ['k', 'تراکم ترافیک', 'Traffic density', 'veh/km', 30, 'nonnegative'],
    ],
  },
  {
    faculty: 'fac07',
    signatures: ['k=\\frac{3EI}{h^3}', 'k=3EI/h^3'],
    id: 'cantilever_tip_stiffness',
    fa: 'سختی جانبی طره',
    en: 'Cantilever tip stiffness',
    unit: 'N/m',
    fields: [
      ['E', 'مدول کشسانی', 'Young’s modulus', 'Pa', 2e11, 'positive'],
      ['I', 'ممان دوم سطح', 'Second moment of area', 'm⁴', 0.00008, 'positive'],
      ['h', 'ارتفاع طره', 'Cantilever height', 'm', 4, 'positive'],
    ],
  },
  {
    faculty: 'fac12',
    signatures: ['s=R\\theta', 's=R*\\theta'],
    id: 'circle_arc',
    fa: 'طول کمان دایره',
    en: 'Circular arc length',
    unit: 'm',
    fields: [
      ['R', 'شعاع', 'Radius', 'm', 6, 'positive'],
      ['G_theta', 'زاویهٔ مرکزی', 'Central angle', 'rad', Math.PI / 2, 'nonnegative'],
    ],
  },
];
