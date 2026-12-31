import {
  buildNumericOptions,
  buildShuffledOptions,
  createSyntheticQuestion,
  fmt,
  type SyntheticArshadQuestion,
} from './types';

/**
 * 230 Sanjesh-pattern Geotechnical Engineering (Soil Mechanics + Foundation) questions:
 * 23 classic Sanjesh archetypes × 10 analytically verified instances = 230 questions.
 */
export function buildSyntheticGeotechBank(): SyntheticArshadQuestion[] {
  const qs: SyntheticArshadQuestion[] = [];
  let seq = 1;
  const nextId = () => `syn-geotech-${String(seq++).padStart(3, '0')}`;

  // 1. Phase relations: Se = w Gs & saturated unit weight (10)
  const phaseCases: Array<[number, number, number]> = [
    [2.7, 0.25, 0.9], [2.65, 0.2, 0.8], [2.72, 0.3, 1.0], [2.68, 0.18, 0.75],
    [2.6, 0.22, 0.88], [2.75, 0.28, 0.95], [2.66, 0.15, 0.6], [2.7, 0.32, 0.96],
    [2.64, 0.24, 0.8], [2.71, 0.26, 0.85],
  ];
  phaseCases.forEach(([Gs, w, S], idx) => {
    const id = nextId();
    const e = (w * Gs) / S;
    const n = e / (1 + e);
    const gammaD = (Gs * 9.81) / (1 + e);
    const askGamma = idx % 2 === 1;
    const ans = askGamma ? gammaD : e;
    const opts = askGamma
      ? buildNumericOptions(id, ans, [gammaD * (1 + w), (Gs * 9.81) / (1 + w * Gs), gammaD * 0.85], 'kN/m^3', 2)
      : buildNumericOptions(id, ans, [n, w * Gs * S, (w * S) / Gs], '', 3);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_phase_relations',
      patternFa: 'روابط سه‌فازی خاک (Se = w·Gs و وزن مخصوص خشک)',
      patternEn: 'Three-Phase Soil Relations (Se = w·Gs & Dry Unit Weight)',
      difficulty: 1,
      lessonId: 'f3_phase',
      promptFa: askGamma
        ? `خاکی با چگالی ویژه $G_s = ${Gs}$، درصد رطوبت $w = ${fmt(w * 100, 0)}\\%$ و درجه اشباع $S = ${fmt(S * 100, 0)}\\%$ موجود است. وزن مخصوص خشک ($\\gamma_d$) این خاک چند $\\text{kN/m}^3$ است؟ ($\\gamma_w = 9.81\\,\\text{kN/m}^3$)`
        : `در یک نمونه خاک، $G_s = ${Gs}$، رطوبت وزنی $w = ${fmt(w * 100, 0)}\\%$ و درجه اشباع $S = ${fmt(S * 100, 0)}\\%$ است. نسبت تخلخل ($e$) برابر کدام است؟`,
      promptEn: askGamma
        ? `A soil has $G_s = ${Gs}$, water content $w = ${fmt(w * 100, 0)}\\%$, and degree of saturation $S = ${fmt(S * 100, 0)}\\%$. Find dry unit weight $\\gamma_d$ ($\\gamma_w = 9.81\\,\\text{kN/m}^3$).`
        : `A soil has $G_s = ${Gs}$, $w = ${fmt(w * 100, 0)}\\%$, and $S = ${fmt(S * 100, 0)}\\%$. Find the void ratio $e$.`,
      ...opts,
      solutionFa: `از رابطه بنیادی $Se = wG_s$: $e = \\frac{${w} \\times ${Gs}}{${S}} = ${fmt(e, 3)}$.${askGamma ? ` سپس $\\gamma_d = \\frac{G_s\\gamma_w}{1+e} = \\frac{${Gs}\\times 9.81}{1+${fmt(e, 3)}} = ${fmt(gammaD, 2)}\\,\\text{kN/m}^3$.` : ''}`,
      solutionEn: `From $Se = wG_s$, $e = ${fmt(e, 3)}$.${askGamma ? ` Then $\\gamma_d = G_s\\gamma_w/(1+e) = ${fmt(gammaD, 2)}\\,\\text{kN/m}^3$.` : ''}`,
      examTipFa: 'در رابطه $Se = wG_s$، هر دو $S$ و $w$ را همزمان یا کسری بگذارید یا درصدی.',
      examTipEn: 'Keep $S$ and $w$ in matching decimal or percentage form in $Se=wG_s$.',
    }));
  });

  // 2. Relative density D_r & zero-air-voids unit weight (10)
  const drCases: Array<[number, number, number]> = [
    [0.85, 0.45, 0.65], [0.92, 0.42, 0.57], [0.8, 0.4, 0.52], [0.95, 0.5, 0.68],
    [0.88, 0.48, 0.6], [0.78, 0.38, 0.5], [0.9, 0.45, 0.63], [0.84, 0.44, 0.54],
    [0.96, 0.46, 0.71], [0.82, 0.42, 0.58],
  ];
  drCases.forEach(([emax, emin, e]) => {
    const id = nextId();
    const dr = ((emax - e) / (emax - emin)) * 100;
    const opts = buildNumericOptions(id, dr, [
      ((e - emin) / (emax - emin)) * 100,
      ((emax - e) / emax) * 100,
      ((emax - emin) / e) * 100,
    ], '\\%', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_relative_density',
      patternFa: 'تراکم نسبی خاک‌های دانه‌ای (Dr)',
      patternEn: 'Relative Density of Granular Soils (Dr)',
      difficulty: 1,
      lessonId: 'f3_phase',
      promptFa: `برای یک ماسه درجا $e_{\\max} = ${emax}$، $e_{\\min} = ${emin}$ و نسبت تخلخل طبیعی $e = ${e}$ اندازه‌گیری شده است. تراکم نسبی ($D_r$) چند درصد است؟`,
      promptEn: `An in-situ sand has $e_{\\max} = ${emax}$, $e_{\\min} = ${emin}$, and natural void ratio $e = ${e}$. Find relative density $D_r$ (%).`,
      ...opts,
      solutionFa: `$D_r = \\frac{e_{\\max} - e}{e_{\\max} - e_{\\min}} \\times 100 = \\frac{${emax} - ${e}}{${emax} - ${emin}} \\times 100 = ${fmt(dr, 1)}\\%$.`,
      solutionEn: `$D_r = \\frac{e_{\\max}-e}{e_{\\max}-e_{\\min}}\\times 100 = ${fmt(dr, 1)}\\%$.`,
      examTipFa: 'هرچه $e$ به $e_{\\min}$ نزدیک‌تر باشد خاک متراکم‌تر و $D_r$ به ۱۰۰٪ نزدیک‌تر است.',
      examTipEn: 'Smaller $e$ means denser soil and higher $D_r$.',
    }));
  });

  // 3. Atterberg limits: PI, LI & USCS classification (10)
  const uscsCases: Array<[number, number, number, number, string, string]> = [
    [58, 32, 45, 72, 'CH (رس با خمیری زیاد)', 'CH (High-plasticity clay)'],
    [36, 18, 25, 65, 'CL (رس با خمیری کم)', 'CL (Low-plasticity clay)'],
    [62, 42, 50, 70, 'MH (لای با خمیری زیاد)', 'MH (High-plasticity silt)'],
    [34, 26, 30, 62, 'ML (لای با خمیری کم)', 'ML (Low-plasticity silt)'],
    [54, 26, 38, 78, 'CH (رس با خمیری زیاد)', 'CH (High-plasticity clay)'],
    [42, 22, 30, 68, 'CL (رس با خمیری کم)', 'CL (Low-plasticity clay)'],
    [68, 44, 52, 74, 'MH (لای با خمیری زیاد)', 'MH (High-plasticity silt)'],
    [38, 30, 34, 60, 'ML (لای با خمیری کم)', 'ML (Low-plasticity silt)'],
    [46, 20, 33, 80, 'CL (رس با خمیری کم)', 'CL (Low-plasticity clay)'],
    [60, 28, 44, 75, 'CH (رس با خمیری زیاد)', 'CH (High-plasticity clay)'],
  ];
  uscsCases.forEach(([ll, pl, w, f200, clsFa, clsEn], idx) => {
    const id = nextId();
    const pi = ll - pl;
    const piA = 0.73 * (ll - 20);
    const li = (w - pl) / pi;
    const askLI = idx % 2 === 1;
    if (askLI) {
      const opts = buildNumericOptions(id, li, [(ll - w) / pi, (w - ll) / pi, pi / (w - pl)], '', 2);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'geotech',
        patternId: 'geo_atterberg_uscs',
        patternFa: 'حدود اتربرگ (PI، LI) و طبقه‌بندی USCS',
        patternEn: 'Atterberg Limits (PI, LI) & USCS Classification',
        difficulty: 1,
        lessonId: 'f3_classification',
        promptFa: `خاک ریزدانه‌ای دارای $LL = ${ll}\\%$، $PL = ${pl}\\%$ و رطوبت طبیعی $w = ${w}\\%$ است. شاخص روانی ($LI$) آن چقدر است؟`,
        promptEn: `A fine-grained soil has $LL = ${ll}\\%$, $PL = ${pl}\\%$, and natural water content $w = ${w}\\%$. Find its liquidity index $LI$.`,
        ...opts,
        solutionFa: `$PI = LL - PL = ${ll} - ${pl} = ${pi}\\%$ و $LI = \\frac{w - PL}{PI} = \\frac{${w} - ${pl}}{${pi}} = ${fmt(li, 2)}$.`,
        solutionEn: `$PI = ${pi}\\%$, $LI = (w - PL)/PI = ${fmt(li, 2)}$.`,
        examTipFa: 'اگر $LI > 1$ باشد خاک حساس و در صورت برهم‌خوردگی مثل مایع رفتار می‌کند.',
        examTipEn: '$LI > 1$ indicates sensitive clay that flows when remolded.',
      }));
    } else {
      const allCls: Array<[string, string]> = [
        ['CH (رس با خمیری زیاد)', 'CH (High-plasticity clay)'],
        ['CL (رس با خمیری کم)', 'CL (Low-plasticity clay)'],
        ['MH (لای با خمیری زیاد)', 'MH (High-plasticity silt)'],
        ['ML (لای با خمیری کم)', 'ML (Low-plasticity silt)'],
      ];
      const dist = allCls.filter((c) => c[0] !== clsFa);
      const opts = buildShuffledOptions(id, [clsFa, clsEn], [dist[0], dist[1], dist[2]]);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'geotech',
        patternId: 'geo_atterberg_uscs',
        patternFa: 'حدود اتربرگ (PI، LI) و طبقه‌بندی USCS',
        patternEn: 'Atterberg Limits (PI, LI) & USCS Classification',
        difficulty: 1,
        lessonId: 'f3_classification',
        promptFa: `خاکی با ${f200} درصد ردشده از الک شماره ۲۰۰ دارای $LL = ${ll}\\%$ و $PL = ${pl}\\%$ است. طبق سیستم متحد (USCS) نام این خاک چیست؟`,
        promptEn: `A soil with ${f200}% passing sieve #200 has $LL = ${ll}\\%$ and $PL = ${pl}\\%$. What is its USCS symbol?`,
        ...opts,
        solutionFa: `$PI = ${ll} - ${pl} = ${pi}\\%$ و خط A برابر $PI_A = 0.73(${ll}-20) = ${fmt(piA, 2)}\\%$. چون $PI ${pi >= piA ? '>' : '<'} PI_A$ و $LL ${ll >= 50 ? '\\ge' : '<'} 50$، خاک ${clsFa} است.`,
        solutionEn: `$PI = ${pi}\\%$, $A$-line $= ${fmt(piA, 2)}\\%$, and $LL ${ll >= 50 ? '\\ge' : '<'} 50$ gives ${clsEn}.`,
        examTipFa: 'مرز $H$ و $L$ عدد $LL=50$ و مرز $C$ و $M$ خط $PI = 0.73(LL-20)$ است.',
        examTipEn: '$LL=50$ separates H/L; the A-line $PI=0.73(LL-20)$ separates C/M.',
      }));
    }
  });

  // 4. Stratified soil equivalent permeability k_h and k_v (10)
  const permCases: Array<[number, number, number, number]> = [
    [2, 2, 4, 1], [3, 1, 9, 1], [2, 4, 6, 2], [4, 2, 8, 2], [1, 3, 6, 2],
    [3, 3, 5, 1], [2, 2, 8, 2], [4, 4, 9, 3], [1, 2, 4, 1], [3, 2, 6, 3],
  ];
  permCases.forEach(([h1, h2, k1, k2], idx) => {
    const id = nextId();
    const kh = (h1 * k1 + h2 * k2) / (h1 + h2);
    const kv = (h1 + h2) / (h1 / k1 + h2 / k2);
    const askRatio = idx % 2 === 1;
    const ans = askRatio ? kh / kv : kv;
    const opts = askRatio
      ? buildNumericOptions(id, ans, [kv / kh, (k1 + k2) / (2 * Math.sqrt(k1 * k2)), k1 / k2], '', 2)
      : buildNumericOptions(id, ans, [kh, (k1 + k2) / 2, Math.sqrt(k1 * k2)], '\\times 10^{-4}\\,\\text{cm/s}', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_stratified_permeability',
      patternFa: 'نفوذپذیری معادل لایه‌ای ($k_h$ و $k_v$)',
      patternEn: 'Equivalent Permeability of Layered Soils ($k_h$ & $k_v$)',
      difficulty: 2,
      lessonId: 'f3_seepage',
      promptFa: askRatio
        ? `خاکی متشکل از دو لایه افقی با ضخامت‌های $H_1 = ${h1}\\,\\text{m}$ ($k_1 = ${k1}\\times 10^{-4}$) و $H_2 = ${h2}\\,\\text{m}$ ($k_2 = ${k2}\\times 10^{-4}\\,\\text{cm/s}$) است. نسبت نفوذپذیری افقی به قائم ($k_h / k_v$) چقدر است؟`
        : `دو لایه افقی با ضخامت $H_1 = ${h1}\\,\\text{m}$ ($k_1 = ${k1}\\times 10^{-4}\\,\\text{cm/s}$) و $H_2 = ${h2}\\,\\text{m}$ ($k_2 = ${k2}\\times 10^{-4}\\,\\text{cm/s}$) روی هم قرار دارند. نفوذپذیری معادل عمود بر لایه‌بندی ($k_v$) چقدر است؟`,
      promptEn: askRatio
        ? `Two horizontal soil layers have $H_1=${h1}\\,\\text{m}, k_1=${k1}\\times 10^{-4}$ and $H_2=${h2}\\,\\text{m}, k_2=${k2}\\times 10^{-4}\\,\\text{cm/s}$. Find the ratio $k_h/k_v$.`
        : `Two horizontal layers have $H_1=${h1}\\,\\text{m}, k_1=${k1}\\times 10^{-4}$ and $H_2=${h2}\\,\\text{m}, k_2=${k2}\\times 10^{-4}\\,\\text{cm/s}$. Find equivalent vertical permeability $k_v$.`,
      ...opts,
      solutionFa: `$k_h = \\frac{${h1}(${k1})+${h2}(${k2})}{${h1 + h2}} = ${fmt(kh, 2)}\\times 10^{-4}$ و $k_v = \\frac{${h1 + h2}}{\\frac{${h1}}{${k1}}+\\frac{${h2}}{${k2}}} = ${fmt(kv, 2)}\\times 10^{-4}$.${askRatio ? ` نسبت $k_h/k_v = ${fmt(ans, 2)}$.` : ''}`,
      solutionEn: `$k_h = ${fmt(kh, 2)}\\times 10^{-4}$, $k_v = ${fmt(kv, 2)}\\times 10^{-4}$.${askRatio ? ` Ratio $k_h/k_v = ${fmt(ans, 2)}$.` : ''}`,
      examTipFa: 'همیشه $k_h \\ge k_v$ است؛ لایه کم‌نفوذتر کنترل‌کننده $k_v$ و لایه پرنفوذتر کنترل‌کننده $k_h$ است.',
      examTipEn: 'Always $k_h \\ge k_v$; low-$k$ controls $k_v$, high-$k$ controls $k_h$.',
    }));
  });

  // 5. Flow net seepage Q and piping safety factor i_c (10)
  const flowCases: Array<[number, number, number, number, number]> = [
    [4, 10, 6, 5, 1.0], [3, 9, 9, 6, 0.95], [5, 12, 8, 4, 1.05], [4, 8, 5, 4, 1.0],
    [6, 12, 10, 5, 0.9], [3, 12, 8, 4, 1.0], [5, 10, 7, 6, 1.1], [4, 12, 9, 3, 1.0],
    [3, 8, 6, 4, 0.96], [5, 15, 12, 6, 1.0],
  ];
  flowCases.forEach(([Nf, Nd, H, kVal, ic], idx) => {
    const id = nextId();
    const askPiping = idx % 2 === 1;
    const dL = 1.5;
    if (askPiping) {
      const iExit = H / (Nd * dL);
      const fs = ic / iExit;
      const opts = buildNumericOptions(id, fs, [iExit / ic, (ic * Nd) / H, fs * 0.5], '', 2);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'geotech',
        patternId: 'geo_flownet_piping',
        patternFa: 'شبکه جریان (دبی نشت و ضریب اطمینان جوشش)',
        patternEn: 'Flow Nets (Seepage Discharge & Piping Factor of Safety)',
        difficulty: 2,
        lessonId: 'f3_seepage',
        promptFa: `در شبکه جریان زیر یک سد با اختلاف بار آبی $H = ${H}\\,\\text{m}$، تعداد افت پتانسیل $N_d = ${Nd}$ و طول آخرین خانه خروجی $\\Delta L = ${dL}\\,\\text{m}$ است. اگر $i_c = ${ic}$ باشد، ضریب اطمینان در برابر جوشش (رگاب) چقدر است؟`,
        promptEn: `In a flow net with head loss $H = ${H}\\,\\text{m}$, $N_d = ${Nd}$, exit element length $\\Delta L = ${dL}\\,\\text{m}$, and $i_c = ${ic}$, find the factor of safety against piping.`,
        ...opts,
        solutionFa: `گرادیان خروجی $i_{\\text{exit}} = \\frac{H}{N_d \\Delta L} = \\frac{${H}}{${Nd}\\times ${dL}} = ${fmt(iExit, 3)}$ و $FS = \\frac{i_c}{i_{\\text{exit}}} = ${fmt(fs, 2)}$.`,
        solutionEn: `$i_{\\text{exit}} = H/(N_d \\Delta L) = ${fmt(iExit, 3)}$ and $FS = i_c/i_{\\text{exit}} = ${fmt(fs, 2)}$.`,
        examTipFa: 'گرادیان بحرانی $i_c = \\frac{G_s - 1}{1 + e} \\approx 1$ است و در حالت ناهمسان‌گرد ابعاد افقی در $\\sqrt{k_v/k_h}$ ضرب می‌شوند.',
        examTipEn: 'Critical gradient $i_c = (G_s-1)/(1+e)$; anisotropic soils scale $x$ by $\\sqrt{k_v/k_h}$.',
      }));
    } else {
      const qDay = kVal * 1e-5 * H * (Nf / Nd) * 86400; // m^3/day/m
      const opts = buildNumericOptions(id, qDay, [qDay * (Nd / Nf), qDay / 2, qDay * 2], 'm^3/day/m', 2);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'geotech',
        patternId: 'geo_flownet_piping',
        patternFa: 'شبکه جریان (دبی نشت و ضریب اطمینان جوشش)',
        patternEn: 'Flow Nets (Seepage Discharge & Piping Factor of Safety)',
        difficulty: 2,
        lessonId: 'f3_seepage',
        promptFa: `در شبکه جریان یک سد خاکی با $k = ${kVal}\\times 10^{-5}\\,\\text{m/s}$، $H = ${H}\\,\\text{m}$، $N_f = ${Nf}$ و $N_d = ${Nd}$، دبی نشت در واحد طول سد بر حسب $\\text{m}^3/\\text{day}/\\text{m}$ چقدر است؟`,
        promptEn: `A flow net has $k = ${kVal}\\times 10^{-5}\\,\\text{m/s}$, $H = ${H}\\,\\text{m}$, $N_f = ${Nf}$, and $N_d = ${Nd}$. Find seepage per unit length in $\\text{m}^3/\\text{day}/\\text{m}$.`,
        ...opts,
        solutionFa: `$q = k H \\frac{N_f}{N_d} = ${kVal}\\times 10^{-5}\\times ${H}\\times \\frac{${Nf}}{${Nd}}\\times 86400 = ${fmt(qDay, 2)}\\,\\text{m}^3/\\text{day}/\\text{m}$.`,
        solutionEn: `$q = k H (N_f/N_d) \\times 86400 = ${fmt(qDay, 2)}\\,\\text{m}^3/\\text{day}/\\text{m}$.`,
        examTipFa: 'هر شبانه‌روز $86400$ ثانیه است؛ نسبت $N_f/N_d$ را اشتباه برعکس نگذارید.',
        examTipEn: 'Multiply $\\text{m}^3/\\text{s}$ by $86400$ for daily seepage.',
      }));
    }
  });

  // 6. Effective stress profile with water table & capillary rise (10)
  const effCases: Array<[number, number, number, number]> = [
    [2, 4, 17, 20], [3, 5, 16, 19], [1, 6, 18, 20], [2, 3, 17, 21], [4, 4, 16, 20],
    [2, 5, 18, 20], [3, 3, 17, 19], [1, 4, 16, 20], [3, 6, 17, 20], [2, 6, 18, 21],
  ];
  effCases.forEach(([z1, z2, gDry, gSat]) => {
    const id = nextId();
    const sigma = z1 * gDry + z2 * gSat;
    const u = z2 * 10;
    const sigmaP = sigma - u;
    const opts = buildNumericOptions(id, sigmaP, [sigma, sigmaP + z1 * 10, (z1 + z2) * (gSat - 10)], 'kPa', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_effective_stress',
      patternFa: 'تنش مؤثر قائم با سطح آب زیرزمینی',
      patternEn: 'Vertical Effective Stress Profile',
      difficulty: 1,
      lessonId: 'f3_effective_stress',
      promptFa: `سطح آب زیرزمینی در عمق $${z1}\\,\\text{m}$ قرار دارد. وزن مخصوص خاک بالای آب $\\gamma = ${gDry}\\,\\text{kN/m}^3$ و زیر آب $\\gamma_{\\text{sat}} = ${gSat}\\,\\text{kN/m}^3$ است. تنش مؤثر قائم در عمق $${z1 + z2}\\,\\text{m}$ چند کیلوپاسکال است؟ ($\\gamma_w = 10\\,\\text{kN/m}^3$)`,
      promptEn: `Water table is at depth $${z1}\\,\\text{m}$. Above WT $\\gamma = ${gDry}\\,\\text{kN/m}^3$, below WT $\\gamma_{\\text{sat}} = ${gSat}\\,\\text{kN/m}^3$. Find vertical effective stress at depth $${z1 + z2}\\,\\text{m}$ ($\\gamma_w = 10$).`,
      ...opts,
      solutionFa: `$\\sigma' = ${z1}(${gDry}) + ${z2}(${gSat} - 10) = ${z1 * gDry} + ${z2 * (gSat - 10)} = ${fmt(sigmaP, 1)}\\,\\text{kPa}$.`,
      solutionEn: `$\\sigma' = ${z1}(${gDry}) + ${z2}(${gSat}-10) = ${fmt(sigmaP, 1)}\\,\\text{kPa}$.`,
      examTipFa: 'تنش مؤثر زیر سطح آب زیرزمینی با وزن مخصوص غوطه‌ور $\\gamma\' = \\gamma_{\\text{sat}} - \\gamma_w$ افزایش می‌یابد.',
      examTipEn: 'Use buoyant unit weight $\\gamma\' = \\gamma_{\\text{sat}} - \\gamma_w$ below the water table.',
    }));
  });

  // 7. Seepage effect on effective stress (upward vs downward) (10)
  const seepStressCases: Array<[number, number, number, boolean]> = [
    [4, 20, 0.4, true], [5, 19, 0.3, false], [6, 20, 0.5, true], [3, 21, 0.4, false],
    [4, 19, 0.6, true], [5, 20, 0.2, false], [3, 20, 0.5, true], [6, 19, 0.25, false],
    [4, 21, 0.35, true], [5, 20, 0.45, true],
  ];
  seepStressCases.forEach(([z, gSat, i, upward]) => {
    const id = nextId();
    const gp = gSat - 10;
    const sigmaP = upward ? z * (gp - i * 10) : z * (gp + i * 10);
    const opposite = upward ? z * (gp + i * 10) : z * (gp - i * 10);
    const opts = buildNumericOptions(id, sigmaP, [opposite, z * gp, z * gSat], 'kPa', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_seepage_effective_stress',
      patternFa: 'تغییر تنش مؤثر در اثر جریان نشت رو به بالا یا پایین',
      patternEn: 'Effective Stress Under Upward/Downward Seepage',
      difficulty: 2,
      lessonId: 'f3_effective_stress',
      promptFa: `در یک لایه ماسه اشباع با $\\gamma_{\\text{sat}} = ${gSat}\\,\\text{kN/m}^3$، جریان نشت ${upward ? 'رو به بالا' : 'رو به پایین'} با گرادیان هیدرولیکی $i = ${i}$ برقرار است. تنش مؤثر در عمق $${z}\\,\\text{m}$ از سطح ماسه چقدر است؟ ($\\gamma_w = 10\\,\\text{kN/m}^3$)`,
      promptEn: `A saturated sand ($\\gamma_{\\text{sat}} = ${gSat}\\,\\text{kN/m}^3$) experiences ${upward ? 'upward' : 'downward'} seepage with hydraulic gradient $i = ${i}$. Find effective stress at depth $${z}\\,\\text{m}$ ($\\gamma_w=10$).`,
      ...opts,
      solutionFa: `نیروی نشت در واحد حجم $i\\gamma_w = ${i}\\times 10 = ${fmt(i * 10, 1)}$ است. در جریان ${upward ? 'رو به بالا تنش مؤثر کاهش' : 'رو به پایین تنش مؤثر افزایش'} می‌یابد: $\\sigma' = z(\\gamma' ${upward ? '-' : '+'} i\\gamma_w) = ${z}(${gp} ${upward ? '-' : '+'} ${fmt(i * 10, 1)}) = ${fmt(sigmaP, 1)}\\,\\text{kPa}$.`,
      solutionEn: `$\\sigma' = z(\\gamma' ${upward ? '-' : '+'} i\\gamma_w) = ${fmt(sigmaP, 1)}\\,\\text{kPa}$.`,
      examTipFa: 'نشت رو به بالا تنش مؤثر را به اندازه $i\\gamma_w z$ کم و نشت رو به پایین اضافه می‌کند.',
      examTipEn: 'Upward seepage reduces $\\sigma\'$ by $i\\gamma_w z$; downward seepage increases it.',
    }));
  });

  // 8. 2:1 stress distribution under rectangular footing (10)
  const distCases: Array<[number, number, number, number]> = [
    [2, 3, 600, 2], [2, 4, 800, 2], [3, 4, 1200, 3], [2, 2, 400, 2], [3, 5, 1500, 1],
    [4, 4, 1600, 4], [2, 5, 1000, 3], [3, 3, 900, 3], [2, 6, 1200, 2], [4, 6, 2400, 2],
  ];
  distCases.forEach(([B, L, P, z]) => {
    const id = nextId();
    const dSigma = P / ((B + z) * (L + z));
    const opts = buildNumericOptions(id, dSigma, [
      P / (B * L),
      P / ((B + 2 * z) * (L + 2 * z)),
      P / ((B + 0.5 * z) * (L + 0.5 * z)),
    ], 'kPa', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_stress_2to1',
      patternFa: 'توزیع تنش در خاک به روش تقریبی ۲ به ۱',
      patternEn: '2:1 Approximate Stress Distribution Method',
      difficulty: 1,
      lessonId: 'f3_effective_stress',
      promptFa: `پی مستطیلی به ابعاد $${B}\\,\\text{m} \\times ${L}\\,\\text{m}$ بار قائم $P = ${P}\\,\\text{kN}$ را به خاک منتقل می‌کند. به روش توزیع ۲ به ۱، افزایش تنش قائم در عمق $z = ${z}\\,\\text{m}$ زیر کف پی چقدر است؟`,
      promptEn: `A $${B}\\,\\text{m} \\times ${L}\\,\\text{m}$ footing carries $P = ${P}\\,\\text{kN}$. Using the 2:1 method, find the vertical stress increase at depth $z = ${z}\\,\\text{m}$.`,
      ...opts,
      solutionFa: `$\\Delta\\sigma = \\frac{P}{(B+z)(L+z)} = \\frac{${P}}{(${B}+${z})(${L}+${z})} = ${fmt(dSigma, 2)}\\,\\text{kPa}$.`,
      solutionEn: `$\\Delta\\sigma = \\frac{P}{(B+z)(L+z)} = ${fmt(dSigma, 2)}\\,\\text{kPa}$.`,
      examTipFa: 'در روش ۲:۱، هر بعد به اندازه $2\\times (z/2) = z$ افزایش می‌یابد نه $2z$!',
      examTipEn: 'Each footing dimension grows by $z$ (i.e. $z/2$ on each side), not $2z$.',
    }));
  });

  // 9. Terzaghi consolidation settlement (NC & OC) (10)
  const consCases: Array<[number, number, number, number, number]> = [
    [4, 1.0, 0.3, 100, 100], [5, 0.8, 0.36, 80, 80], [3, 0.9, 0.28, 50, 150],
    [6, 1.0, 0.4, 100, 300], [4, 0.6, 0.32, 60, 180], [5, 1.0, 0.3, 120, 120],
    [3, 0.8, 0.27, 90, 270], [4, 0.9, 0.38, 100, 100], [6, 1.1, 0.42, 75, 225],
    [5, 0.7, 0.34, 50, 150],
  ];
  consCases.forEach(([H, e0, Cc, s0, ds]) => {
    const id = nextId();
    const scMm = ((Cc * H * 1000) / (1 + e0)) * Math.log10((s0 + ds) / s0);
    const opts = buildNumericOptions(id, scMm, [
      ((Cc * H * 1000) / e0) * Math.log10((s0 + ds) / s0),
      scMm * 2.3026,
      scMm * 0.5,
    ], 'mm', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_consolidation_settlement',
      patternFa: 'نشست تحکیمی نهایی خاک رس عادی‌تحکیم‌یافته (NC)',
      patternEn: 'Primary Consolidation Settlement (NC Clay)',
      difficulty: 2,
      lessonId: 'f3_consolidation',
      promptFa: `لایه رس عادی‌تحکیم‌یافته به ضخامت $H = ${H}\\,\\text{m}$ دارای $e_0 = ${e0}$ و $C_c = ${Cc}$ است. اگر تنش مؤثر میانی از $${s0}\\,\\text{kPa}$ به $${s0 + ds}\\,\\text{kPa}$ افزایش یابد، نشست تحکیمی نهایی چند میلی‌متر است؟`,
      promptEn: `An NC clay layer ($H = ${H}\\,\\text{m}$, $e_0 = ${e0}$, $C_c = ${Cc}$) experiences an effective stress increase from $${s0}$ to $${s0 + ds}\\,\\text{kPa}$. Find ultimate consolidation settlement (mm).`,
      ...opts,
      solutionFa: `$S_c = \\frac{C_c H}{1+e_0}\\log_{10}\\left(\\frac{\\sigma'_0+\\Delta\\sigma}{\\sigma'_0}\\right) = \\frac{${Cc}\\times ${H * 1000}}{1+${e0}}\\log_{10}\\left(${fmt((s0 + ds) / s0, 2)}\\right) = ${fmt(scMm, 1)}\\,\\text{mm}$.`,
      solutionEn: `$S_c = \\frac{C_c H}{1+e_0}\\log_{10}(${fmt((s0 + ds) / s0, 2)}) = ${fmt(scMm, 1)}\\,\\text{mm}$.`,
      examTipFa: 'مطمئن شوید از لگاریتم مبنای ۱۰ ($\\log_{10}$) استفاده می‌کنید و مخرج $1+e_0$ است.',
      examTipEn: 'Always use base-10 logarithm and divide by $1 + e_0$.',
    }));
  });

  // 10. Time rate of consolidation (single vs double drainage, H_dr^2 scaling) (10)
  const timeCases: Array<[number, number, number, number]> = [
    [2, 6, 4, 2], [1, 4, 2, 1], [3, 6, 2, 2], [2, 8, 4, 1], [1.5, 6, 3, 2],
    [2, 4, 2, 1], [4, 8, 4, 2], [1, 5, 2.5, 2], [2.5, 5, 5, 1], [3, 9, 3, 2],
  ];
  timeCases.forEach(([t1, H1, H2, drainFactor]) => {
    const id = nextId();
    // Layer 1 is double drained (Hdr1 = H1/2), Layer 2 has drainFactor (1=single Hdr2=H2, 2=double Hdr2=H2/2)
    const Hdr1 = H1 / 2;
    const Hdr2 = H2 / drainFactor;
    const t2 = t1 * Math.pow(Hdr2 / Hdr1, 2);
    const opts = buildNumericOptions(id, t2, [
      t1 * (Hdr2 / Hdr1),
      t1 * Math.pow(H2 / H1, 2),
      t2 * 4,
    ], '\\text{سال}', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_consolidation_time_rate',
      patternFa: 'سرعت تحکیم و مقیاس‌گذاری مسیر زهکشی ($t \\propto H_{dr}^2$)',
      patternEn: 'Time Rate of Consolidation ($t \\propto H_{dr}^2$)',
      difficulty: 2,
      lessonId: 'f3_consolidation',
      promptFa: `لایه رسی به ضخامت $${H1}\\,\\text{m}$ با زهکشی دوطرفه در مدت $${t1}$ سال به ۵۰٪ تحکیم می‌رسد. لایه مشابهی به ضخامت $${H2}\\,\\text{m}$ با زهکشی ${drainFactor === 2 ? 'دوطرفه' : 'یک‌طرفه'} در چه مدتی به ۵۰٪ تحکیم می‌رسد؟`,
      promptEn: `A doubly drained clay layer ($H_1 = ${H1}\\,\\text{m}$) reaches 50% consolidation in $${t1}$ years. How long does a similar layer ($H_2 = ${H2}\\,\\text{m}$) with ${drainFactor === 2 ? 'double' : 'single'} drainage take for 50% consolidation?`,
      ...opts,
      solutionFa: `در درجه تحکیم یکسان ($T_v$ و $c_v$ برابر)، $\\frac{t_2}{t_1} = \\left(\\frac{H_{dr2}}{H_{dr1}}\\right)^2 = \\left(\\frac{${fmt(Hdr2, 2)}}{${fmt(Hdr1, 2)}}\\right)^2 \\Rightarrow t_2 = ${fmt(t2, 2)}$ سال.`,
      solutionEn: `$t_2 = t_1 (H_{dr2}/H_{dr1})^2 = ${t1}(${fmt(Hdr2, 2)}/${fmt(Hdr1, 2)})^2 = ${fmt(t2, 2)}$ years.`,
      examTipFa: 'تبدیل زهکشی دوطرفه به یک‌طرفه طول مسیر زهکشی را ۲ برابر و زمان تحکیم را ۴ برابر می‌کند.',
      examTipEn: 'Single vs double drainage doubles $H_{dr}$ and quadruples consolidation time.',
    }));
  });

  // 11. Consolidation U% < 60% shortcut (Tv = pi/4 * U^2) (10)
  const tvCases: Array<[number, number]> = [
    [20, 40], [25, 50], [15, 45], [30, 60], [10, 30],
    [20, 60], [15, 30], [25, 40], [12, 36], [18, 54],
  ];
  tvCases.forEach(([u1, u2]) => {
    const id = nextId();
    const ratio = Math.pow(u2 / u1, 2);
    const opts = buildNumericOptions(id, ratio, [u2 / u1, Math.pow(u2 / u1, 1.5), (u2 / u1) * 2], '', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_consolidation_tv_ratio',
      patternFa: 'نسبت زمان تحکیم در محدوده $U \\le 60\\%$ ($T_v \\propto U^2$)',
      patternEn: 'Consolidation Time Ratio for $U \\le 60\\%$ ($T_v \\propto U^2$)',
      difficulty: 1,
      lessonId: 'f3_consolidation',
      promptFa: `نسبت زمان لازم برای رسیدن به تحکیم $${u2}\\%$ به زمان لازم برای رسیدن به تحکیم $${u1}\\%$ در یک لایه رس همگن چقدر است؟`,
      promptEn: `What is the ratio of time required to reach $${u2}\\%$ consolidation to that for $${u1}\\%$ consolidation?`,
      ...opts,
      solutionFa: `برای $U \\le 60\\%$ رابطه $T_v = \\frac{\\pi}{4}U^2$ برقرار است؛ پس $\\frac{t_2}{t_1} = \\left(\\frac{${u2}}{${u1}}\\right)^2 = ${fmt(ratio, 2)}$.`,
      solutionEn: `For $U \\le 60\\%$, $T_v = \\frac{\\pi}{4}U^2$, so $t_2/t_1 = (${u2}/${u1})^2 = ${fmt(ratio, 2)}$.`,
      examTipFa: 'این نسبت تا $U = 60\\%$ دقیق است و یکی از سریع‌ترین تست‌های کنکور ژئوتکنیک است.',
      examTipEn: '$t_2/t_1 = (U_2/U_1)^2$ is exact up to $U = 60\\%$.',
    }));
  });

  // 12. Mohr-Coulomb principal stress at failure (10)
  const mcCases: Array<[number, number, number]> = [
    [100, 30, 0], [100, 30, 20], [50, 30, 10], [80, 30, 15], [120, 30, 0],
    [100, 0, 40], [60, 0, 35], [150, 30, 10], [40, 30, 25], [200, 30, 0],
  ];
  mcCases.forEach(([s3, phi, c]) => {
    const id = nextId();
    const rad = (phi * Math.PI) / 180;
    const kp = Math.pow(Math.tan(Math.PI / 4 + rad / 2), 2);
    const s1 = s3 * kp + 2 * c * Math.sqrt(kp);
    const opts = buildNumericOptions(id, s1, [
      s3 * kp + 2 * c,
      s3 / kp + 2 * c * Math.sqrt(kp),
      s3 * kp + c * Math.sqrt(kp),
    ], 'kPa', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_mohr_coulomb_failure',
      patternFa: 'معیار گسیختگی موهر–کولمب و تنش اصلی حداکثر در گسیختگی',
      patternEn: 'Mohr-Coulomb Principal Failure Stress',
      difficulty: 2,
      lessonId: 'f3_shear_strength',
      promptFa: `در آزمایش سه‌محوری روی خاکی با $c' = ${c}\\,\\text{kPa}$ و $\\phi' = ${phi}^\\circ$، تنش همه‌جانبه مؤثر $\\sigma'_3 = ${s3}\\,\\text{kPa}$ است. تنش اصلی ماکزیمم در لحظه گسیختگی ($\\sigma'_{1f}$) چقدر است؟`,
      promptEn: `In a triaxial test on soil with $c' = ${c}\\,\\text{kPa}$ and $\\phi' = ${phi}^\\circ$ under $\\sigma'_3 = ${s3}\\,\\text{kPa}$, find $\\sigma'_{1f}$ at failure.`,
      ...opts,
      solutionFa: `$N_\\phi = \\tan^2(45+\\frac{${phi}}{2}) = ${fmt(kp, 2)}$. پس $\\sigma'_{1f} = \\sigma'_3 N_\\phi + 2c'\\sqrt{N_\\phi} = ${s3}(${fmt(kp, 2)}) + 2(${c})(${fmt(Math.sqrt(kp), 2)}) = ${fmt(s1, 1)}\\,\\text{kPa}$.`,
      solutionEn: `$N_\\phi = ${fmt(kp, 2)}$, so $\\sigma'_{1f} = \\sigma'_3 N_\\phi + 2c'\\sqrt{N_\\phi} = ${fmt(s1, 1)}\\,\\text{kPa}$.`,
      examTipFa: 'برای $\\phi = 30^\\circ$ همیشه $N_\\phi = 3$ و $\\sqrt{N_\\phi} = \\sqrt{3} \\approx 1.732$ را حفظ باشید.',
      examTipEn: 'Memorize $\\phi = 30^\\circ \\Rightarrow N_\\phi = 3$ and $\\sqrt{N_\\phi} = \\sqrt{3}$.',
    }));
  });

  // 13. Skempton pore pressure parameters A & B (10)
  const skemptonCases: Array<[number, number, number, number]> = [
    [1.0, 0.5, 100, 120], [1.0, 0.75, 80, 100], [1.0, 0.25, 120, 160], [0.9, 0.6, 100, 150],
    [1.0, -0.2, 100, 150], [0.8, 0.5, 50, 100], [1.0, 0.4, 150, 200], [1.0, 0.8, 60, 100],
    [0.95, 0.5, 80, 120], [1.0, -0.1, 120, 200],
  ];
  skemptonCases.forEach(([B, A, ds3, dsd]) => {
    const id = nextId();
    const du = B * (ds3 + A * dsd);
    const opts = buildNumericOptions(id, du, [
      B * ds3 + A * dsd,
      B * (ds3 + dsd),
      A * (ds3 + B * dsd),
    ], 'kPa', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_skempton_pore_pressure',
      patternFa: 'ضرایب فشار آب حفره‌ای اسکمپتون ($A$ و $B$)',
      patternEn: 'Skempton Pore Pressure Parameters ($A$ & $B$)',
      difficulty: 2,
      lessonId: 'f3_shear_strength',
      promptFa: `در آزمایش سه‌محوری زهکشی‌نشده روی نمونه خاکی با ضرایب اسکمپتون $B = ${B}$ و $A = ${A}$، تنش همه‌جانبه به اندازه $\\Delta\\sigma_3 = ${ds3}\\,\\text{kPa}$ و سپس تنش انحرافی به اندازه $\\Delta\\sigma_d = ${dsd}\\,\\text{kPa}$ افزایش می‌یابد. افزایش کل فشار آب حفره‌ای ($\\Delta u$) چقدر است؟`,
      promptEn: `In an undrained triaxial test ($B=${B}$, $A=${A}$), cell pressure increases by $\\Delta\\sigma_3=${ds3}\\,\\text{kPa}$ and deviator stress by $\\Delta\\sigma_d=${dsd}\\,\\text{kPa}$. Find total $\\Delta u$.`,
      ...opts,
      solutionFa: `$\\Delta u = B[\\Delta\\sigma_3 + A(\\Delta\\sigma_1 - \\Delta\\sigma_3)] = ${B}[${ds3} + (${A})(${dsd})] = ${fmt(du, 1)}\\,\\text{kPa}$.`,
      solutionEn: `$\\Delta u = B(\\Delta\\sigma_3 + A\\Delta\\sigma_d) = ${fmt(du, 1)}\\,\\text{kPa}$.`,
      examTipFa: 'در رس‌های به‌شدت پیش‌تحکیم‌یافته (OCR بالا)، ضریب $A$ می‌تواند منفی شود (انبساط و مکش حفره‌ای).',
      examTipEn: 'Heavily overconsolidated clays exhibit negative $A$ due to dilation.',
    }));
  });

  // 14. Rankine active/passive lateral pressure & tension crack depth (10)
  const rankineCases: Array<[number, number, number, number]> = [
    [18, 30, 18, 6], [20, 30, 20, 5], [16, 0, 24, 4], [18, 0, 18, 5], [20, 30, 10, 6],
    [19, 30, 19, 4], [17, 0, 34, 6], [20, 0, 30, 5], [18, 30, 9, 5], [16, 30, 16, 4],
  ];
  rankineCases.forEach(([gamma, phi, c, H], idx) => {
    const id = nextId();
    const rad = (phi * Math.PI) / 180;
    const ka = Math.pow(Math.tan(Math.PI / 4 - rad / 2), 2);
    const zc = (2 * c) / (gamma * Math.sqrt(ka));
    const askHc = idx % 2 === 1;
    const ans = askHc ? 2 * zc : zc;
    const opts = buildNumericOptions(id, ans, [
      askHc ? zc : 2 * zc,
      (2 * c) / (gamma * ka),
      (c * Math.sqrt(ka)) / gamma,
    ], 'm', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_rankine_tension_crack',
      patternFa: 'فشار جانبی رانکین، عمق ترک کششی ($z_c$) و ارتفاع بحرانی ($H_c$)',
      patternEn: 'Rankine Tension Crack Depth ($z_c$) & Critical Height ($H_c$)',
      difficulty: 2,
      lessonId: 'f3_lateral_pressure',
      promptFa: `خاکریز چسبنده پشت دیوار حائل دارای $\\gamma = ${gamma}\\,\\text{kN/m}^3$، $c = ${c}\\,\\text{kPa}$ و $\\phi = ${phi}^\\circ$ است. ${askHc ? 'حداکثر ارتفاع گودبرداری قائم بدون مهار ($H_c$)' : 'عمق ترک کششی ($z_c$)'} طبق نظریه رانکین چند متر است؟ (ارتفاع دیوار $H=${H}\\,\\text{m}$)`,
      promptEn: `A cohesive soil has $\\gamma=${gamma}\\,\\text{kN/m}^3$, $c=${c}\\,\\text{kPa}$, and $\\phi=${phi}^\\circ$. Find Rankine ${askHc ? 'critical unsupported cut height $H_c$' : 'tension crack depth $z_c$'}.`,
      ...opts,
      solutionFa: `$K_a = \\tan^2(45 - \\frac{${phi}}{2}) = ${fmt(ka, 3)}$. عمق ترک کششی $z_c = \\frac{2c}{\\gamma\\sqrt{K_a}} = ${fmt(zc, 2)}\\,\\text{m}$ و ارتفاع بحرانی $H_c = 2z_c = ${fmt(2 * zc, 2)}\\,\\text{m}$.`,
      solutionEn: `$K_a = ${fmt(ka, 3)}$, $z_c = 2c/(\\gamma\\sqrt{K_a}) = ${fmt(zc, 2)}\\,\\text{m}$, $H_c = 2z_c = ${fmt(2 * zc, 2)}\\,\\text{m}$.`,
      examTipFa: 'یادتان باشد $H_c = 2z_c = \\frac{4c}{\\gamma\\sqrt{K_a}}$ است.',
      examTipEn: 'Remember $H_c = 2z_c = 4c/(\\gamma\\sqrt{K_a})$.',
    }));
  });

  // 15. Lateral earth force with uniform surcharge & water table (10)
  const wallForceCases: Array<[number, number, number, number]> = [
    [6, 18, 30, 30], [5, 20, 30, 20], [4, 18, 30, 40], [6, 16, 30, 15], [8, 18, 30, 25],
    [5, 18, 30, 36], [4, 20, 30, 24], [6, 20, 30, 30], [7, 18, 30, 18], [5, 16, 30, 28],
  ];
  wallForceCases.forEach(([H, gamma, phi, q]) => {
    const id = nextId();
    const ka = 1 / 3; // phi=30
    const paSoil = 0.5 * gamma * H * H * ka;
    const paSur = q * H * ka;
    const total = paSoil + paSur;
    const opts = buildNumericOptions(id, total, [paSoil, paSoil + q * H, 0.5 * (gamma * H + q) * H * ka], 'kN/m', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_lateral_surcharge_force',
      patternFa: 'نیروی جانبی کل محرک با سربار گسترده یکنواخت',
      patternEn: 'Total Active Earth Thrust with Uniform Surcharge',
      difficulty: 2,
      lessonId: 'f3_lateral_pressure',
      promptFa: `پشت دیوار حائلی به ارتفاع $H = ${H}\\,\\text{m}$ ماسه‌ای با $\\gamma = ${gamma}\\,\\text{kN/m}^3$ و $\\phi = ${phi}^\\circ$ قرار دارد و سربار یکنواخت $q = ${q}\\,\\text{kPa}$ روی سطح خاک وارد است. نیروی کل فشار جانبی محرک در واحد طول دیوار چقدر است؟`,
      promptEn: `A retaining wall of height $H=${H}\\,\\text{m}$ retains dry sand ($\\gamma=${gamma}\\,\\text{kN/m}^3$, $\\phi=${phi}^\\circ$) with uniform surcharge $q=${q}\\,\\text{kPa}$. Find total active thrust per meter.`,
      ...opts,
      solutionFa: `با $K_a = \\frac{1}{3}$: $P_a = \\frac{1}{2}\\gamma H^2 K_a + q H K_a = ${fmt(paSoil, 1)} + ${fmt(paSur, 1)} = ${fmt(total, 1)}\\,\\text{kN/m}$.`,
      solutionEn: `With $K_a = 1/3$: $P_a = \\frac{1}{2}\\gamma H^2 K_a + qHK_a = ${fmt(total, 1)}\\,\\text{kN/m}$.`,
      examTipFa: 'سربار یکنواخت دیاگرام مستطیلی با مرکز اثر $H/2$ ایجاد می‌کند و خاک دیاگرام مثلثی با مرکز اثر $H/3$.',
      examTipEn: 'Surcharge creates a rectangular diagram (centroid $H/2$); soil creates a triangular one ($H/3$).',
    }));
  });

  // 16. Infinite slope stability (dry & seepage parallel to slope) (10)
  const slopeCases: Array<[number, number, boolean]> = [
    [36, 20, false], [38, 18, true], [35, 22, false], [40, 20, true], [32, 16, false],
    [36, 15, true], [30, 15, false], [42, 21, true], [34, 17, false], [38, 16, true],
  ];
  slopeCases.forEach(([phi, beta, submergedSeep]) => {
    const id = nextId();
    const tPhi = Math.tan((phi * Math.PI) / 180);
    const tBeta = Math.tan((beta * Math.PI) / 180);
    // For seepage parallel to slope at surface, gamma'/gamma_sat = 10/20 = 0.5
    const fs = submergedSeep ? 0.5 * (tPhi / tBeta) : tPhi / tBeta;
    const opts = buildNumericOptions(id, fs, [
      submergedSeep ? tPhi / tBeta : 0.5 * (tPhi / tBeta),
      phi / beta,
      tBeta / tPhi,
    ], '', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_infinite_slope',
      patternFa: 'پایداری شیروانی بی‌نهایت در خاک ماسه‌ای خشک و با نشت موازی شیب',
      patternEn: 'Infinite Slope Stability (Dry vs Parallel Seepage)',
      difficulty: 2,
      lessonId: 'f3_shear_strength',
      promptFa: `شیروانی بی‌نهایتی در ماسه غیرچسبنده با $\\phi' = ${phi}^\\circ$ و زاویه شیب $\\beta = ${beta}^\\circ$ ${submergedSeep ? 'تحت جریان نشت موازی سطح شیب در سطح زمین ($\\gamma_{\\text{sat}}=20,\\,\\gamma_w=10\\,\\text{kN/m}^3$)' : 'در حالت خشک'} قرار دارد. ضریب اطمینان در برابر لغزش چقدر است؟`,
      promptEn: `An infinite cohesionless slope has $\\phi'=${phi}^\\circ$ and inclination $\\beta=${beta}^\\circ$ ${submergedSeep ? 'with steady seepage parallel to the slope at ground surface ($\\gamma_{\\text{sat}}=20, \\gamma_w=10$)' : 'in dry condition'}. Find the factor of safety.`,
      ...opts,
      solutionFa: `${submergedSeep ? 'در حالت نشت موازی سطح شیب: $FS = \\frac{\\gamma\'}{\\gamma_{\\text{sat}}}\\frac{\\tan\\phi\'}{\\tan\\beta} = 0.5\\times\\frac{\\tan ' + phi + '^\\circ}{\\tan ' + beta + '^\\circ} = ' + fmt(fs, 2) + '$' : 'در حالت خشک: $FS = \\frac{\\tan\\phi\'}{\\tan\\beta} = \\frac{\\tan ' + phi + '^\\circ}{\\tan ' + beta + '^\\circ} = ' + fmt(fs, 2) + '$'}.`,
      solutionEn: `$FS = ${submergedSeep ? '(\\gamma\'/\\gamma_{\\text{sat}})' : ''}\\tan\\phi\'/\\tan\\beta = ${fmt(fs, 2)}$.`,
      examTipFa: 'نشت موازی سطح شیب ضریب اطمینان شیروانی ماسه‌ای را تقریباً نصف می‌کند!',
      examTipEn: 'Surface-parallel seepage roughly halves the safety factor of a sand slope.',
    }));
  });

  // 17. Terzaghi bearing capacity of strip/square footing (10)
  const bearCases: Array<[number, number, number, number, boolean]> = [
    [2, 1.5, 18, 20, false], [3, 1.0, 19, 15, true], [2, 2.0, 18, 0, false],
    [2.5, 1.5, 20, 25, true], [1.5, 1.0, 18, 30, false], [3, 2.0, 18, 10, true],
    [2, 1.0, 20, 0, true], [2.5, 2.0, 18, 20, false], [3, 1.5, 19, 0, false],
    [2, 1.5, 17, 25, true],
  ];
  bearCases.forEach(([B, Df, gamma, c, isSquare]) => {
    const id = nextId();
    // Use standard phi=30 Terzaghi factors: Nc=37.2, Nq=22.5, Ngamma=19.7 (or clean textbook 30, 18, 15 -> state them explicitly in stem as Sanjesh does!)
    const Nc = 30;
    const Nq = 18;
    const Ng = 15;
    const qu = (isSquare ? 1.3 : 1.0) * c * Nc + gamma * Df * Nq + (isSquare ? 0.4 : 0.5) * gamma * B * Ng;
    const opts = buildNumericOptions(id, qu, [
      c * Nc + gamma * Df * Nq + 0.5 * gamma * B * Ng + (isSquare ? 100 : -90),
      1.3 * c * Nc + gamma * Df * Nq + 0.5 * gamma * B * Ng,
      qu - gamma * Df,
    ], 'kPa', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_terzaghi_bearing',
      patternFa: 'ظرفیت باربری نهایی ترزاقی (پی نواری و مربعی)',
      patternEn: 'Terzaghi Ultimate Bearing Capacity (Strip & Square Footings)',
      difficulty: 2,
      lessonId: 'f3_bearing',
      promptFa: `پی ${isSquare ? 'مربعی' : 'نواری'} به عرض $B = ${B}\\,\\text{m}$ در عمق $D_f = ${Df}\\,\\text{m}$ روی خاکی با $\\gamma = ${gamma}\\,\\text{kN/m}^3$ و $c = ${c}\\,\\text{kPa}$ قرار دارد. اگر ضرایب ترزاقی $N_c=${Nc}$، $N_q=${Nq}$ و $N_\\gamma=${Ng}$ باشد، ظرفیت باربری نهایی $q_u$ چقدر است؟`,
      promptEn: `A ${isSquare ? 'square' : 'strip'} footing ($B=${B}\\,\\text{m}, D_f=${Df}\\,\\text{m}$) rests on soil ($\\gamma=${gamma}\\,\\text{kN/m}^3, c=${c}\\,\\text{kPa}$). Given $N_c=${Nc}, N_q=${Nq}, N_\\gamma=${Ng}$, find $q_u$.`,
      ...opts,
      solutionFa: `$q_u = ${isSquare ? '1.3' : '1.0'}(${c})(${Nc}) + (${gamma})(${Df})(${Nq}) + ${isSquare ? '0.4' : '0.5'}(${gamma})(${B})(${Ng}) = ${fmt(qu, 1)}\\,\\text{kPa}$.`,
      solutionEn: `$q_u = ${isSquare ? '1.3' : '1'}cN_c + qN_q + ${isSquare ? '0.4' : '0.5'}\\gamma BN_\\gamma = ${fmt(qu, 1)}\\,\\text{kPa}$.`,
      examTipFa: 'در فرمول ترزاقی برای پی مربعی ضریب جمله چسبندگی $1.3$ و ضریب جمله وزن خاک $0.4$ (و پی دایره‌ای $0.3$) است.',
      examTipEn: 'Terzaghi shape factors: strip (1.0, 0.5), square (1.3, 0.4), circular (1.3, 0.3).',
    }));
  });

  // 18. Water table effect on bearing capacity (10)
  const wtBearCases: Array<[number, number, number]> = [
    [2, 1.5, 20], [3, 2.0, 20], [2.5, 1.0, 19], [2, 1.0, 21], [4, 2.0, 20],
    [3, 1.5, 18], [2, 2.0, 20], [3.5, 1.5, 20], [2.5, 1.5, 19], [3, 1.0, 20],
  ];
  wtBearCases.forEach(([B, Df, gSat]) => {
    const id = nextId();
    // Water table rises from deep to ground surface on cohesionless sand (c=0), Nq=20, Ng=20
    const Nq = 20;
    const Ng = 20;
    const gp = gSat - 10;
    const quDry = gSat * Df * Nq + 0.5 * gSat * B * Ng;
    const quWT = gp * Df * Nq + 0.5 * gp * B * Ng;
    const dropPct = ((quDry - quWT) / quDry) * 100;
    const opts = buildNumericOptions(id, dropPct, [50 * (gp / gSat), 25, 75], '\\%', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_bearing_water_table',
      patternFa: 'تأثیر بالا آمدن سطح آب زیرزمینی بر ظرفیت باربری ماسه',
      patternEn: 'Water Table Effect on Bearing Capacity in Sand',
      difficulty: 2,
      lessonId: 'f3_bearing',
      promptFa: `پی نواری روی ماسه‌ای با $\\gamma = \\gamma_{\\text{sat}} = ${gSat}\\,\\text{kN/m}^3$ ($B=${B}\\,\\text{m}, D_f=${Df}\\,\\text{m}$) قرار دارد. اگر سطح آب زیرزمینی از عمق زیاد تا سطح زمین بالا بیاید ($\\gamma_w = 10\\,\\text{kN/m}^3$)، ظرفیت باربری نهایی چند درصد کاهش می‌یابد؟`,
      promptEn: `A strip footing ($B=${B}\\,\\text{m}, D_f=${Df}\\,\\text{m}$) rests on sand with $\\gamma = \\gamma_{\\text{sat}} = ${gSat}\\,\\text{kN/m}^3$. If WT rises from deep to the ground surface ($\\gamma_w=10$), by what percentage does $q_u$ drop?`,
      ...opts,
      solutionFa: `در ماسه ($c=0$) هر دو جمله $qN_q$ و $0.5\\gamma BN_\\gamma$ متناسب با $\\gamma$ هستند. با بالا آمدن آب تا سطح زمین $\\gamma$ به $\\gamma' = ${gp}$ تبدیل می‌شود؛ درصد کاهش $\\frac{${gSat}-${gp}}{${gSat}}\\times 100 = ${fmt(dropPct, 1)}\\%$.`,
      solutionEn: `Both terms scale with $\\gamma \\to \\gamma'=${gp}$, so drop is $(${gSat}-${gp})/${gSat}\\times 100 = ${fmt(dropPct, 1)}\\%$.`,
      examTipFa: 'اگر سطح آب به کف پی برسد فقط جمله سوم نصف می‌شود، ولی اگر به سطح زمین برسد هر دو جمله دوم و سوم نصف می‌شوند!',
      examTipEn: 'WT at footing base halves the $\\gamma B$ term; WT at ground surface halves both terms.',
    }));
  });

  // 19. Eccentric footing: Meyerhof effective width B' = B - 2e & q_max (10)
  const eccCases: Array<[number, number, number, number]> = [
    [3, 4, 1200, 0.3], [2.4, 3, 720, 0.2], [4, 4, 1600, 0.4], [3, 5, 1500, 0.25],
    [2, 3, 600, 0.2], [3.6, 4, 1440, 0.3], [2.5, 4, 1000, 0.25], [3, 3, 900, 0.3],
    [4, 5, 2000, 0.5], [2.8, 3.5, 980, 0.2],
  ];
  eccCases.forEach(([B, L, P, e], idx) => {
    const id = nextId();
    const askMeyerhof = idx % 2 === 1;
    const qMax = (P / (B * L)) * (1 + (6 * e) / B);
    const qEff = P / ((B - 2 * e) * L);
    const ans = askMeyerhof ? qEff : qMax;
    const opts = buildNumericOptions(id, ans, [
      askMeyerhof ? qMax : qEff,
      P / (B * L),
      (P / (B * L)) * (1 - (6 * e) / B),
    ], 'kPa', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_eccentric_footing',
      patternFa: 'پی با بارگذاری خروج از مرکز (تنش حداکثر و عرض مؤثر مایرهوف)',
      patternEn: 'Eccentrically Loaded Footing ($q_{\\max}$ & Meyerhof $B\'$)',
      difficulty: 2,
      lessonId: 'f3_shallow_fdn',
      promptFa: `پی مستطیلی به ابعاد $B = ${B}\\,\\text{m}$ و $L = ${L}\\,\\text{m}$ تحت بار قائم $P = ${P}\\,\\text{kN}$ با خروج از مرکز یک‌طرفه $e_B = ${e}\\,\\text{m}$ است. ${askMeyerhof ? 'تنش یکنواخت معادل به روش عرض مؤثر مایرهوف ($q\'$)' : 'حداکثر تنش تماس در لبه پی ($q_{\\max}$)'} چقدر است؟`,
      promptEn: `A $${B}\\times ${L}\\,\\text{m}$ footing carries $P=${P}\\,\\text{kN}$ with one-way eccentricity $e_B=${e}\\,\\text{m}$. Find ${askMeyerhof ? 'Meyerhof uniform pressure $q\'$' : 'maximum contact pressure $q_{\\max}$'}.`,
      ...opts,
      solutionFa: askMeyerhof
        ? `عرض مؤثر $B' = B - 2e = ${B} - ${fmt(2 * e, 2)} = ${fmt(B - 2 * e, 2)}\\,\\text{m}$ و $q' = \\frac{P}{B'L} = ${fmt(qEff, 1)}\\,\\text{kPa}$.`
        : `چون $e < B/6$: $q_{\\max} = \\frac{P}{BL}(1 + \\frac{6e}{B}) = ${fmt(qMax, 1)}\\,\\text{kPa}$.`,
      solutionEn: askMeyerhof
        ? `$B'=B-2e=${fmt(B - 2 * e, 2)}\\,\\text{m}$, $q'=P/(B'L)=${fmt(qEff, 1)}\\,\\text{kPa}$.`
        : `$q_{\\max} = (P/BL)(1+6e/B) = ${fmt(qMax, 1)}\\,\\text{kPa}$.`,
      examTipFa: 'برای $e > B/6$ کشش در خاک مجاز نیست و باید از $q_{\\max} = \\frac{4P}{3L(B-2e)}$ استفاده کرد.',
      examTipEn: 'When $e > B/6$, lift-off occurs and $q_{\\max} = 4P/[3L(B-2e)]$.',
    }));
  });

  // 20. Retaining wall sliding & overturning stability (10)
  const retCases: Array<[number, number, number, number]> = [
    [360, 120, 0.5, 1.8], [400, 100, 0.45, 2.0], [500, 150, 0.55, 1.6], [300, 90, 0.5, 2.2],
    [450, 140, 0.6, 1.7], [320, 100, 0.5, 1.9], [480, 120, 0.45, 2.1], [350, 110, 0.55, 1.8],
    [420, 130, 0.5, 2.0], [380, 95, 0.4, 1.75],
  ];
  retCases.forEach(([W, Pa, mu, xBar]) => {
    const id = nextId();
    const fsSlide = (W * mu) / Pa;
    const opts = buildNumericOptions(id, fsSlide, [W / Pa, (W * mu * xBar) / Pa, Pa / (W * mu)], '', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_retaining_stability',
      patternFa: 'کنترل پایداری لغزشی و واژگونی دیوار حائل',
      patternEn: 'Retaining Wall Sliding & Overturning Stability',
      difficulty: 1,
      lessonId: 'f3_lateral_pressure',
      promptFa: `وزن کل دیوار حائل و خاک روی پاشنه $W = ${W}\\,\\text{kN/m}$ (با بازوی مقاوم $${xBar}\\,\\text{m}$)، نیروی افقی محرک $P_a = ${Pa}\\,\\text{kN/m}$ و ضریب اصطکاک کف پی با خاک $\\mu = ${mu}$ است (چسبندگی و فشار مقاوم صرف‌نظر شود). ضریب اطمینان در برابر لغزش چقدر است؟`,
      promptEn: `A retaining wall has total vertical load $W=${W}\\,\\text{kN/m}$, horizontal active thrust $P_a=${Pa}\\,\\text{kN/m}$, and base friction coefficient $\\mu=${mu}$. Neglecting passive resistance, find $FS_{\\text{sliding}}$.`,
      ...opts,
      solutionFa: `$FS_{\\text{slide}} = \\frac{\\mu \\sum V}{P_{ah}} = \\frac{${mu} \\times ${W}}{${Pa}} = ${fmt(fsSlide, 2)}$.`,
      solutionEn: `$FS_{\\text{slide}} = \\mu W / P_a = ${fmt(fsSlide, 2)}$.`,
      examTipFa: 'حداقل ضریب اطمینان مجاز لغزش معمولاً $1.5$ و واژگونی $2.0$ است.',
      examTipEn: 'Minimum required factors of safety are typically 1.5 (sliding) and 2.0 (overturning).',
    }));
  });

  // 21. Single pile ultimate capacity in clay (alpha method) (10)
  const pileCases: Array<[number, number, number, number]> = [
    [0.5, 12, 60, 0.7], [0.6, 15, 50, 0.8], [0.4, 10, 80, 0.6], [0.5, 16, 40, 0.85],
    [0.6, 10, 70, 0.65], [0.5, 14, 50, 0.75], [0.4, 12, 90, 0.55], [0.8, 12, 45, 0.8],
    [0.5, 10, 65, 0.7], [0.6, 14, 55, 0.75],
  ];
  pileCases.forEach(([D, L, cu, alpha]) => {
    const id = nextId();
    const Ap = (Math.PI * D * D) / 4;
    const Qp = 9 * cu * Ap;
    const Qs = alpha * cu * Math.PI * D * L;
    const Qu = Qp + Qs;
    const opts = buildNumericOptions(id, Qu, [Qs, Qp + Qs / alpha, Qp * 2 + Qs], 'kN', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_pile_clay_alpha',
      patternFa: 'ظرفیت باربری تک‌شمع در رس به روش آلفا ($Q_p + Q_s$)',
      patternEn: 'Single Pile Capacity in Clay ($\\alpha$-Method)',
      difficulty: 2,
      lessonId: 'f3_piles',
      promptFa: `شمع بتنی دایره‌ای به قطر $D = ${D}\\,\\text{m}$ و طول $L = ${L}\\,\\text{m}$ در لایه رس اشباع با $c_u = ${cu}\\,\\text{kPa}$ و ضریب چسبندگی $\\alpha = ${alpha}$ قرار دارد ($N_c^* = 9$). ظرفیت باربری نهایی تک‌شمع ($Q_u$) چند کیلونیوتن است؟`,
      promptEn: `A circular concrete pile ($D=${D}\\,\\text{m}, L=${L}\\,\\text{m}$) is embedded in saturated clay ($c_u=${cu}\\,\\text{kPa}, \\alpha=${alpha}, N_c^*=9$). Find ultimate pile capacity $Q_u$.`,
      ...opts,
      solutionFa: `$Q_p = 9 c_u A_p = 9(${cu})\\frac{\\pi(${D})^2}{4} = ${fmt(Qp, 1)}\\,\\text{kN}$ و $Q_s = \\alpha c_u (\\pi D L) = ${fmt(Qs, 1)}\\,\\text{kN}$. مجموع $Q_u = ${fmt(Qu, 1)}\\,\\text{kN}$.`,
      solutionEn: `$Q_p = ${fmt(Qp, 1)}$, $Q_s = ${fmt(Qs, 1)}$, $Q_u = ${fmt(Qu, 1)}\\,\\text{kN}$.`,
      examTipFa: 'در رس نرم سهم اصطکاک جداره ($Q_s$) بسیار بزرگ‌تر از باربری نوک ($Q_p$) است.',
      examTipEn: 'In soft clay, shaft friction dominates over end bearing ($9 c_u A_p$).',
    }));
  });

  // 22. Pile group Converse-Labarre efficiency & block failure (10)
  const groupCases: Array<[number, number, number, number]> = [
    [3, 3, 0.5, 1.5], [2, 3, 0.4, 1.2], [3, 4, 0.5, 1.5], [2, 2, 0.5, 1.5],
    [4, 4, 0.4, 1.2], [2, 4, 0.5, 1.5], [3, 3, 0.6, 1.8], [3, 5, 0.5, 1.5],
    [2, 3, 0.5, 1.5], [4, 5, 0.4, 1.2],
  ];
  groupCases.forEach(([m, n, D, s]) => {
    const id = nextId();
    const thetaDeg = (Math.atan(D / s) * 180) / Math.PI;
    const eta = 1 - (thetaDeg / 90) * (((n - 1) * m + (m - 1) * n) / (m * n));
    const etaPct = eta * 100;
    const opts = buildNumericOptions(id, etaPct, [
      (1 - thetaDeg / 90) * 100,
      Math.min(99, etaPct + 12),
      Math.max(40, etaPct - 10),
    ], '\\%', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'geotech',
      patternId: 'geo_pile_group_efficiency',
      patternFa: 'راندمان گروه شمع به روش کانورس–لابار',
      patternEn: 'Pile Group Efficiency (Converse-Labarre Formula)',
      difficulty: 3,
      lessonId: 'f3_piles',
      promptFa: `گروه شمعی با آرایش $${m} \\times ${n}$ شامل شمع‌هایی به قطر $D = ${D}\\,\\text{m}$ و فاصله مرکز تا مرکز $s = ${s}\\,\\text{m}$ اجرا شده است. راندمان گروه شمع طبق رابطه کانورس–لابار چند درصد است؟`,
      promptEn: `A $${m}\\times ${n}$ pile group uses piles of diameter $D=${D}\\,\\text{m}$ at spacing $s=${s}\\,\\text{m}$. Find the Converse-Labarre group efficiency (%).`,
      ...opts,
      solutionFa: `$\\theta = \\arctan(D/s) = \\arctan(${fmt(D / s, 3)}) = ${fmt(thetaDeg, 2)}^\\circ$. پس $\\eta = 1 - \\frac{\\theta}{90}\\left[\\frac{(n-1)m+(m-1)n}{mn}\\right] = ${fmt(etaPct, 1)}\\%$.`,
      solutionEn: `$\\theta = ${fmt(thetaDeg, 2)}^\\circ$, $\\eta = ${fmt(etaPct, 1)}\\%$.`,
      examTipFa: 'هرچه نسبت $s/D$ بیشتر باشد $\\theta$ کوچک‌تر و راندمان گروه به ۱۰۰٪ نزدیک‌تر می‌شود.',
      examTipEn: 'Larger $s/D$ reduces $\\theta$ and pushes group efficiency toward 100%.',
    }));
  });

  // 23. Site investigation: Area ratio A_r & SPT overburden correction (10)
  const siteCases: Array<[number, number, number, number]> = [
    [50, 46, 16, 100], [51, 47, 20, 64], [76, 72, 18, 144], [50, 44, 15, 81],
    [60, 56, 22, 100], [50, 45, 24, 121], [75, 70, 12, 49], [52, 48, 25, 169],
    [64, 60, 14, 64], [50, 48, 19, 100],
  ];
  siteCases.forEach(([Do, Di, N60, sigmaV], idx) => {
    const id = nextId();
    const askSpt = idx % 2 === 1;
    if (askSpt) {
      const cn = Math.sqrt(100 / sigmaV);
      const n160 = N60 * cn;
      const opts = buildNumericOptions(id, n160, [N60 / cn, N60 * (100 / sigmaV), N60], '', 1);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'geotech',
        patternId: 'geo_site_investigation',
        patternFa: 'شناسایی محل: نسبت سطح نمونه‌گیر ($A_r$) و تصحیح سربار SPT ($N_{1,60}$)',
        patternEn: 'Site Investigation: Sampler Area Ratio & SPT Overburden Correction',
        difficulty: 1,
        lessonId: 'f3_site_investigation',
        promptFa: `در آزمایش نفوذ استاندارد در لایه ماسه با تنش مؤثر قائم $\\sigma'_v = ${sigmaV}\\,\\text{kPa}$، عدد تصحیح‌شده انرژی $N_{60} = ${N60}$ به‌دست آمده است. با رابطه لیائو و ویتمن ($C_N = \\sqrt{100/\\sigma'_v}$)، مقدار $(N_1)_{60}$ چقدر است؟`,
        promptEn: `In sand at $\\sigma'_v=${sigmaV}\\,\\text{kPa}$, $N_{60}=${N60}$. Using Liao & Whitman ($C_N=\\sqrt{100/\\sigma'_v}$), find $(N_1)_{60}$.`,
        ...opts,
        solutionFa: `$C_N = \\sqrt{100/${sigmaV}} = ${fmt(cn, 2)}$ و $(N_1)_{60} = C_N N_{60} = ${fmt(n160, 1)}$.`,
        solutionEn: `$C_N = ${fmt(cn, 2)}$, $(N_1)_{60} = ${fmt(n160, 1)}$.`,
        examTipFa: 'برای نمونه دست‌نخورده با کیفیت مناسب، نسبت سطح نمونه‌گیر باید $A_r \\le 10\\%$ باشد.',
        examTipEn: 'Undisturbed sampling requires sampler area ratio $A_r \\le 10\\%$.',
      }));
    } else {
      const ar = ((Do * Do - Di * Di) / (Di * Di)) * 100;
      const opts = buildNumericOptions(id, ar, [
        ((Do * Do - Di * Di) / (Do * Do)) * 100,
        ((Do - Di) / Di) * 100,
        ar * 0.5,
      ], '\\%', 1);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'geotech',
        patternId: 'geo_site_investigation',
        patternFa: 'شناسایی محل: نسبت سطح نمونه‌گیر ($A_r$) و تصحیح سربار SPT ($N_{1,60}$)',
        patternEn: 'Site Investigation: Sampler Area Ratio & SPT Overburden Correction',
        difficulty: 1,
        lessonId: 'f3_site_investigation',
        promptFa: `نمونه‌گیر لوله‌ای جدارنازک شلبی دارای قطر خارجی $D_o = ${Do}\\,\\text{mm}$ و قطر داخلی $D_i = ${Di}\\,\\text{mm}$ است. نسبت سطح نمونه‌گیر ($A_r$) چند درصد است؟`,
        promptEn: `A thin-walled Shelby tube sampler has $D_o=${Do}\\,\\text{mm}$ and $D_i=${Di}\\,\\text{mm}$. Calculate its area ratio $A_r$ (%).`,
        ...opts,
        solutionFa: `$A_r = \\frac{D_o^2 - D_i^2}{D_i^2} \\times 100 = \\frac{${Do}^2 - ${Di}^2}{${Di}^2}\\times 100 = ${fmt(ar, 1)}\\%$.`,
        solutionEn: `$A_r = \\frac{D_o^2-D_i^2}{D_i^2}\\times 100 = ${fmt(ar, 1)}\\%$.`,
        examTipFa: 'مخرج فرمول نسبت سطح $D_i^2$ (قطر داخلی) است نه $D_o^2$.',
        examTipEn: 'The denominator of $A_r$ is always $D_i^2$.',
      }));
    }
  });

  return qs;
}
