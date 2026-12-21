import type { ParsedFormulaResult, ParsedFormulaToken, SymbolContextMeaning } from './types';

// The chapter uses a dimensionless assumed shape and a displacement coordinate.
// Restrict these meanings to the model. In particular m is usually a mass.
const dynamics = {
  domain: 'structural_dynamics' as const,
  domainLabelFa: 'دینامیک سازه‌ها',
  domainLabelEn: 'Structural dynamics',
};

const generalized: Record<string, SymbolContextMeaning> = {
  '\\tilde{m}': {
    ...dynamics,
    titleFa: 'جرم تعمیم‌یافته',
    titleEn: 'Generalized mass',
    units: 'kg',
    dimensions: 'M',
    engineering_meaning_fa:
      'فرض کن نوک یک برج یک متر حرکت کند. طبقات پایین‌تر معمولاً کمتر جابه‌جا می‌شوند، پس سهم یکسانی در انرژی جنبشی ندارند.',
    engineering_meaning_en:
      'If the tip of a tower moves one metre, the lower floors usually move less. Their masses contribute differently to kinetic energy.',
    mathematical_meaning_fa: 'جرم هر قسمت را در مربع تابع شکل همان قسمت ضرب کن و سهم‌ها را جمع بزن.',
    mathematical_meaning_en: 'Weight each mass by the square of its shape value and sum the contributions.',
    physical_interpretation_fa:
      'سرعت هر نقطه به تابع شکل بستگی دارد. مربع سرعت در انرژی جنبشی، علت توان دوم تابع شکل است.',
    physical_interpretation_en:
      'The shape enters squared because kinetic energy depends on velocity squared.',
    role_in_equation_fa: 'ضریب شتاب مختصات تعمیم‌یافته در معادلهٔ حرکت است.',
    role_in_equation_en: 'Multiplies the generalized acceleration in the equation of motion.',
    example_fa: 'اگر تابع شکل در محل یک جرم ۱۰۰ کیلوگرمی برابر ۰٫۵ باشد، سهم آن ۲۵ کیلوگرم می‌شود.',
    example_en: 'A 100 kg mass at a shape value of 0.5 contributes 25 kg.',
    common_mistakes_fa:
      'تغییر مقیاس تابع شکل این جرم را تغییر می‌دهد. آن را با جرم کل یا جرم مؤثر مود یکی نگیر.',
    common_mistakes_en:
      'This quantity depends on shape normalization. Keep it distinct from total or effective modal mass.',
  },
  m: {
    ...dynamics,
    titleFa: 'جرم واحد طول',
    titleEn: 'Mass per unit length',
    units: 'kg/m',
    dimensions: 'M·L⁻¹',
    engineering_meaning_fa: 'جرم توزیع‌شده در هر متر از عضو است و می‌تواند در طول عضو تغییر کند.',
    engineering_meaning_en: 'Mass distributed over each metre of a member. It may vary along its length.',
    mathematical_meaning_fa: 'حاصل‌ضرب آن در طول یک جزء کوچک، جرم آن جزء است.',
    mathematical_meaning_en: 'Multiplication by a differential length gives the mass of that segment.',
    physical_interpretation_fa: 'برای عضو همگن برابر چگالی حجمی ضرب در مساحت مقطع است.',
    physical_interpretation_en: 'For a homogeneous member, multiply density by section area.',
    role_in_equation_fa: 'وزن‌دهی به سهم هر جزء در انتگرال جرم را تعیین می‌کند.',
    role_in_equation_en: 'Weights the contribution of each segment in the mass integral.',
    example_fa: 'اگر جرم واحد طول ۲۰ کیلوگرم بر متر باشد، یک قطعهٔ نیم‌متری ۱۰ کیلوگرم جرم دارد.',
    example_en: 'At 20 kg/m, a half-metre segment has a mass of 10 kg.',
    common_mistakes_fa: 'جرم کل عضو را داخل انتگرال به جای جرم واحد طول وارد نکن.',
    common_mistakes_en: 'Do not insert the total member mass in place of its mass per unit length.',
  },
  '\\tilde{L}': {
    ...dynamics,
    titleFa: 'ضریب تحریک زلزله',
    titleEn: 'Earthquake excitation coefficient',
    units: 'kg',
    dimensions: 'M',
    engineering_meaning_fa: 'نشان می‌دهد شتاب زمین با چه ضریبی به نیروی تعمیم‌یافته تبدیل می‌شود.',
    engineering_meaning_en: 'Relates ground acceleration to generalized earthquake force.',
    mathematical_meaning_fa: 'جرم هر جزء در مقدار تابع شکل همان نقطه ضرب می‌شود.',
    mathematical_meaning_en: 'Each mass is weighted by its local shape value.',
    physical_interpretation_fa:
      'اگر تابع شکل تغییر علامت دهد، بخشی از سهم جرم‌ها می‌تواند سهم بخش‌های دیگر را خنثی کند.',
    physical_interpretation_en: 'Regions with opposite shape signs may cancel one another.',
    role_in_equation_fa: 'برای تحریک یکنواخت پایه، منفی این ضریب در شتاب زمین ضرب می‌شود.',
    role_in_equation_en: 'For uniform base excitation, multiply its negative by ground acceleration.',
    example_fa: 'یک جرم ۱۰۰ کیلوگرمی در نقطه‌ای با تابع شکل ۰٫۵، سهمی برابر ۵۰ کیلوگرم دارد.',
    example_en: 'A 100 kg mass at a shape value of 0.5 contributes 50 kg.',
    common_mistakes_fa: 'در این مدل، حرف ال با علامت مد روی آن بیانگر طول عضو نیست.',
    common_mistakes_en: 'The tilde distinguishes this coefficient from the member length.',
  },
  '\\tilde{k}': {
    ...dynamics,
    titleFa: 'سختی تعمیم‌یافته',
    titleEn: 'Generalized stiffness',
    units: 'N/m',
    dimensions: 'M·T⁻²',
    engineering_meaning_fa: 'سختی مدل تک‌درجه‌آزادی برای شکل تغییرمکان انتخاب‌شده است.',
    engineering_meaning_en: 'Stiffness of the single-coordinate model for the assumed displacement shape.',
    mathematical_meaning_fa:
      'برای تیر خمشی، سختی خمشی در مربع مشتق دوم تابع شکل ضرب و روی طول تیر انتگرال‌گیری می‌شود.',
    mathematical_meaning_en:
      'For a bending beam, integrate the flexural rigidity times the square of the second shape derivative along the span.',
    physical_interpretation_fa:
      'هرجا انحنای بیشتری ایجاد شود، سهم انرژی خمشی به ازای سختی خمشی یکسان بیشتر است.',
    physical_interpretation_en:
      'For the same flexural rigidity, greater curvature stores more bending energy.',
    role_in_equation_fa: 'ضریب تغییرمکان تعمیم‌یافته در نیروی بازگرداننده است.',
    role_in_equation_en: 'Multiplies the generalized displacement in the restoring force.',
    example_fa:
      'اگر سختی تعمیم‌یافته ۴۰۰ نیوتن بر متر و جرم تعمیم‌یافته ۱۰۰ کیلوگرم باشد، بسامد زاویه‌ای ۲ رادیان بر ثانیه می‌شود.',
    example_en: 'With 400 N/m and 100 kg, the angular frequency is 2 rad/s.',
    common_mistakes_fa: 'برای محاسبهٔ جرم و سختی از یک تابع شکل با مقیاس یکسان استفاده کن.',
    common_mistakes_en: 'Use the same shape and normalization for mass and stiffness.',
  },
};

export function generalizedMeaning(t: ParsedFormulaToken, parsed: ParsedFormulaResult) {
  if (!Object.hasOwn(generalized, t.groupKey)) return null;
  if (
    !/\\tilde\s*\{?[mkL]/.test(parsed.rawTex) ||
    !/\\psi|\\omega_R|\\tilde\s*\{?\\Gamma/.test(parsed.rawTex)
  )
    return null;
  if (t.groupKey === 'm' && !(parsed.features.hasIntegral && /d\s*x/.test(parsed.rawTex))) return null;
  return generalized[t.groupKey];
}
