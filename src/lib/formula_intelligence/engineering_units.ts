/** Conversion factors use a common reference within each quantity, never dimension alone.
 * A torque and an energy share dimensions but should not share a unit selector. */
export interface EngineeringUnit {
  symbol: string;
  quantity: string;
  fa: string;
  en: string;
  dimension: string;
  factor: number;
}
const entries = new Map<string, EngineeringUnit>();
const groups = new Map<string, EngineeringUnit[]>();
function group(fa: string, en: string, dimension: string, scales: Record<string, number>) {
  const members = Object.entries(scales).map(([symbol, factor]) => ({
    symbol,
    quantity: en,
    fa,
    en,
    dimension,
    factor,
  }));
  for (const item of members) {
    if (entries.has(item.symbol)) throw new Error('Duplicate unit ' + item.symbol);
    entries.set(item.symbol, item);
    groups.set(item.symbol, members);
  }
}
group('طول', 'Length', 'L', { m: 1, mm: 1e-3, cm: 0.01, km: 1000, µm: 1e-6, ft: 0.3048, in: 0.0254 });
group('مساحت', 'Area', 'L²', {
  'm²': 1,
  'cm²': 1e-4,
  'mm²': 1e-6,
  'km²': 1e6,
  ha: 1e4,
  'ft²': 0.3048 ** 2,
  'in²': 0.0254 ** 2,
});
group('حجم', 'Volume', 'L³', { 'm³': 1, 'cm³': 1e-6, 'mm³': 1e-9, L: 0.001, mL: 1e-6, 'ft³': 0.3048 ** 3 });
group('ممان دوم سطح', 'Second moment of area', 'L⁴', {
  'm⁴': 1,
  'cm⁴': 1e-8,
  'mm⁴': 1e-12,
  'in⁴': 0.0254 ** 4,
});
group('زمان', 'Time', 'T', { s: 1, ms: 0.001, min: 60, h: 3600, day: 86400 });
group('جرم', 'Mass', 'M', { kg: 1, g: 0.001, mg: 1e-6, t: 1000 });
group('نیرو', 'Force', 'M·L·T⁻²', {
  N: 1,
  kN: 1000,
  MN: 1e6,
  kgf: 9.80665,
  tf: 9806.65,
  lbf: 4.4482216152605,
  kip: 4448.2216152605,
});
group('تنش یا فشار', 'Stress or pressure', 'M·L⁻¹·T⁻²', {
  Pa: 1,
  kPa: 1000,
  MPa: 1e6,
  GPa: 1e9,
  'N/m²': 1,
  'kN/m²': 1000,
  'N/mm²': 1e6,
  'MN/m²': 1e6,
  'kgf/cm²': 98066.5,
  bar: 1e5,
  atm: 101325,
  psi: 6894.757293168,
  ksi: 6894757.293168,
});
group('لنگر نیرو', 'Moment of force', 'M·L²·T⁻²', {
  'N·m': 1,
  'N·mm': 0.001,
  'kN·m': 1000,
  'kN·mm': 1,
  'MN·m': 1e6,
  'kip·ft': 4448.2216152605 * 0.3048,
});
group('انرژی یا کار', 'Energy or work', 'M·L²·T⁻²', { J: 1, kJ: 1e3, MJ: 1e6, kWh: 3.6e6 });
group('توان', 'Power', 'M·L²·T⁻³', { W: 1, kW: 1e3, MW: 1e6 });
group('نیرو بر طول', 'Force per length', 'M·T⁻²', {
  'N/m': 1,
  'kN/m': 1000,
  'N/mm': 1000,
  'kN/mm': 1e6,
  'MN/m': 1e6,
});
group('سختی خمشی', 'Flexural rigidity', 'M·L³·T⁻²', {
  'N·m²': 1,
  'kN·m²': 1000,
  'N·mm²': 1e-6,
  'kN·mm²': 0.001,
});
group('وزن مخصوص', 'Specific weight', 'M·L⁻²·T⁻²', { 'N/m³': 1, 'kN/m³': 1e3, 'MN/m³': 1e6 });
group('چگالی جرمی یا غلظت جرمی', 'Density or mass concentration', 'M·L⁻³', {
  'kg/m³': 1,
  'g/cm³': 1e3,
  't/m³': 1e3,
  'mg/L': 0.001,
  'g/L': 1,
  'g/m³': 0.001,
});
group('جرم واحد طول', 'Mass per length', 'M·L⁻¹', { 'kg/m': 1, 'g/m': 0.001, 't/m': 1000 });
group('جرم واحد سطح', 'Mass per area', 'M·L⁻²', { 'kg/m²': 1, 'g/m²': 0.001, 't/m²': 1000 });
group('سرعت', 'Speed', 'L·T⁻¹', {
  'm/s': 1,
  'km/h': 1 / 3.6,
  'cm/s': 0.01,
  'mm/s': 0.001,
  'm/min': 1 / 60,
  'm/h': 1 / 3600,
  'm/day': 1 / 86400,
  'mm/h': 0.001 / 3600,
  'ft/s': 0.3048,
});
group('شتاب', 'Acceleration', 'L·T⁻²', {
  'm/s²': 1,
  'cm/s²': 0.01,
  'mm/s²': 0.001,
  Gal: 0.01,
  'g₀': 9.80665,
});
group('دبی حجمی', 'Volume flow rate', 'L³·T⁻¹', {
  'm³/s': 1,
  'L/s': 0.001,
  'L/min': 0.001 / 60,
  'm³/h': 1 / 3600,
  'm³/day': 1 / 86400,
  'm³/min': 1 / 60,
});
group('پخشایی یا لزجت سینماتیکی', 'Diffusivity or kinematic viscosity', 'L²·T⁻¹', {
  'm²/s': 1,
  'cm²/s': 1e-4,
  'mm²/s': 1e-6,
  'm²/day': 1 / 86400,
});
group('لزجت دینامیکی', 'Dynamic viscosity', 'M·L⁻¹·T⁻¹', {
  'Pa·s': 1,
  'mPa·s': 0.001,
  'N·s/m²': 1,
  cP: 0.001,
});
group('ضریب میرایی لزج', 'Viscous damping coefficient', 'M·T⁻¹', { 'N·s/m': 1, 'kN·s/m': 1000, 'kg/s': 1 });
group('ضربه یا تکانه', 'Impulse or momentum', 'M·L·T⁻¹', { 'N·s': 1, 'kN·s': 1000, 'kg·m/s': 1 });
group('زاویه', 'Angle', '1', { rad: 1, '°': Math.PI / 180, gon: Math.PI / 200 });
group('بسامد', 'Frequency', 'T⁻¹', { Hz: 1, kHz: 1e3, '1/s': 1, rpm: 1 / 60, 'rad/s': 1 / (2 * Math.PI) });
group('نسبت', 'Ratio', '1', { '1': 1, '%': 0.01, '‰': 0.001, ppm: 1e-6 });
group('جریان ترافیک', 'Traffic flow', 'T⁻¹', { 'veh/h': 1, 'veh/s': 3600, 'veh/min': 60 });
group('تراکم ترافیک', 'Traffic density', 'L⁻¹', { 'veh/km': 1, 'veh/m': 1000 });
export const ENGINEERING_UNITS: ReadonlyMap<string, EngineeringUnit> = entries;
export function compatibleUnits(unit: string): readonly EngineeringUnit[] {
  return groups.get(unit) ?? [];
}
export function convertEngineeringUnit(value: number, from: string, to: string): number | null {
  const a = entries.get(from),
    b = entries.get(to);
  if (!a || !b || a.quantity !== b.quantity || !Number.isFinite(value)) return null;
  const result = value * (a.factor / b.factor);
  return Number.isFinite(result) ? result : null;
}

const aliases = new Map(
  Object.entries({
    ton: 't',
    tonne: 't',
    tons: 't',
    sec: 's',
    hr: 'h',
    days: 'day',
    deg: '°',
    degree: '°',
    'km/hr': 'km/h',
    'm3/sec': 'm³/s',
    'm³/sec': 'm³/s',
    'L/sec': 'L/s',
    'kN.m': 'kN·m',
    'N.m': 'N·m',
    μm: 'µm',
    'kN-m': 'kN·m',
    متر: 'm',
    میلی‌متر: 'mm',
    سانتی‌متر: 'cm',
    پاسکال: 'Pa',
    کیلوپاسکال: 'kPa',
    مگاپاسکال: 'MPa',
    ثانیه: 's',
    کیلوگرم: 'kg',
    نیوتن: 'N',
    کیلونیوتن: 'kN',
    درصد: '%',
  })
);
export function normalizeUnit(label: string): string {
  const key = label
    .trim()
    .replace(/\\(?:cdot|times)(?![A-Za-z])|[⋅×]/g, '·')
    .replace(/\\[,;! ]|\s+/g, '')
    .replace(/\\%/g, '%')
    .replace(/([a-zA-Z])\^?\{?([234])\}?/g, (_match, base, power) => base + '  ²³⁴'[Number(power)]);
  return aliases.get(key) ?? key;
}
export function unitForLabel(label?: string) {
  if (!label) return undefined;
  const first = label.split(/\s+(?:یا|or)\s+|\s*\(/i)[0];
  return entries.get(normalizeUnit(first));
}

// Consume a complete unit label, including exponents belonging to the final factor.
// Do not guess individual bare letters (m can be a mass, N an axial load).
export function unitAt(tex: string, start: number) {
  if (tex[start] !== '\\') {
    // A plain multi-letter suffix is accepted only after a numeric literal.
    // Avoid parsing algebraic products and bare single-letter variables as units.
    if (
      !/[a-zA-Z]/.test(tex[start]) ||
      !/[0-9۰-۹٠-٩](?:\s|\\[,;! ])*$/.test(tex.slice(Math.max(0, start - 16), start))
    )
      return null;
    const label = tex
      .slice(start, start + 40)
      .match(
        /^[a-zA-Z]+(?:\^?\{?[234]\}?|[²³⁴])?(?:(?:[·/]|\\cdot\s*)[a-zA-Z]+(?:\^?\{?[234]\}?|[²³⁴])?)*/
      )?.[0];
    if (!label || label.length < 2 || /^[a-zA-Z](?:\^|\d|[²³⁴])/.test(label)) return null;
    const symbol = normalizeUnit(label),
      end = start + label.length;
    if (!entries.has(symbol) || /[A-Za-z0-9_^/]/.test(tex[end] ?? '')) return null;
    return { symbol, end };
  }
  if (tex.startsWith('\\%', start)) return { symbol: '%', end: start + 2 };
  if (!/^\\(?:text|textrm|textup|mathrm)\{/.test(tex.slice(start, start + 12))) return null;
  const suffix = tex.slice(start, start + 128);
  const part = /\\(?:text|textrm|textup|mathrm)\{([^{}]{1,34})\}(\^(?:[234]|\{[234]\}))?/y;
  let pos = 0,
    raw = '';
  for (let i = 0; i < 3; i++) {
    part.lastIndex = pos;
    const hit = part.exec(suffix);
    if (!hit) return null;
    raw += hit[1] + (hit[2] ?? '');
    pos = part.lastIndex;
    const op = suffix.slice(pos).match(/^\s*(\\cdot|\\times|[·⋅/])\s*(?=\\(?:text|textrm|textup|mathrm)\{)/);
    if (!op) break;
    raw += op[1] === '/' ? '/' : '·';
    pos += op[0].length;
  }
  const symbol = normalizeUnit(raw);
  if (!entries.has(symbol) || symbol === '1' || suffix[pos] === '^' || suffix[pos] === '_') return null;
  // In prose fragments "in" is often a preposition. A single upright variable
  // or text label needs a number or an explicit spacing command before it.
  if (
    (symbol === 'in' || /^[a-zA-Z]$/.test(symbol)) &&
    !/(?:[0-9۰-۹٠-٩}]|\\[,;! ]|\))\s*$/.test(tex.slice(0, start)) &&
    !(start === 0 && pos === tex.length && suffix.startsWith('\\text{'))
  )
    return null;
  return { symbol, end: start + pos };
}

const names: Record<string, [string, string]> = {
  m: ['متر', 'metre'],
  km: ['کیلومتر', 'kilometre'],
  cm: ['سانتی‌متر', 'centimetre'],
  mm: ['میلی‌متر', 'millimetre'],
  µm: ['میکرومتر', 'micrometre'],
  ft: ['فوت', 'foot'],
  in: ['اینچ', 'inch'],
  ha: ['هکتار', 'hectare'],
  kg: ['کیلوگرم', 'kilogram'],
  g: ['گرم', 'gram'],
  mg: ['میلی‌گرم', 'milligram'],
  t: ['تن متریک', 'metric tonne'],
  L: ['لیتر', 'litre'],
  mL: ['میلی‌لیتر', 'millilitre'],
  N: ['نیوتن', 'newton'],
  kN: ['کیلونیوتن', 'kilonewton'],
  MN: ['مگانیوتن', 'meganewton'],
  kgf: ['کیلوگرم‌نیرو', 'kilogram-force'],
  tf: ['تن‌نیرو', 'tonne-force'],
  kip: ['کیپ', 'kip'],
  lbf: ['پوندنیرو', 'pound-force'],
  Pa: ['پاسکال', 'pascal'],
  kPa: ['کیلوپاسکال', 'kilopascal'],
  MPa: ['مگاپاسکال', 'megapascal'],
  GPa: ['گیگاپاسکال', 'gigapascal'],
  mPa: ['میلی‌پاسکال', 'millipascal'],
  bar: ['بار', 'bar'],
  atm: ['اتمسفر استاندارد', 'standard atmosphere'],
  psi: ['پوندنیرو بر اینچ مربع', 'pound-force per square inch'],
  ksi: ['کیپ بر اینچ مربع', 'kip per square inch'],
  s: ['ثانیه', 'second'],
  ms: ['میلی‌ثانیه', 'millisecond'],
  min: ['دقیقه', 'minute'],
  h: ['ساعت', 'hour'],
  day: ['روز', 'day'],
  J: ['ژول', 'joule'],
  kJ: ['کیلوژول', 'kilojoule'],
  MJ: ['مگاژول', 'megajoule'],
  kWh: ['کیلووات‌ساعت', 'kilowatt-hour'],
  W: ['وات', 'watt'],
  kW: ['کیلووات', 'kilowatt'],
  MW: ['مگاوات', 'megawatt'],
  '1': ['یک', 'one'],
  '%': ['درصد', 'percent'],
  '‰': ['در هزار', 'per mille'],
  ppm: ['قسمت در میلیون', 'parts per million'],
  rad: ['رادیان', 'radian'],
  '°': ['درجه', 'degree'],
  gon: ['گراد', 'gon'],
  Hz: ['هرتز', 'hertz'],
  kHz: ['کیلوهرتز', 'kilohertz'],
  rpm: ['دور بر دقیقه', 'revolutions per minute'],
  Gal: ['گال', 'gal'],
  'g₀': ['شتاب استاندارد گرانش', 'standard gravity'],
  veh: ['وسیلهٔ نقلیه', 'vehicle'],
  cP: ['سانتی‌پواز', 'centipoise'],
};
export function unitName(symbol: string, en: boolean) {
  return symbol
    .split(/([·/])/)
    .map((term) => {
      if (term === '/') return en ? ' per ' : ' بر ';
      if (term === '·') return ' ';
      const base = term.replace(/[²³⁴]$/, '');
      const name = names[base]?.[en ? 1 : 0] ?? base;
      if (term.endsWith('²')) return en ? 'square ' + name : name + ' مربع';
      if (term.endsWith('³')) return en ? 'cubic ' + name : name + ' مکعب';
      if (term.endsWith('⁴')) return name + (en ? ' to the fourth power' : ' به توان چهار');
      return name;
    })
    .join('');
}
