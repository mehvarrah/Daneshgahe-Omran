import type {
  AudioTranscriptExercise,
  ConnectionVisualExercise,
  DeflectionPredictionExercise,
  ErrorSpottingExercise,
  ExecutionDecisionExercise,
  FormulaBuilderExercise,
  NumericTolerance,
  SieveSelectionExercise,
  SolutionCompletionExercise,
  SymbolUnitMatchExercise,
} from '../../data/journey/journey_interactive_exercises';

export type NumericErrorKind =
  | 'empty'
  | 'invalid_number'
  | 'unit_mismatch'
  | 'sign_error'
  | 'common_misconception'
  | 'value_out_of_tolerance';

export interface StepEvaluationResult {
  ok: boolean;
  errorKind?: NumericErrorKind | 'concept_error' | 'incomplete';
  feedbackFa: string;
  feedbackEn: string;
  parsedValue?: number;
}

export type SupportChoice = 'none' | 'pin' | 'roller';
export type ReactionDirection = 'up' | 'down' | 'zero' | 'right' | 'left';
export type BmdShapeChoice =
  | 'triangle_positive'
  | 'triangle_negative'
  | 'parabola_positive'
  | 'rectangle_constant';

export interface BeamAnalyticalSolution {
  spanM: number;
  loadKN: number;
  loadPosM: number;
  rightDistM: number;
  rAxKN: number;
  rAyKN: number;
  rByKN: number;
  vLeftKN: number;
  vRightKN: number;
  mMaxKNm: number;
  mMaxPosM: number;
}

export interface NumericUnitInput {
  rawValue: string;
  unit: string;
}

export interface NumericUnitExpectation {
  expectedValue: number;
  expectedUnit: string;
  tolerance: NumericTolerance;
  quantityNameFa: string;
  quantityNameEn: string;
  commonWrongValues?: Array<{
    value: number;
    feedbackFa: string;
    feedbackEn: string;
  }>;
}

/**
 * Normalize Persian (۰-۹), Arabic-Indic (٠-٩) digits, decimal separators (٫, ،),
 * and Unicode minus signs (−, –) into canonical ASCII decimal text.
 */
export function normalizeEngineeringDigits(raw: string): string {
  return raw
    .trim()
    .replace(/[۰-۹]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[٫]/g, '.')
    .replace(/[−–—]/g, '-')
    .replace(/^\+/, '');
}

/**
 * Parse a signed decimal number accepting Persian & English digits.
 * Rejects blank strings, scientific notation tricks, or glued letters/units.
 */
export function parseSignedEngineeringNumber(raw: string): number | undefined {
  const normalized = normalizeEngineeringDigits(raw);
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    return undefined;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : undefined;
}

export function isWithinTolerance(
  actual: number,
  expected: number,
  tolerance: NumericTolerance
): boolean {
  const diff = Math.abs(actual - expected);
  const allowed = Math.max(tolerance.abs, Math.abs(expected) * tolerance.rel);
  return diff <= allowed + 1e-9;
}

/**
 * Evaluates a numeric response together with its chosen SI unit, clearly
 * distinguishing empty input, malformed numbers, unit mismatch, sign error,
 * known engineering misconceptions, and numeric tolerance errors.
 */
export function evaluateNumericWithUnit(
  input: NumericUnitInput,
  spec: NumericUnitExpectation
): StepEvaluationResult {
  const trimmed = input.rawValue.trim();
  if (!trimmed) {
    return {
      ok: false,
      errorKind: 'empty',
      feedbackFa: `مقدار عددی ${spec.quantityNameFa} را وارد کن.`,
      feedbackEn: `Enter a numeric value for ${spec.quantityNameEn}.`,
    };
  }

  const parsed = parseSignedEngineeringNumber(trimmed);
  if (parsed === undefined) {
    return {
      ok: false,
      errorKind: 'invalid_number',
      feedbackFa: `عدد معتبر برای ${spec.quantityNameFa} بنویس (فقط ارقام فارسی یا انگلیسی و ممیز، بدون حروف).`,
      feedbackEn: `Enter a valid number for ${spec.quantityNameEn} (digits and optional decimal only, without text).`,
    };
  }

  const valueMatches = isWithinTolerance(parsed, spec.expectedValue, spec.tolerance);
  const unitMatches = input.unit.trim() === spec.expectedUnit;

  // 1. Exact numeric value but wrong unit -> explicit unit diagnostic
  if (valueMatches && !unitMatches) {
    return {
      ok: false,
      errorKind: 'unit_mismatch',
      parsedValue: parsed,
      feedbackFa: `عدد ${spec.quantityNameFa} درست است، اما واحد انتخاب‌شده (${input.unit || 'خالی'}) اشتباه است! واحد صحیح ${spec.quantityNameFa} برابر «${spec.expectedUnit}» است.`,
      feedbackEn: `Your number for ${spec.quantityNameEn} is right, but the unit (${input.unit || 'none'}) is wrong! Use "${spec.expectedUnit}".`,
    };
  }

  // 2. Opposite sign check (for nonzero expected values)
  if (
    spec.expectedValue !== 0 &&
    Math.sign(parsed) === -Math.sign(spec.expectedValue) &&
    isWithinTolerance(Math.abs(parsed), Math.abs(spec.expectedValue), spec.tolerance)
  ) {
    return {
      ok: false,
      errorKind: 'sign_error',
      parsedValue: parsed,
      feedbackFa: `خطای علامت در ${spec.quantityNameFa}! اندازهٔ عددی درست است اما علامت برعکس شده؛ طبق قرارداد علامت این تمرین، مقدار باید ${spec.expectedValue > 0 ? 'مثبت' : 'منفی'} باشد.`,
      feedbackEn: `Sign error on ${spec.quantityNameEn}! Magnitude is right, but the sign is inverted under this exercise’s sign convention.`,
    };
  }

  // 3. Known common engineering misconceptions
  if (spec.commonWrongValues) {
    for (const wrong of spec.commonWrongValues) {
      if (isWithinTolerance(parsed, wrong.value, { abs: Math.max(0.05, spec.tolerance.abs), rel: 0.01 })) {
        return {
          ok: false,
          errorKind: 'common_misconception',
          parsedValue: parsed,
          feedbackFa: wrong.feedbackFa,
          feedbackEn: wrong.feedbackEn,
        };
      }
    }
  }

  // 4. Both value and unit wrong -> flag both clearly
  if (!valueMatches && !unitMatches) {
    return {
      ok: false,
      errorKind: 'value_out_of_tolerance',
      parsedValue: parsed,
      feedbackFa: `هم عدد و هم واحد ${spec.quantityNameFa} نیاز به اصلاح دارند (واحد صحیح: ${spec.expectedUnit}). راهنما را ببین و دوباره محاسبه کن.`,
      feedbackEn: `Both the numeric value and unit for ${spec.quantityNameEn} need correction (expected unit: ${spec.expectedUnit}).`,
    };
  }

  // 5. Value outside tolerance with right unit
  if (!valueMatches) {
    return {
      ok: false,
      errorKind: 'value_out_of_tolerance',
      parsedValue: parsed,
      feedbackFa: `واحد (${spec.expectedUnit}) درست است، اما مقدار عددی ${spec.quantityNameFa} خارج از تلورانس مجاز است. معادلهٔ تعادل را دوباره بررسی کن.`,
      feedbackEn: `Unit (${spec.expectedUnit}) is correct, but the value of ${spec.quantityNameEn} is outside tolerance. Recheck the equilibrium equation.`,
    };
  }

  return {
    ok: true,
    parsedValue: parsed,
    feedbackFa: `${spec.quantityNameFa} دقیق و با واحد صحیح (${spec.expectedUnit}) محاسبه شد.`,
    feedbackEn: `${spec.quantityNameEn} is correct with the proper unit (${spec.expectedUnit}).`,
  };
}

/**
 * Exact static equilibrium solver for a weightless simply supported beam
 * of length spanM carrying a single downward vertical point load loadKN at x = loadPosM.
 */
export function computeSimplySupportedBeam(
  spanM: number,
  loadKN: number,
  loadPosM: number
): BeamAnalyticalSolution {
  if (spanM <= 0 || loadPosM < 0 || loadPosM > spanM) {
    throw new RangeError('Invalid beam geometry for simply supported beam.');
  }
  const rightDistM = spanM - loadPosM;
  // ΣM_A = 0 => R_By * L - P * a = 0
  const rByKN = (loadKN * loadPosM) / spanM;
  // ΣF_y = 0 => R_Ay = P - R_By
  const rAyKN = loadKN - rByKN;
  const rAxKN = 0;
  // Bending moment under point load: M_max = R_Ay * a = P * a * b / L
  const mMaxKNm = (loadKN * loadPosM * rightDistM) / spanM;
  return {
    spanM,
    loadKN,
    loadPosM,
    rightDistM,
    rAxKN,
    rAyKN,
    rByKN,
    vLeftKN: rAyKN,
    vRightKN: -rByKN,
    mMaxKNm,
    mMaxPosM: loadPosM,
  };
}

/**
 * Step 1 of Statics Beam Lab: Place pin and roller supports on ends A and B.
 */
export function evaluateBeamSupports(
  leftSupport: SupportChoice,
  rightSupport: SupportChoice
): StepEvaluationResult {
  if (leftSupport === 'none' || rightSupport === 'none') {
    return {
      ok: false,
      errorKind: 'incomplete',
      feedbackFa: 'هر دو انتهای تیر (A و B) باید تکیه‌گاه داشته باشند؛ یک مفصل و یک غلتک انتخاب کن.',
      feedbackEn: 'Both beam ends (A and B) need a support — place one pin and one roller.',
    };
  }
  if (leftSupport === 'roller' && rightSupport === 'roller') {
    return {
      ok: false,
      errorKind: 'concept_error',
      feedbackFa: 'دو غلتک تیر را ناپایدار (مکانیزم افقی) می‌کنند! هیچ مقاومتی در برابر حرکت افقی وجود ندارد؛ یکی را به مفصل تبدیل کن.',
      feedbackEn: 'Two rollers make the beam horizontally unstable (a mechanism)! Replace one roller with a pin support.',
    };
  }
  if (leftSupport === 'pin' && rightSupport === 'pin') {
    return {
      ok: false,
      errorKind: 'concept_error',
      feedbackFa: 'دو مفصل ۴ مجهول واکنش ایجاد می‌کنند و تیر را از خارج نامعین می‌کنند (در تغییرات دما تنش اضافی می‌گیرد). برای تیر ساده یک مفصل و یک غلتک لازم است.',
      feedbackEn: 'Two pins create 4 unknown reactions (externally indeterminate and thermally restrained). A simply supported beam uses one pin and one roller.',
    };
  }
  return {
    ok: true,
    feedbackFa: 'آفرین! ترکیب یک مفصل و یک غلتک ۳ مجهول واکنش می‌دهد؛ تیر کاملاً پایدار و معین استاتیکی است.',
    feedbackEn: 'Correct! One pin and one roller provide 3 reactions — stable and statically determinate.',
  };
}

/**
 * Step 2 of Statics Beam Lab: Predict directions of R_Ay, R_By, and R_Ax.
 */
export function evaluateReactionDirections(
  rAyDir: ReactionDirection | null,
  rByDir: ReactionDirection | null,
  rAxDir: ReactionDirection | null
): StepEvaluationResult {
  if (!rAyDir || !rByDir || !rAxDir) {
    return {
      ok: false,
      errorKind: 'incomplete',
      feedbackFa: 'جهت هر سه مؤلفهٔ واکنش (R_Ay، R_By و R_Ax) را مشخص کن.',
      feedbackEn: 'Select the predicted direction for all three reaction components (R_Ay, R_By, and R_Ax).',
    };
  }
  if (rAyDir !== 'up' || rByDir !== 'up') {
    return {
      ok: false,
      errorKind: 'sign_error',
      feedbackFa: 'چون بار ۱۲ کیلونیوتن رو به پایین و بین دو تکیه‌گاه قرار دارد، هر دو واکنش قائم (R_Ay و R_By) باید رو به بالا (↑ مثبت) باشند تا ∑F_y = 0 برقرار شود.',
      feedbackEn: 'Because the 12 kN load acts downward between supports, both vertical reactions (R_Ay and R_By) must act upward (↑ positive) for ΣF_y = 0.',
    };
  }
  if (rAxDir !== 'zero') {
    return {
      ok: false,
      errorKind: 'concept_error',
      feedbackFa: 'به تعادل افقی (∑F_x = 0) دقت کن! هیچ بار افقی روی تیر وارد نمی‌شود، پس واکنش افقی مفصل برابر صفر است (R_Ax = 0).',
      feedbackEn: 'Check horizontal equilibrium (ΣF_x = 0): there is no external horizontal load, so the pin’s horizontal reaction is zero (R_Ax = 0).',
    };
  }
  return {
    ok: true,
    feedbackFa: 'عالی! هر دو واکنش قائم رو به بالا (↑) و واکنش افقی برابر صفر است.',
    feedbackEn: 'Spot on! Both vertical reactions act upward (↑) and the horizontal reaction is zero.',
  };
}

/**
 * Step 3 of Statics Beam Lab: Compute vertical reactions R_A and R_B with SI unit validation.
 */
export function evaluateBeamReactionsStep(
  rAInput: NumericUnitInput,
  rBInput: NumericUnitInput,
  spanM: number,
  loadKN: number,
  loadPosM: number,
  tolerance: NumericTolerance = { abs: 0.1, rel: 0.015 }
): StepEvaluationResult {
  const sol = computeSimplySupportedBeam(spanM, loadKN, loadPosM);
  const isSymmetric = Math.abs(loadPosM - spanM / 2) < 1e-6;

  const rAEval = evaluateNumericWithUnit(rAInput, {
    expectedValue: sol.rAyKN,
    expectedUnit: 'kN',
    tolerance,
    quantityNameFa: 'واکنش تکیه‌گاه A (R_Ay)',
    quantityNameEn: 'Support A reaction (R_Ay)',
    commonWrongValues: isSymmetric
      ? [
          {
            value: loadKN,
            feedbackFa: `عدد ${loadKN} کل بار وارد بر تیر است! چون دو تکیه‌گاه متقارن بار را مشترکاً تحمل می‌کنند، هر واکنش نصف بار (${sol.rAyKN} kN) است.`,
            feedbackEn: `${loadKN} is the total load! Two symmetric supports share it equally, so each reaction is ${sol.rAyKN} kN.`,
          },
          {
            value: sol.mMaxKNm,
            feedbackFa: `عدد ${sol.mMaxKNm} بیشینهٔ لنگر خمشی (kN·m) است، نه واکنش قائم تکیه‌گاه! برای R_Ay مجموع نیروها را تقسیم بر ۲ کن.`,
            feedbackEn: `${sol.mMaxKNm} is the peak bending moment (kN·m), not the vertical support reaction.`,
          },
        ]
      : [
          {
            value: sol.rByKN,
            feedbackFa: `واکنش‌های A و B را جابه‌جا حساب کردی! بار به تکیه‌گاه A نزدیک‌تر است (فاصلهٔ ${loadPosM} متر)، پس A سهم بزرگ‌تر (${sol.rAyKN} kN) را می‌برد.`,
            feedbackEn: `R_A and R_B are swapped! The load is closer to support A (${loadPosM} m), so A carries the larger share (${sol.rAyKN} kN).`,
          },
          {
            value: loadKN / 2,
            feedbackFa: `تقارن دیگر برقرار نیست! وقتی بار از وسط دهانه جابه‌جا می‌شود، واکنش‌ها دیگر برابر ${loadKN / 2} kN نیستند. از ∑M_A = 0 استفاده کن.`,
            feedbackEn: `Symmetry no longer holds once the load moves off midspan! Reactions are not ${loadKN / 2} kN anymore — take ΣM_A = 0.`,
          },
        ],
  });

  if (!rAEval.ok) return rAEval;

  const rBEval = evaluateNumericWithUnit(rBInput, {
    expectedValue: sol.rByKN,
    expectedUnit: 'kN',
    tolerance,
    quantityNameFa: 'واکنش تکیه‌گاه B (R_By)',
    quantityNameEn: 'Support B reaction (R_By)',
    commonWrongValues: isSymmetric
      ? [
          {
            value: loadKN,
            feedbackFa: `مجموع R_Ay + R_By باید برابر ${loadKN} kN شود؛ پس R_By نیز ${sol.rByKN} kN است.`,
            feedbackEn: `R_Ay + R_By must equal ${loadKN} kN, so R_By is also ${sol.rByKN} kN.`,
          },
        ]
      : [
          {
            value: sol.rAyKN,
            feedbackFa: `واکنش B را با A جابه‌جا کردی! از ∑M_A = 0 داریم: R_By = P·a / L = (${loadKN}×${loadPosM})/${spanM} = ${sol.rByKN} kN.`,
            feedbackEn: `Swapped with R_A! From ΣM_A = 0: R_By = P·a / L = (${loadKN}×${loadPosM})/${spanM} = ${sol.rByKN} kN.`,
          },
          {
            value: loadKN / 2,
            feedbackFa: `بار نامتقارن است؛ واکنش B دورتر از بار بوده و کمتر از نصف بار (${sol.rByKN} kN) است.`,
            feedbackEn: `The load is asymmetric; support B is farther from the load and carries less than half (${sol.rByKN} kN).`,
          },
        ],
  });

  if (!rBEval.ok) return rBEval;

  return {
    ok: true,
    feedbackFa: `کاملاً درست! R_Ay = ${sol.rAyKN} kN و R_By = ${sol.rByKN} kN (جمع = ${loadKN} kN رو به بالا).`,
    feedbackEn: `Correct! R_Ay = ${sol.rAyKN} kN and R_By = ${sol.rByKN} kN (sum = ${loadKN} kN upward).`,
  };
}

/**
 * Step 4 of Statics Beam Lab: Sketch BMD shape + peak location + peak positive moment with unit check.
 */
export function evaluateBmdStep(
  shape: BmdShapeChoice | null,
  peakPosM: number | null,
  mMaxInput: NumericUnitInput,
  spanM: number,
  loadKN: number,
  loadPosM: number,
  tolerance: NumericTolerance = { abs: 0.15, rel: 0.015 }
): StepEvaluationResult {
  const sol = computeSimplySupportedBeam(spanM, loadKN, loadPosM);

  if (!shape) {
    return {
      ok: false,
      errorKind: 'incomplete',
      feedbackFa: 'ابتدا شکل کلی نمودار لنگر خمشی را روی تیر انتخاب کن.',
      feedbackEn: 'First choose the qualitative shape of the bending moment diagram.',
    };
  }
  if (shape === 'parabola_positive') {
    return {
      ok: false,
      errorKind: 'concept_error',
      feedbackFa: 'سهمی مربوط به بار گستردهٔ یکنواخت (w) است! زیر بار نقطه‌ای، نیروی برشی ثابت است پس نمودار لنگر خطی (مثلثی) می‌شود.',
      feedbackEn: 'A parabola corresponds to a uniformly distributed load (w). Under a point load, shear is piecewise constant so BMD is linear (triangular).',
    };
  }
  if (shape === 'rectangle_constant') {
    return {
      ok: false,
      errorKind: 'concept_error',
      feedbackFa: 'در تکیه‌گاه‌های مفصل و غلتک انتهایی لنگر صفر است؛ نمودار نمی‌تواند مستطیل ثابت باشد.',
      feedbackEn: 'Moment is zero at both pinned/roller ends, so the BMD cannot be a constant rectangle.',
    };
  }
  if (shape === 'triangle_negative') {
    return {
      ok: false,
      errorKind: 'sign_error',
      feedbackFa: 'بار رو به پایین باعث شکم‌دادن تیر (کشش در تار پایین) می‌شود؛ طبق قرارداد علامت، لنگر در سراسر تیر ساده **مثبت** است نه منفی.',
      feedbackEn: 'Downward loading causes sagging (tension on the bottom fiber), which is **positive** bending moment under our sign convention.',
    };
  }

  if (peakPosM === null || Math.abs(peakPosM - sol.mMaxPosM) > 0.25) {
    return {
      ok: false,
      errorKind: 'concept_error',
      feedbackFa: `رأس مثلث (بیشینهٔ لنگر) دقیقاً زیر محل اثر بار نقطه‌ای یعنی در x = ${sol.mMaxPosM} m (جایی که برش تغییر علامت می‌دهد) رخ می‌دهد.`,
      feedbackEn: `The triangle peak (maximum moment) occurs directly under the point load at x = ${sol.mMaxPosM} m (where shear crosses zero).`,
    };
  }

  const mEval = evaluateNumericWithUnit(mMaxInput, {
    expectedValue: sol.mMaxKNm,
    expectedUnit: 'kN·m',
    tolerance,
    quantityNameFa: 'بیشینهٔ لنگر مثبت (M_max)',
    quantityNameEn: 'Maximum positive moment (M_max)',
    commonWrongValues: [
      {
        value: loadKN * spanM,
        feedbackFa: `عدد ${loadKN * spanM} حاصل P·L است؛ برای تیر ساده با بار در وسط دهانه، M_max = P·L / 4 = ${sol.mMaxKNm} kN·m است.`,
        feedbackEn: `${loadKN * spanM} is P·L; for a midspan point load on a simply supported beam, M_max = P·L / 4 = ${sol.mMaxKNm} kN·m.`,
      },
      {
        value: (loadKN * spanM) / 2,
        feedbackFa: `عدد ${(loadKN * spanM) / 2} برابر P·L/2 است (لنگر تیر طره برای بار نصف‌دهانه، نه تیر ساده). از مساحت نمودار برش M_max = R_A · a استفاده کن.`,
        feedbackEn: `${(loadKN * spanM) / 2} is P·L/2 — integrate the shear diagram up to the load: M_max = R_A · a = ${sol.mMaxKNm} kN·m.`,
      },
      {
        value: (loadKN * spanM) / 8,
        feedbackFa: `ضریب ۱/۸ (wL²/8) مخصوص بار گستردهٔ یکنواخت است، نه بار نقطه‌ای! اینجا M_max = R_A · a = ${sol.rAyKN} × ${sol.loadPosM} = ${sol.mMaxKNm} kN·m است.`,
        feedbackEn: `The 1/8 factor is for a distributed load (wL²/8), not a point load! Here M_max = R_A · a = ${sol.rAyKN} × ${sol.loadPosM} = ${sol.mMaxKNm} kN·m.`,
      },
    ],
  });

  if (!mEval.ok) return mEval;

  return {
    ok: true,
    feedbackFa: `عالی! نمودار لنگر مثلثی مثبت با رأس در x = ${sol.mMaxPosM} m و مقدار بیشینهٔ M_max = ${sol.mMaxKNm} kN·m است.`,
    feedbackEn: `Excellent! Positive triangular BMD peaking at x = ${sol.mMaxPosM} m with M_max = ${sol.mMaxKNm} kN·m.`,
  };
}

/**
 * Step 5 of Statics Beam Lab: Transfer check when the 12 kN load shifts to x = 2 m.
 */
export function evaluateTransferBeamStep(
  rAInput: NumericUnitInput,
  rBInput: NumericUnitInput,
  peakPosM: number | null,
  mMaxInput: NumericUnitInput,
  spanM: number,
  loadKN: number,
  transferPosM: number,
  tolerance: NumericTolerance = { abs: 0.15, rel: 0.015 }
): StepEvaluationResult {
  const reactionsEval = evaluateBeamReactionsStep(
    rAInput,
    rBInput,
    spanM,
    loadKN,
    transferPosM,
    tolerance
  );
  if (!reactionsEval.ok) return reactionsEval;

  const sol = computeSimplySupportedBeam(spanM, loadKN, transferPosM);
  if (peakPosM === null || Math.abs(peakPosM - sol.mMaxPosM) > 0.25) {
    return {
      ok: false,
      errorKind: 'concept_error',
      feedbackFa: `وقتی بار به x = ${transferPosM} m منتقل می‌شود، رأس مثلث لنگر هم همراه بار به x = ${transferPosM} m جابه‌جا می‌شود (دیگر در وسط دهانه نیست!).`,
      feedbackEn: `When the load moves to x = ${transferPosM} m, the BMD peak shifts with the load to x = ${transferPosM} m (no longer at midspan!).`,
    };
  }

  const midspanMoment = (loadKN * spanM) / 4;
  const mEval = evaluateNumericWithUnit(mMaxInput, {
    expectedValue: sol.mMaxKNm,
    expectedUnit: 'kN·m',
    tolerance,
    quantityNameFa: 'بیشینهٔ لنگر پس از جابه‌جایی بار (M_max)',
    quantityNameEn: 'Shifted-load peak moment (M_max)',
    commonWrongValues: [
      {
        value: midspanMoment,
        feedbackFa: `${midspanMoment} kN·m لنگر حالت متقارن وسط دهانه بود! با نزدیک شدن بار به تکیه‌گاه، بیشینهٔ لنگر کاهش می‌یابد: M_max = P·a·b / L = (${loadKN}×${transferPosM}×${sol.rightDistM})/${spanM} = ${sol.mMaxKNm} kN·m.`,
        feedbackEn: `${midspanMoment} kN·m was the midspan moment! Moving the load toward a support reduces peak moment: M_max = P·a·b / L = ${sol.mMaxKNm} kN·m.`,
      },
    ],
  });

  if (!mEval.ok) return mEval;

  return {
    ok: true,
    feedbackFa: `انتقال یادگیری تأیید شد! در x = ${transferPosM} m: R_Ay = ${sol.rAyKN} kN، R_By = ${sol.rByKN} kN و M_max = ${sol.mMaxKNm} kN·m.`,
    feedbackEn: `Transfer verified! At x = ${transferPosM} m: R_Ay = ${sol.rAyKN} kN, R_By = ${sol.rByKN} kN, and M_max = ${sol.mMaxKNm} kN·m.`,
  };
}

// =========================================================================
// Evaluators for the 9 Additional Engineering Interactive Archetypes
// =========================================================================

export function evaluateSymbolUnitMatch(
  ex: SymbolUnitMatchExercise,
  assignments: Record<string, string>
): StepEvaluationResult {
  for (const pair of ex.pairs) {
    if (!assignments[pair.id]) {
      return {
        ok: false,
        errorKind: 'incomplete',
        feedbackFa: `برای «${pair.quantity[0]}» هنوز واحدی انتخاب نکرده‌ای.`,
        feedbackEn: `Select an SI unit for "${pair.quantity[1]}".`,
      };
    }
  }
  const wrong = ex.pairs.find((pair) => assignments[pair.id] !== pair.correctUnit);
  if (wrong) {
    return {
      ok: false,
      errorKind: 'unit_mismatch',
      feedbackFa: `واحد انتخاب‌شده برای «${wrong.quantity[0]}» (${assignments[wrong.id]}) دقیق نیست. راهنما: ${wrong.explanation[0]}`,
      feedbackEn: `Unit "${assignments[wrong.id]}" does not match ${wrong.quantity[1]}. Hint: ${wrong.explanation[1]}`,
    };
  }
  return {
    ok: true,
    feedbackFa: 'همهٔ نمادها به واحد SI دقیق خودشان متصل شدند!',
    feedbackEn: 'All civil engineering symbols matched to their exact SI units!',
  };
}

export function evaluateFormulaBuilder(
  ex: FormulaBuilderExercise,
  selectedTokenIds: string[]
): StepEvaluationResult {
  if (selectedTokenIds.length === 0) {
    return {
      ok: false,
      errorKind: 'incomplete',
      feedbackFa: 'ابتدا کاشی‌های فرمول را به ترتیب انتخاب کن.',
      feedbackEn: 'Select formula tiles in algebraic order first.',
    };
  }
  const matches = (seq: string[]) =>
    seq.length === selectedTokenIds.length && seq.every((id, i) => id === selectedTokenIds[i]);

  if (ex.acceptedSequences.some(matches)) {
    return {
      ok: true,
      feedbackFa: `فرمول دقیق ساخته شد! ${ex.solutionSummary[0]}`,
      feedbackEn: `Formula assembled accurately! ${ex.solutionSummary[1]}`,
    };
  }

  const misconception = ex.misconceptions.find((m) => matches(m.pattern));
  if (misconception) {
    return {
      ok: false,
      errorKind: 'common_misconception',
      feedbackFa: misconception.feedback[0],
      feedbackEn: misconception.feedback[1],
    };
  }

  return {
    ok: false,
    errorKind: 'concept_error',
    feedbackFa: 'ترکیب فعلی با فرمول دقیق کمانش اوئلر هم‌خوانی ندارد. صورت (π²·E·I) و مخرج ((KL)²) را بررسی کن.',
    feedbackEn: 'Current token sequence does not match Euler’s formula. Check numerator (π²·E·I) and denominator ((KL)²).',
  };
}

export function evaluateSolutionCompletion(
  ex: SolutionCompletionExercise,
  inputs: Record<string, NumericUnitInput>
): StepEvaluationResult {
  for (const blank of ex.blanks) {
    const val = inputs[blank.id] ?? { rawValue: '', unit: '' };
    const res = evaluateNumericWithUnit(val, {
      expectedValue: blank.expectedValue,
      expectedUnit: blank.expectedUnit,
      tolerance: ex.tolerance,
      quantityNameFa: blank.label[0],
      quantityNameEn: blank.label[1],
      commonWrongValues: blank.commonWrongValues.map((w) => ({
        value: w.value,
        feedbackFa: w.feedback[0],
        feedbackEn: w.feedback[1],
      })),
    });
    if (!res.ok) return res;
  }
  return {
    ok: true,
    feedbackFa: `همهٔ گام‌های راه‌حل با عدد و واحد صحیح کامل شدند! ${ex.solutionSummary[0]}`,
    feedbackEn: `All solution blanks completed with accurate values and units! ${ex.solutionSummary[1]}`,
  };
}

export function evaluateConnectionVisualId(
  ex: ConnectionVisualExercise,
  selectedOptionId: string | null
): StepEvaluationResult {
  if (!selectedOptionId) {
    return {
      ok: false,
      errorKind: 'incomplete',
      feedbackFa: 'یکی از گزینه‌های رفتار اتصال را انتخاب کن.',
      feedbackEn: 'Select one of the connection behavior options.',
    };
  }
  if (selectedOptionId === ex.correctOptionId) {
    return {
      ok: true,
      feedbackFa: `تشخیص تصویری درست است! ${ex.solutionSummary[0]}`,
      feedbackEn: `Correct visual identification! ${ex.solutionSummary[1]}`,
    };
  }
  const fb = ex.wrongFeedback[selectedOptionId];
  return {
    ok: false,
    errorKind: 'concept_error',
    feedbackFa: fb?.[0] ?? 'دیتیل اتصال بال و جان تیر به ستون را دوباره بررسی کن.',
    feedbackEn: fb?.[1] ?? 'Recheck how the beam web and flanges connect to the column.',
  };
}

export function evaluateSieveSelection(
  ex: SieveSelectionExercise,
  selectedIds: string[]
): StepEvaluationResult {
  if (selectedIds.length === 0) {
    return {
      ok: false,
      errorKind: 'incomplete',
      feedbackFa: 'دقیقاً ۲ الک مرزی USCS را انتخاب کن.',
      feedbackEn: 'Select exactly 2 USCS boundary sieves.',
    };
  }
  const unique = [...new Set(selectedIds)];
  const wrongPick = unique.find((id) => !ex.requiredSieveIds.includes(id));
  if (wrongPick) {
    const fb = ex.wrongFeedback[wrongPick];
    return {
      ok: false,
      errorKind: 'concept_error',
      feedbackFa: fb?.[0] ?? 'یکی از الک‌های انتخاب‌شده مرز اصلی USCS نیست.',
      feedbackEn: fb?.[1] ?? 'One of your selected sieves is not a primary USCS boundary sieve.',
    };
  }
  if (unique.length < ex.requiredSieveIds.length) {
    return {
      ok: false,
      errorKind: 'incomplete',
      feedbackFa: 'الک اول درست است! الک مرزی دوم را هم انتخاب کن (۲ الک لازم است).',
      feedbackEn: 'Good first sieve! Select the second boundary sieve too (2 required).',
    };
  }
  return {
    ok: true,
    feedbackFa: `دقیقاً درست! ${ex.solutionSummary[0]}`,
    feedbackEn: `Exact match! ${ex.solutionSummary[1]}`,
  };
}

export function evaluateErrorSpotting(
  ex: ErrorSpottingExercise,
  selectedLineId: string | null,
  selectedCauseId: string | null
): StepEvaluationResult {
  if (!selectedLineId || !selectedCauseId) {
    return {
      ok: false,
      errorKind: 'incomplete',
      feedbackFa: 'هم خط غلط و هم علت مهندسی خطا را انتخاب کن.',
      feedbackEn: 'Select both the faulty line and the engineering cause.',
    };
  }
  if (selectedLineId !== ex.wrongLineId) {
    return {
      ok: false,
      errorKind: 'concept_error',
      feedbackFa: ex.lineWrongFeedback[0],
      feedbackEn: ex.lineWrongFeedback[1],
    };
  }
  if (selectedCauseId !== ex.correctCauseId) {
    return {
      ok: false,
      errorKind: 'unit_mismatch',
      feedbackFa: ex.causeWrongFeedback[0],
      feedbackEn: ex.causeWrongFeedback[1],
    };
  }
  return {
    ok: true,
    feedbackFa: `خطا با دقت کشف شد! ${ex.solutionSummary[0]}`,
    feedbackEn: `Error pinpointed accurately! ${ex.solutionSummary[1]}`,
  };
}

export function evaluateDeflectionPrediction(
  ex: DeflectionPredictionExercise,
  selectedOptionId: string | null,
  selectedFiber: 'top' | 'bottom' | null
): StepEvaluationResult {
  if (!selectedOptionId || !selectedFiber) {
    return {
      ok: false,
      errorKind: 'incomplete',
      feedbackFa: 'هم شکل منحنی تغییر شکل و هم تار کششی (بالا یا پایین) را انتخاب کن.',
      feedbackEn: 'Select both the deflected shape and the tension fiber (top or bottom).',
    };
  }
  if (selectedOptionId !== ex.correctOptionId) {
    const fb = ex.wrongCurveFeedback[selectedOptionId];
    return {
      ok: false,
      errorKind: 'concept_error',
      feedbackFa: fb?.[0] ?? 'شرایط مرزی تکیه‌گاه گیردار را دوباره بررسی کن.',
      feedbackEn: fb?.[1] ?? 'Recheck the fixed-end boundary conditions.',
    };
  }
  if (selectedFiber !== ex.correctTensionFiber) {
    return {
      ok: false,
      errorKind: 'sign_error',
      feedbackFa: ex.wrongFiberFeedback[0],
      feedbackEn: ex.wrongFiberFeedback[1],
    };
  }
  return {
    ok: true,
    feedbackFa: `پیش‌بینی تغییر شکل و تار کششی کاملاً درست است! ${ex.solutionSummary[0]}`,
    feedbackEn: `Deflection curve and tension fiber are both spot on! ${ex.solutionSummary[1]}`,
  };
}

export function evaluateAudioTranscript(
  ex: AudioTranscriptExercise,
  selectedOptionId: string | null
): StepEvaluationResult {
  if (!selectedOptionId) {
    return {
      ok: false,
      errorKind: 'incomplete',
      feedbackFa: 'بر اساس صوت یا متن گزارش کارگاه یک گزینه انتخاب کن.',
      feedbackEn: 'Choose an answer based on the audio briefing or transcript.',
    };
  }
  const chosen = ex.options.find((o) => o.id === selectedOptionId);
  if (selectedOptionId === ex.correctOptionId) {
    return {
      ok: true,
      feedbackFa: chosen?.feedback[0] ?? ex.solutionSummary[0],
      feedbackEn: chosen?.feedback[1] ?? ex.solutionSummary[1],
    };
  }
  return {
    ok: false,
    errorKind: 'concept_error',
    feedbackFa: chosen?.feedback[0] ?? 'متن گزارش کارگاه را دوباره بخوان.',
    feedbackEn: chosen?.feedback[1] ?? 'Re-read the site briefing transcript.',
  };
}

export function evaluateExecutionDecision(
  ex: ExecutionDecisionExercise,
  selectedOptionId: string | null
): StepEvaluationResult {
  if (!selectedOptionId) {
    return {
      ok: false,
      errorKind: 'incomplete',
      feedbackFa: 'یکی از تصمیم‌های اجرایی کارگاه را انتخاب کن.',
      feedbackEn: 'Select one of the site execution decisions.',
    };
  }
  const chosen = ex.options.find((o) => o.id === selectedOptionId);
  if (selectedOptionId === ex.correctOptionId) {
    return {
      ok: true,
      feedbackFa: chosen?.consequence[0] ?? ex.solutionSummary[0],
      feedbackEn: chosen?.consequence[1] ?? ex.solutionSummary[1],
    };
  }
  return {
    ok: false,
    errorKind: 'concept_error',
    feedbackFa: chosen?.consequence[0] ?? 'این اقدام با ضوابط بتن‌ریزی در هوای گرم سازگار نیست.',
    feedbackEn: chosen?.consequence[1] ?? 'This action violates hot-weather concreting standards.',
  };
}

/**
 * Pure single-attempt commit guard so an interactive multi-step exercise
 * records AT MOST ONE Journey attempt event per run (never inflating XP or FSRS).
 */
export function createSingleAttemptGuard(): {
  tryCommit: () => boolean;
  isCommitted: () => boolean;
  reset: () => void;
} {
  let committed = false;
  return {
    tryCommit: () => {
      if (committed) return false;
      committed = true;
      return true;
    },
    isCommitted: () => committed,
    reset: () => {
      committed = false;
    },
  };
}
