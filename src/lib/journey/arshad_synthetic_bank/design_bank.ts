import {
  buildNumericOptions,
  createSyntheticQuestion,
  fmt,
  type SyntheticArshadQuestion,
} from './types';

/**
 * 350 Sanjesh-pattern Structural & Highway Design (سازه بتنی + سازه فولادی + راه‌سازی و روسازی) questions:
 * 13 RC (مبحث ۹) + 12 Steel (مبحث ۱۰ & 2800) + 10 Highway/Pavement = 35 archetypes × 10 = 350 questions.
 */
export function buildSyntheticDesignBank(): SyntheticArshadQuestion[] {
  const qs: SyntheticArshadQuestion[] = [];
  let seq = 1;
  const nextId = () => `syn-design-${String(seq++).padStart(3, '0')}`;

  // ================= PART A: REINFORCED CONCRETE (130 Qs = 13 × 10) =================

  // 1. Concrete material properties: modulus of rupture fr, Ec, beta1 (10)
  const rcMatCases: Array<[number, number]> = [
    [25, 0], [36, 1], [25, 2], [49, 0], [36, 2],
    [30, 0], [40, 1], [35, 2], [28, 1], [45, 2],
  ];
  rcMatCases.forEach(([fc, mode]) => {
    const id = nextId();
    if (mode === 0) {
      const fr = 0.62 * Math.sqrt(fc);
      const opts = buildNumericOptions(id, fr, [0.5 * Math.sqrt(fc), 0.7 * Math.sqrt(fc), 0.17 * Math.sqrt(fc)], 'MPa', 2);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'design',
        patternId: 'des_rc_material_props',
        patternFa: 'مشخصات مکانیکی بتن ($f_r$، $E_c$ و $\\beta_1$)',
        patternEn: 'Concrete Material Properties ($f_r$, $E_c$, $\\beta_1$)',
        difficulty: 1,
        lessonId: 'f5_beam_design',
        promptFa: `مطابق مبحث نهم مقررات ملی (ACI 318)، مدول گسیختگی ($f_r$) بتن معمولی با مقاومت فشاری مشخصه $f'_c = ${fc}\\,\\text{MPa}$ چند مگاپاسکال است؟`,
        promptEn: `Per ACI 318 / Iranian Code Part 9, find modulus of rupture $f_r$ for normal-weight concrete with $f'_c = ${fc}\\,\\text{MPa}$.`,
        ...opts,
        solutionFa: `$f_r = 0.62\\lambda\\sqrt{f'_c} = 0.62(1)\\sqrt{${fc}} = ${fmt(fr, 2)}\\,\\text{MPa}$.`,
        solutionEn: `$f_r = 0.62\\sqrt{f'_c} = ${fmt(fr, 2)}\\,\\text{MPa}$.`,
        examTipFa: 'برای بتن معمولی $\\lambda = 1$، $f_r = 0.62\\sqrt{f\'_c}$ و $E_c = 4700\\sqrt{f\'_c}$ است.',
        examTipEn: 'Normal-weight concrete: $f_r = 0.62\\sqrt{f\'_c}$ and $E_c = 4700\\sqrt{f\'_c}$ (MPa).',
      }));
    } else if (mode === 1) {
      const ec = 4700 * Math.sqrt(fc);
      const opts = buildNumericOptions(id, ec, [5000 * Math.sqrt(fc), 4200 * Math.sqrt(fc), 3300 * Math.sqrt(fc)], 'MPa', 0);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'design',
        patternId: 'des_rc_material_props',
        patternFa: 'مشخصات مکانیکی بتن ($f_r$، $E_c$ و $\\beta_1$)',
        patternEn: 'Concrete Material Properties ($f_r$, $E_c$, $\\beta_1$)',
        difficulty: 1,
        lessonId: 'f5_beam_design',
        promptFa: `مدول الاستیسیته بتن معمولی با $f'_c = ${fc}\\,\\text{MPa}$ طبق رابطه $E_c = 4700\\sqrt{f'_c}$ چند مگاپاسکال است؟`,
        promptEn: `Calculate $E_c = 4700\\sqrt{f'_c}$ (MPa) for normal-weight concrete with $f'_c = ${fc}\\,\\text{MPa}$.`,
        ...opts,
        solutionFa: `$E_c = 4700\\sqrt{${fc}} = ${fmt(ec, 0)}\\,\\text{MPa}$.`,
        solutionEn: `$E_c = 4700\\sqrt{${fc}} = ${fmt(ec, 0)}\\,\\text{MPa}$.`,
        examTipFa: 'برای تبدیل به $\\text{GPa}$ حاصل را بر ۱۰۰۰ تقسیم کنید.',
        examTipEn: 'Divide by 1000 to convert MPa to GPa.',
      }));
    } else {
      const b1 = fc <= 28 ? 0.85 : Math.max(0.65, 0.85 - (0.05 * (fc - 28)) / 7);
      const opts = buildNumericOptions(id, b1, [0.85, Math.max(0.65, b1 - 0.05), Math.min(0.85, b1 + 0.06)], '', 3);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'design',
        patternId: 'des_rc_material_props',
        patternFa: 'مشخصات مکانیکی بتن ($f_r$، $E_c$ و $\\beta_1$)',
        patternEn: 'Concrete Material Properties ($f_r$, $E_c$, $\\beta_1$)',
        difficulty: 1,
        lessonId: 'f5_beam_design',
        promptFa: `ضریب عمق بلوک تنش معادل ویتنی ($\\beta_1$) برای بتنی با مقاومت مشخصه $f'_c = ${fc}\\,\\text{MPa}$ طبق ACI 318 چقدر است؟`,
        promptEn: `Find Whitney stress block factor $\\beta_1$ per ACI 318 for concrete with $f'_c = ${fc}\\,\\text{MPa}$.`,
        ...opts,
        solutionFa: `برای $f'_c \\le 28\\,\\text{MPa}$ مقدار $\\beta_1 = 0.85$ و به ازای هر $7\\,\\text{MPa}$ افزایش، $0.05$ کم می‌شود (حداقل $0.65$): $\\beta_1 = ${fmt(b1, 3)}$.`,
        solutionEn: `$\\beta_1 = \\max(0.65, 0.85 - 0.05(f'_c - 28)/7) = ${fmt(b1, 3)}$.`,
        examTipFa: 'برای $f\'_c \\ge 56\\,\\text{MPa}$ مقدار $\\beta_1$ روی $0.65$ ثابت می‌ماند.',
        examTipEn: '$\\beta_1$ floors at $0.65$ for $f\'_c \\ge 56\\,\\text{MPa}$.',
      }));
    }
  });

  // 2. Singly reinforced rectangular beam: Whitney depth a & nominal moment Mn (10)
  const rcBeamCases: Array<[number, number, number, number, number]> = [
    [300, 500, 1500, 25, 400], [350, 550, 2000, 25, 400], [300, 450, 1200, 30, 400],
    [400, 600, 2400, 25, 400], [300, 500, 1800, 30, 400], [250, 450, 1000, 25, 400],
    [350, 500, 1600, 28, 400], [400, 550, 2200, 30, 400], [300, 600, 2000, 25, 400],
    [350, 600, 2100, 28, 400],
  ];
  rcBeamCases.forEach(([b, d, As, fc, fy], idx) => {
    const id = nextId();
    const a = (As * fy) / (0.85 * fc * b);
    const Mn = (As * fy * (d - a / 2)) / 1e6;
    const askA = idx % 2 === 0;
    const opts = askA
      ? buildNumericOptions(id, a, [a * 0.85, (As * fy) / (fc * b), a / 0.85], 'mm', 1)
      : buildNumericOptions(id, Mn, [0.9 * Mn, (As * fy * d) / 1e6, Mn * 0.75], 'kN\\cdot m', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_rc_singly_flexure',
      patternFa: 'خمش تیر بتنی مستطیلی تک‌آرماتور ($a$ و $M_n$)',
      patternEn: 'Singly Reinforced RC Beam Flexure ($a$ & $M_n$)',
      difficulty: 2,
      lessonId: 'f5_beam_design',
      promptFa: `تیر بتنی مستطیلی تک‌آرماتور با $b = ${b}\\,\\text{mm}$، $d = ${d}\\,\\text{mm}$، $A_s = ${As}\\,\\text{mm}^2$، $f'_c = ${fc}\\,\\text{MPa}$ و $f_y = ${fy}\\,\\text{MPa}$ مفروض است. ${askA ? 'عمق بلوک فشاری معادل ویتنی ($a$)' : 'لنگر خمشی اسمی ($M_n$)'} چقدر است؟`,
      promptEn: `A singly reinforced beam has $b=${b}\\,\\text{mm}$, $d=${d}\\,\\text{mm}$, $A_s=${As}\\,\\text{mm}^2$, $f'_c=${fc}\\,\\text{MPa}$, $f_y=${fy}\\,\\text{MPa}$. Find ${askA ? 'Whitney block depth $a$' : 'nominal moment $M_n$'}.`,
      ...opts,
      solutionFa: `$a = \\frac{A_s f_y}{0.85 f'_c b} = ${fmt(a, 1)}\\,\\text{mm}$.${askA ? '' : ` $M_n = A_s f_y (d - a/2) = ${fmt(Mn, 1)}\\,\\text{kN}\\cdot\\text{m}$.`}`,
      solutionEn: `$a = A_s f_y / (0.85 f'_c b) = ${fmt(a, 1)}\\,\\text{mm}$.${askA ? '' : ` $M_n = A_s f_y (d - a/2) = ${fmt(Mn, 1)}\\,\\text{kN}\\cdot\\text{m}$.`}`,
      examTipFa: 'با واحدهای mm و MPa، برای تبدیل لنگر به $\\text{kN}\\cdot\\text{m}$ بر $10^6$ تقسیم کنید.',
      examTipEn: 'With mm and MPa inputs, divide $A_s f_y (d-a/2)$ by $10^6$ to get $\\text{kN}\\cdot\\text{m}$.',
    }));
  });

  // 3. Balanced reinforcement ratio ρ_b & min reinforcement ρ_min (10)
  const rhoCases: Array<[number, number]> = [
    [25, 400], [30, 400], [28, 400], [25, 300], [35, 400],
    [21, 400], [32, 400], [25, 420], [40, 400], [30, 340],
  ];
  rhoCases.forEach(([fc, fy], idx) => {
    const id = nextId();
    const askMin = idx % 2 === 1;
    if (askMin) {
      const r1 = (0.25 * Math.sqrt(fc)) / fy;
      const r2 = 1.4 / fy;
      const rhoMin = Math.max(r1, r2) * 100;
      const opts = buildNumericOptions(id, rhoMin, [Math.min(r1, r2) * 100, (1.0 / fy) * 100, rhoMin * 1.5], '\\%', 3);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'design',
        patternId: 'des_rc_rho_limits',
        patternFa: 'درصد آرماتور حداقل ($\\rho_{\\min}$) و متعادل ($\\rho_b$) تیر بتنی',
        patternEn: 'RC Beam Minimum ($\\rho_{\\min}$) & Balanced ($\\rho_b$) Steel Ratios',
        difficulty: 1,
        lessonId: 'f5_beam_design',
        promptFa: `حداقل درصد آرماتور کششی مجاز ($\\rho_{\\min}$) در تیر بتنی با $f'_c = ${fc}\\,\\text{MPa}$ و $f_y = ${fy}\\,\\text{MPa}$ طبق مبحث نهم / ACI 318 چند درصد است؟`,
        promptEn: `Find minimum flexural steel ratio $\\rho_{\\min}$ (%) per ACI 318 for $f'_c=${fc}\\,\\text{MPa}$ and $f_y=${fy}\\,\\text{MPa}$.`,
        ...opts,
        solutionFa: `$\\rho_{\\min} = \\max\\left(\\frac{0.25\\sqrt{f'_c}}{f_y}, \\frac{1.4}{f_y}\\right) = ${fmt(rhoMin, 3)}\\%$.`,
        solutionEn: `$\\rho_{\\min} = \\max(0.25\\sqrt{f'_c}/f_y, 1.4/f_y) = ${fmt(rhoMin, 3)}\\%$.`,
        examTipFa: 'برای $f\'_c < 31.36\\,\\text{MPa}$ همیشه $1.4/f_y$ حاکم است.',
        examTipEn: '$1.4/f_y$ governs when $f\'_c < 31.36\\,\\text{MPa}$.',
      }));
    } else {
      const b1 = fc <= 28 ? 0.85 : Math.max(0.65, 0.85 - (0.05 * (fc - 28)) / 7);
      const rhoB = ((0.85 * b1 * fc) / fy) * (600 / (600 + fy)) * 100;
      const opts = buildNumericOptions(id, rhoB, [rhoB * 0.75, rhoB / b1, rhoB * (fy / (600 + fy))], '\\%', 2);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'design',
        patternId: 'des_rc_rho_limits',
        patternFa: 'درصد آرماتور حداقل ($\\rho_{\\min}$) و متعادل ($\\rho_b$) تیر بتنی',
        patternEn: 'RC Beam Minimum ($\\rho_{\\min}$) & Balanced ($\\rho_b$) Steel Ratios',
        difficulty: 2,
        lessonId: 'f5_beam_design',
        promptFa: `درصد آرماتور متعادل ($\\rho_b$) برای مقطع مستطیلی تک‌آرماتور با $f'_c = ${fc}\\,\\text{MPa}$ و $f_y = ${fy}\\,\\text{MPa}$ ($E_s = 200\\,\\text{GPa}$) چند درصد است؟`,
        promptEn: `Calculate the balanced steel ratio $\\rho_b$ (%) for a rectangular beam with $f'_c=${fc}\\,\\text{MPa}$ and $f_y=${fy}\\,\\text{MPa}$.`,
        ...opts,
        solutionFa: `با $\\beta_1 = ${fmt(b1, 3)}$: $\\rho_b = 0.85\\beta_1\\frac{f'_c}{f_y}\\frac{600}{600+f_y} = ${fmt(rhoB, 2)}\\%$.`,
        solutionEn: `With $\\beta_1=${fmt(b1, 3)}$: $\\rho_b = 0.85\\beta_1(f'_c/f_y)\\frac{600}{600+f_y} = ${fmt(rhoB, 2)}\\%$.`,
        examTipFa: 'برای مقطع کشش‌کنترل ($\\epsilon_t \\ge 0.005$) باید نسبت $c/d \\le 0.375$ باشد.',
        examTipEn: 'Tension-controlled section ($\\phi = 0.9$) requires $c/d \\le 0.375$.',
      }));
    }
  });

  // 4. Doubly reinforced beam: compression steel stress fs' (10)
  const dblCases: Array<[number, number, number]> = [
    [150, 50, 400], [180, 60, 400], [120, 60, 400], [200, 50, 400], [100, 50, 400],
    [160, 40, 400], [140, 70, 400], [220, 55, 400], [150, 75, 400], [180, 45, 400],
  ];
  dblCases.forEach(([c, dp, fy]) => {
    const id = nextId();
    const epsPrime = 0.003 * ((c - dp) / c);
    const fsPrime = Math.min(fy, epsPrime * 200000);
    const opts = buildNumericOptions(id, fsPrime, [
      Math.min(fy, 0.003 * (dp / c) * 200000),
      fsPrime === fy ? 320 : fy,
      fsPrime * 0.75,
    ], 'MPa', 0);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_rc_doubly_compression_steel',
      patternFa: 'تنش آرماتور فشاری ($f\'_s$) در تیر بتنی دوآرماتور',
      patternEn: 'Compression Steel Stress ($f\'_s$) in Doubly Reinforced RC Beam',
      difficulty: 2,
      lessonId: 'f5_beam_design',
      promptFa: `در یک تیر بتنی دوآرماتور ($f_y = ${fy}\\,\\text{MPa}, E_s = 200\\,\\text{GPa}$)، فاصله تار خنثی از تار فشاری $c = ${c}\\,\\text{mm}$ و پوشش مرکز آرماتور فشاری $d' = ${dp}\\,\\text{mm}$ است. تنش در آرماتور فشاری ($f'_s$) چقدر است؟`,
      promptEn: `In a doubly reinforced beam ($f_y=${fy}\\,\\text{MPa}, E_s=200\\,\\text{GPa}$), neutral axis depth $c=${c}\\,\\text{mm}$ and $d'=${dp}\\,\\text{mm}$. Find compression steel stress $f'_s$.`,
      ...opts,
      solutionFa: `$\\epsilon'_s = 0.003\\frac{c - d'}{c} = ${fmt(epsPrime, 5)}$ و $f'_s = \\min(E_s\\epsilon'_s, f_y) = ${fmt(fsPrime, 0)}\\,\\text{MPa}$.`,
      solutionEn: `$\\epsilon'_s = 0.003(c-d')/c = ${fmt(epsPrime, 5)}$, $f'_s = \\min(200000\\epsilon'_s, ${fy}) = ${fmt(fsPrime, 0)}\\,\\text{MPa}$.`,
      examTipFa: 'برای فولاد $f_y = 400\\,\\text{MPa}$ آرماتور فشاری دقیقاً زمانی تسلیم می‌شود که $c \\ge 3d\'$ باشد.',
      examTipEn: 'For $f_y=400\\,\\text{MPa}$, compression steel yields iff $c \\ge 3d\'$.',
    }));
  });

  // 5. T-beam effective flange width be (10)
  const tBeamCases: Array<[number, number, number, number]> = [
    [6000, 300, 120, 2400], [8000, 350, 150, 3000], [5000, 300, 100, 2000],
    [7200, 400, 120, 2200], [6400, 300, 140, 2800], [9000, 350, 120, 2600],
    [5600, 300, 110, 1800], [7000, 300, 100, 2500], [6000, 400, 150, 2000],
    [8400, 300, 125, 2400],
  ];
  tBeamCases.forEach(([ln, bw, hf, sw]) => {
    const id = nextId();
    const c1 = bw + 16 * hf;
    const c2 = bw + sw;
    const c3 = bw + ln / 4;
    const be = Math.min(c1, c2, c3);
    const opts = buildNumericOptions(id, be, [c1 === be ? c2 : c1, c3 === be ? c1 : c3, ln / 4], 'mm', 0);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_rc_tbeam_width',
      patternFa: 'عرض مؤثر بال تیرهای Tشکل میانی ($b_e$)',
      patternEn: 'Effective Flange Width ($b_e$) of Interior RC T-Beam',
      difficulty: 1,
      lessonId: 'f5_beam_design',
      promptFa: `تیر Tشکل میانی با دهانه آزاد $l_n = ${ln}\\,\\text{mm}$، عرض جان $b_w = ${bw}\\,\\text{mm}$، ضخامت دال $h_f = ${hf}\\,\\text{mm}$ و فاصله آزاد بین جان‌های مجاور $s_w = ${sw}\\,\\text{mm}$ مفروض است. عرض مؤثر بال ($b_e$) طبق ACI 318 چند میلی‌متر است؟`,
      promptEn: `An interior T-beam has $l_n=${ln}\\,\\text{mm}$, $b_w=${bw}\\,\\text{mm}$, slab thickness $h_f=${hf}\\,\\text{mm}$, clear web spacing $s_w=${sw}\\,\\text{mm}$. Find effective flange width $b_e$.`,
      ...opts,
      solutionFa: `$b_e = \\min(b_w+16h_f, b_w+s_w, b_w+l_n/4) = \\min(${c1}, ${c2}, ${c3}) = ${be}\\,\\text{mm}$.`,
      solutionEn: `$b_e = \\min(b_w+16h_f, b_w+s_w, b_w+l_n/4) = ${be}\\,\\text{mm}$.`,
      examTipFa: 'در ویرایش جدید ACI 318 و مبحث نهم ۱۳۹۹ هر طرف بال محدود به $\\min(8h_f, s_w/2, l_n/8)$ است.',
      examTipEn: 'ACI 318 overhang limit on each side is $\\min(8h_f, s_w/2, l_n/8)$.',
    }));
  });

  // 6. Shear design: concrete shear Vc & stirrup spacing s (10)
  const shearCases: Array<[number, number, number, number, number]> = [
    [300, 500, 25, 220, 400], [350, 550, 25, 260, 400], [300, 450, 36, 200, 400],
    [400, 600, 25, 320, 400], [300, 500, 36, 250, 400], [350, 500, 25, 240, 400],
    [300, 600, 25, 280, 400], [400, 500, 36, 300, 400], [350, 600, 25, 290, 400],
    [300, 550, 25, 230, 400],
  ];
  shearCases.forEach(([bw, d, fc, Vu, fy]) => {
    const id = nextId();
    const Vc = (0.17 * Math.sqrt(fc) * bw * d) / 1000;
    const Vs = Vu / 0.75 - Vc;
    const Av = 157;
    const sReq = (Av * fy * d) / (Vs * 1000);
    const opts = buildNumericOptions(id, sReq, [
      (Av * fy * d) / ((Vu - Vc) * 1000),
      (Av * fy * d) / (Vu * 1000),
      sReq * 0.75,
    ], 'mm', 0);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_rc_shear_stirrups',
      patternFa: 'طراحی برشی تیر بتنی ($V_c$، $V_s$ و فاصله خاموت $s$)',
      patternEn: 'RC Beam Shear Design ($V_c$, $V_s$ & Stirrup Spacing)',
      difficulty: 2,
      lessonId: 'f5_shear_torsion',
      promptFa: `تیر بتنی با $b_w = ${bw}\\,\\text{mm}$، $d = ${d}\\,\\text{mm}$، $f'_c = ${fc}\\,\\text{MPa}$ تحت برش ضریب‌دار $V_u = ${Vu}\\,\\text{kN}$ است. با خاموت دوپایه $\\Phi 10$ ($A_v = 157\\,\\text{mm}^2, f_{yt} = ${fy}\\,\\text{MPa}, \\phi = 0.75$)، حداکثر فاصله محاسباتی خاموت‌ها ($s$) چند میلی‌متر است؟`,
      promptEn: `An RC beam ($b_w=${bw}\\,\\text{mm}, d=${d}\\,\\text{mm}, f'_c=${fc}\\,\\text{MPa}$) carries $V_u=${Vu}\\,\\text{kN}$. Using 2-leg $\\Phi 10$ stirrups ($A_v=157\\,\\text{mm}^2, f_{yt}=${fy}\\,\\text{MPa}, \\phi=0.75$), find spacing $s$.`,
      ...opts,
      solutionFa: `$V_c = 0.17\\sqrt{${fc}}(${bw})(${d})/1000 = ${fmt(Vc, 1)}\\,\\text{kN}$، $V_s = \\frac{V_u}{0.75} - V_c = ${fmt(Vs, 1)}\\,\\text{kN}$ و $s = \\frac{A_v f_{yt} d}{V_s} = ${fmt(sReq, 0)}\\,\\text{mm}$.`,
      solutionEn: `$V_c=${fmt(Vc, 1)}\\,\\text{kN}$, $V_s=V_u/0.75 - V_c=${fmt(Vs, 1)}\\,\\text{kN}$, $s=${fmt(sReq, 0)}\\,\\text{mm}$.`,
      examTipFa: 'همیشه $V_u$ را بر $\\phi = 0.75$ تقسیم کرده سپس $V_c$ را کم کنید.',
      examTipEn: 'Always divide $V_u$ by $\\phi = 0.75$ before subtracting $V_c$.',
    }));
  });

  // 7. Threshold torsion T_th in RC beams (10)
  const torCases: Array<[number, number, number]> = [
    [300, 500, 25], [350, 600, 25], [400, 500, 36], [300, 600, 36], [400, 600, 25],
    [350, 500, 25], [300, 400, 25], [450, 600, 25], [400, 700, 25], [350, 550, 36],
  ];
  torCases.forEach(([b, h, fc]) => {
    const id = nextId();
    const Acp = b * h;
    const pcp = 2 * (b + h);
    const phiTth = (0.75 * 0.083 * Math.sqrt(fc) * Acp * Acp) / (pcp * 1e6);
    const opts = buildNumericOptions(id, phiTth, [phiTth / 0.75, phiTth * 4, phiTth * 0.5], 'kN\\cdot m', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_rc_threshold_torsion',
      patternFa: 'پیچش آستانه ($\\phi T_{th}$) در تیر بتنی',
      patternEn: 'Threshold Torsion ($\\phi T_{th}$) in RC Beams',
      difficulty: 2,
      lessonId: 'f5_shear_torsion',
      promptFa: `تیر بتنی مستطیلی به ابعاد $${b} \\times ${h}\\,\\text{mm}$ با بتن معمولی $f'_c = ${fc}\\,\\text{MPa}$ مفروض است. حداکثر لنگر پیچشی ضریب‌داری که می‌توان از اثر آن صرف‌نظر کرد ($\\phi T_{th}$ با $\\phi = 0.75$) چند کیلونیوتن‌متر است؟`,
      promptEn: `A $${b}\\times ${h}\\,\\text{mm}$ RC beam has $f'_c=${fc}\\,\\text{MPa}$. Find threshold torsion $\\phi T_{th}$ ($\\phi=0.75$).`,
      ...opts,
      solutionFa: `$A_{cp}=${Acp}$، $p_{cp}=${pcp}$. $\\phi T_{th} = 0.75(0.083\\sqrt{f'_c})\\frac{A_{cp}^2}{p_{cp}} = ${fmt(phiTth, 2)}\\,\\text{kN}\\cdot\\text{m}$.`,
      solutionEn: `$\\phi T_{th} = 0.75(0.083\\sqrt{f'_c})(A_{cp}^2/p_{cp}) = ${fmt(phiTth, 2)}\\,\\text{kN}\\cdot\\text{m}$.`,
      examTipFa: 'لنگر پیچشی آستانه دقیقاً یک‌چهارم لنگر پیچشی ترک‌خوردگی ($T_{th} = 0.25 T_{cr}$) است.',
      examTipEn: 'Threshold torsion equals one-quarter of cracking torsion ($T_{th} = 0.25 T_{cr}$).',
    }));
  });

  // 8. Development length of deformed tension bars & top-bar factor (10)
  const devCases: Array<[number, number, number, boolean]> = [
    [20, 25, 400, false], [25, 25, 400, true], [16, 36, 400, false], [20, 36, 400, true],
    [22, 25, 400, false], [18, 25, 400, true], [25, 36, 400, false], [16, 25, 400, true],
    [20, 25, 420, false], [25, 25, 400, false],
  ];
  devCases.forEach(([db, fc, fy, isTop]) => {
    const id = nextId();
    const psiT = isTop ? 1.3 : 1.0;
    const denom = db <= 19 ? 2.1 : 1.7;
    const ld = ((fy * psiT) / (denom * Math.sqrt(fc))) * db;
    const opts = buildNumericOptions(id, ld, [
      isTop ? ld / 1.3 : ld * 1.3,
      ((fy * psiT) / ((db <= 19 ? 1.7 : 2.1) * Math.sqrt(fc))) * db,
      ld * 0.7,
    ], 'mm', 0);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_rc_development_length',
      patternFa: 'طول مهاری میلگرد کششی ($l_d$) و ضریب میلگرد بالایی ($\\psi_t$)',
      patternEn: 'Tension Bar Development Length ($l_d$) & Top-Bar Factor',
      difficulty: 2,
      lessonId: 'f5_beam_design',
      promptFa: `طول مهاری کششی ($l_d$) برای میلگرد آجدار بدون پوشش اپوکسی $\\Phi ${db}$ ($f_y = ${fy}\\,\\text{MPa}$) در بتن معمولی $f'_c = ${fc}\\,\\text{MPa}$ با پوشش و فاصله مناسب در موقعیت ${isTop ? 'بالایی (بیش از ۳۰۰ میلی‌متر بتن تازه زیر میلگرد)' : 'پایینی'} طبق رابطه ساده‌شده ACI 318 چند میلی‌متر است؟`,
      promptEn: `Find tension development length $l_d$ (mm) for uncoated $\\Phi ${db}$ bar ($f_y=${fy}, f'_c=${fc}\\,\\text{MPa}$) in ${isTop ? 'top-bar (>300 mm concrete below)' : 'bottom-bar'} position.`,
      ...opts,
      solutionFa: `با $\\psi_t = ${psiT}$ و مخرج $${denom}\\sqrt{f'_c}$: $l_d = \\frac{f_y \\psi_t}{${denom}\\sqrt{f'_c}} d_b = ${fmt(ld, 0)}\\,\\text{mm}$.`,
      solutionEn: `$l_d = (f_y \\psi_t / (${denom}\\sqrt{f'_c})) d_b = ${fmt(ld, 0)}\\,\\text{mm}$.`,
      examTipFa: 'ضریب میلگرد بالایی $\\psi_t = 1.3$ و حداقل طول مهاری کششی $300\\,\\text{mm}$ است.',
      examTipEn: 'Top-bar factor $\\psi_t = 1.3$ when >300 mm fresh concrete is cast below.',
    }));
  });

  // 9. Minimum thickness of one-way RC slabs & beams (10)
  const slabCases: Array<[number, string, string, number]> = [
    [4000, 'دال یک‌طرفه با دو سر ساده', 'simply supported one-way slab', 20],
    [4800, 'دال یک‌طرفه با یک سر ممتد', 'one-end continuous one-way slab', 24],
    [5600, 'دال یک‌طرفه با دو سر ممتد', 'both-ends continuous one-way slab', 28],
    [2000, 'دال یک‌طرفه طره‌ای', 'cantilever one-way slab', 10],
    [6400, 'تیر بتنی با دو سر ساده', 'simply supported RC beam', 16],
    [5550, 'تیر بتنی با یک سر ممتد', 'one-end continuous RC beam', 18.5],
    [6300, 'تیر بتنی با دو سر ممتد', 'both-ends continuous RC beam', 21],
    [2400, 'تیر بتنی طره‌ای', 'cantilever RC beam', 8],
    [5000, 'دال یک‌طرفه با دو سر ساده', 'simply supported one-way slab', 20],
    [7000, 'دال یک‌طرفه با دو سر ممتد', 'both-ends continuous one-way slab', 28],
  ];
  slabCases.forEach(([L, descFa, descEn, div]) => {
    const id = nextId();
    const hMin = L / div;
    const opts = buildNumericOptions(id, hMin, [L / (div - 4), L / (div + 4), hMin * 1.25], 'mm', 0);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_rc_min_thickness',
      patternFa: 'حداقل ضخامت دال یک‌طرفه و تیر بتنی (کنترل خیز)',
      patternEn: 'Minimum Thickness of One-Way RC Slabs & Beams',
      difficulty: 1,
      lessonId: 'f5_slab_design',
      promptFa: `مطابق جدول حداقل ضخامت مبحث نهم / ACI 318 (برای $f_y = 420\\,\\text{MPa}$)، حداقل ضخامت یک **${descFa}** به دهانه $L = ${L}\\,\\text{mm}$ بدون نیاز به محاسبه خیز چند میلی‌متر است؟`,
      promptEn: `Per ACI 318 deflection table ($f_y = 420\\,\\text{MPa}$), find minimum thickness for a **${descEn}** of span $L = ${L}\\,\\text{mm}$.`,
      ...opts,
      solutionFa: `برای ${descFa}، $h_{\\min} = L/${div} = ${L}/${div} = ${fmt(hMin, 0)}\\,\\text{mm}$.`,
      solutionEn: `$h_{\\min} = L/${div} = ${fmt(hMin, 0)}\\,\\text{mm}$.`,
      examTipFa: 'دال یک‌طرفه: ساده ۲۰، یک‌سر ممتد ۲۴، دوسر ممتد ۲۸، طره ۱۰؛ تیر: ۱۶، ۱۸.۵، ۲۱، ۸.',
      examTipEn: 'One-way slab denominators: 20, 24, 28, 10; Beam: 16, 18.5, 21, 8.',
    }));
  });

  // 10. Short tied vs spiral RC column φPn,max (10)
  const colCases: Array<[number, number, number, number, boolean]> = [
    [400, 3200, 25, 400, false], [450, 4050, 25, 400, false], [500, 5000, 30, 400, false],
    [400, 4000, 30, 400, false], [350, 2450, 25, 400, false], [400, 3200, 25, 400, true],
    [450, 4050, 25, 400, true], [500, 5000, 30, 400, true], [400, 4000, 30, 400, true],
    [450, 3600, 28, 400, false],
  ];
  colCases.forEach(([b, Ast, fc, fy, isSpiral]) => {
    const id = nextId();
    const Ag = b * b;
    const P0 = (0.85 * fc * (Ag - Ast) + fy * Ast) / 1000;
    const alpha = isSpiral ? 0.85 : 0.8;
    const phi = isSpiral ? 0.75 : 0.65;
    const phiPnMax = phi * alpha * P0;
    const opts = buildNumericOptions(id, phiPnMax, [
      alpha * P0,
      phi * P0,
      (isSpiral ? 0.65 * 0.8 : 0.75 * 0.85) * P0,
    ], 'kN', 0);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_rc_short_column',
      patternFa: 'ظرفیت محوری حداکثر ستون کوتاه بتنی ($\\phi P_{n,\\max}$)',
      patternEn: 'Short Tied vs Spiral RC Column Axial Capacity ($\\phi P_{n,\\max}$)',
      difficulty: 2,
      lessonId: 'f5_col_design',
      promptFa: `ستون بتنی کوتاه ${isSpiral ? 'با دورپیچ مارپیچی (Spiral)' : 'با خاموت تنگ (Tied)'} به سطح مقطع کل $A_g = ${Ag}\\,\\text{mm}^2$ و آرماتور طولی $A_{st} = ${Ast}\\,\\text{mm}^2$ ($f'_c=${fc}\\,\\text{MPa}, f_y=${fy}\\,\\text{MPa}$) مفروض است. حداکثر ظرفیت باربری محوری طراحی ($\\phi P_{n,\\max}$) چند کیلونیوتن است؟`,
      promptEn: `A short ${isSpiral ? 'spiral' : 'tied'} RC column has $A_g=${Ag}\\,\\text{mm}^2$, $A_{st}=${Ast}\\,\\text{mm}^2$, $f'_c=${fc}\\,\\text{MPa}$, $f_y=${fy}\\,\\text{MPa}$. Find $\\phi P_{n,\\max}$.`,
      ...opts,
      solutionFa: `$P_0 = 0.85f'_c(A_g-A_{st}) + f_y A_{st} = ${fmt(P0, 0)}\\,\\text{kN}$ و $\\phi P_{n,\\max} = ${phi}(${alpha})P_0 = ${fmt(phiPnMax, 0)}\\,\\text{kN}$.`,
      solutionEn: `$P_0=${fmt(P0, 0)}\\,\\text{kN}$, $\\phi P_{n,\\max} = ${phi}(${alpha})P_0 = ${fmt(phiPnMax, 0)}\\,\\text{kN}$.`,
      examTipFa: 'تنگ‌دار: $\\phi = 0.65, \\alpha = 0.80$؛ مارپیچی: $\\phi = 0.75, \\alpha = 0.85$.',
      examTipEn: 'Tied: $\\phi=0.65, \\alpha=0.80$; Spiral: $\\phi=0.75, \\alpha=0.85$.',
    }));
  });

  // 11. Column slenderness kl_u/r (10)
  const slendCases: Array<[number, number, number, boolean]> = [
    [3600, 400, 0.8, true], [4200, 400, 1.0, false], [3000, 350, 0.85, true],
    [4500, 450, 1.2, false], [3800, 400, 0.9, true], [4000, 350, 1.1, false],
    [3200, 400, 0.75, true], [5000, 500, 1.3, false], [3500, 350, 0.8, true],
    [4800, 400, 1.0, false],
  ];
  slendCases.forEach(([lu, h, k, braced]) => {
    const id = nextId();
    const r = 0.3 * h;
    const klr = (k * lu) / r;
    const opts = buildNumericOptions(id, klr, [(k * lu) / (0.25 * h), (k * lu) / h, lu / r], '', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_rc_column_slenderness',
      patternFa: 'ضریب لاغری ستون بتنی ($k l_u / r$ با $r = 0.3h$)',
      patternEn: 'RC Column Slenderness Ratio ($kl_u/r$ with $r = 0.3h$)',
      difficulty: 1,
      lessonId: 'f5_col_design',
      promptFa: `ستون بتنی مستطیلی در قاب ${braced ? 'مهاردار' : 'بی‌مهار'} دارای $l_u = ${lu}\\,\\text{mm}$، $h = ${h}\\,\\text{mm}$ و $k = ${k}$ است. ضریب لاغری ستون ($k l_u / r$) طبق تقریب آیین‌نامه ($r = 0.3h$) چقدر است؟`,
      promptEn: `A rectangular RC column in a ${braced ? 'nonsway' : 'sway'} frame has $l_u=${lu}\\,\\text{mm}$, $h=${h}\\,\\text{mm}$, $k=${k}$. Using $r=0.3h$, find $kl_u/r$.`,
      ...opts,
      solutionFa: `$r = 0.3h = ${fmt(r, 0)}\\,\\text{mm}$ و $\\frac{k l_u}{r} = ${fmt(klr, 1)}$.`,
      solutionEn: `$r = 0.3h = ${fmt(r, 0)}\\,\\text{mm}$, $kl_u/r = ${fmt(klr, 1)}$.`,
      examTipFa: 'شعاع ژیراسیون تقریبی مستطیل $0.3h$ و دایره $0.25D$ است؛ حد لاغری قاب بی‌مهار ۲۲ است.',
      examTipEn: '$r=0.3h$ (rectangular), $r=0.25D$ (circular); sway threshold is 22.',
    }));
  });

  // 12. Footing two-way punching shear (10)
  const punchCases: Array<[number, number, number, number]> = [
    [400, 400, 400, 25], [500, 500, 500, 25], [400, 600, 400, 25], [450, 450, 450, 36],
    [500, 500, 400, 36], [400, 400, 500, 25], [600, 600, 500, 25], [350, 350, 450, 25],
    [400, 500, 500, 25], [500, 600, 400, 36],
  ];
  punchCases.forEach(([c1, c2, d, fc]) => {
    const id = nextId();
    const bo = 2 * (c1 + d) + 2 * (c2 + d);
    const Vc = (0.33 * Math.sqrt(fc) * bo * d) / 1000;
    const opts = buildNumericOptions(id, Vc, [
      (0.17 * Math.sqrt(fc) * bo * d) / 1000,
      0.75 * Vc,
      (0.33 * Math.sqrt(fc) * 2 * (c1 + c2) * d) / 1000,
    ], 'kN', 0);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_rc_footing_punching',
      patternFa: 'برش پانچ (برش دوطرفه در فاصله $d/2$) در پی منفرد بتنی',
      patternEn: 'Two-Way Punching Shear Capacity in RC Footing',
      difficulty: 2,
      lessonId: 'f5_shear_torsion',
      promptFa: `ستون میانی به ابعاد $${c1}\\times ${c2}\\,\\text{mm}$ روی پی منفردی با $d = ${d}\\,\\text{mm}$ و $f'_c = ${fc}\\,\\text{MPa}$ قرار دارد. ظرفیت اسمی برش پانچ ($V_c = 0.33\\sqrt{f'_c} b_o d$) در فاصله $d/2$ از بر ستون چند کیلونیوتن است؟`,
      promptEn: `An interior $${c1}\\times ${c2}\\,\\text{mm}$ column rests on a footing ($d=${d}\\,\\text{mm}, f'_c=${fc}\\,\\text{MPa}$). Find nominal punching shear strength $V_c = 0.33\\sqrt{f'_c}b_o d$.`,
      ...opts,
      solutionFa: `$b_o = 2(c_1+d)+2(c_2+d) = ${bo}\\,\\text{mm}$ و $V_c = 0.33\\sqrt{${fc}}(${bo})(${d})/1000 = ${fmt(Vc, 0)}\\,\\text{kN}$.`,
      solutionEn: `$b_o = ${bo}\\,\\text{mm}$, $V_c = ${fmt(Vc, 0)}\\,\\text{kN}$.`,
      examTipFa: 'مقطع بحرانی برش یک‌طرفه در $d$ و برش پانچ در $d/2$ از بر ستون است.',
      examTipEn: 'One-way shear is checked at $d$; two-way punching at $d/2$.',
    }));
  });

  // 13. Strength reduction factor φ in transition zone (10)
  const pmCases: Array<[number, number, number]> = [
    [0.002, 0.002, 0.65], [0.005, 0.002, 0.9], [0.0035, 0.002, 0.775], [0.004, 0.002, 0.817],
    [0.003, 0.002, 0.733], [0.0015, 0.002, 0.65], [0.006, 0.002, 0.9], [0.0026, 0.002, 0.7],
    [0.0044, 0.002, 0.85], [0.0038, 0.002, 0.8],
  ];
  pmCases.forEach(([et, ey, phi]) => {
    const id = nextId();
    const opts = buildNumericOptions(id, phi, [0.65, 0.75, 0.9, 0.85, 0.7], '', 3);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_rc_phi_transition',
      patternFa: 'ضریب کاهش مقاومت $\\phi$ در ناحیه انتقالی ستون تنگ‌دار بتنی',
      patternEn: 'Strength Reduction Factor $\\phi$ in Transition Zone',
      difficulty: 2,
      lessonId: 'f5_col_design',
      promptFa: `در یک عضو خمشی-فشاری تنگ‌دار بتنی ($\\epsilon_{ty} = ${ey}$)، کرنش کششی خالص در دورترین آرماتور کششی $\\epsilon_t = ${et}$ است. ضریب کاهش مقاومت $\\phi$ مطابق ACI 318 چقدر است؟`,
      promptEn: `In a tied RC flexural-compression member ($\\epsilon_{ty}=${ey}$), net tensile strain is $\\epsilon_t=${et}$. Find $\\phi$.`,
      ...opts,
      solutionFa: `در ناحیه انتقالی تنگ‌دار $\\phi = 0.65 + (\\epsilon_t - 0.002)\\frac{250}{3}$ (بین $0.65$ و $0.90$): $\\phi = ${fmt(phi, 3)}$.`,
      solutionEn: `Linearly interpolating between $0.65$ ($0.002$) and $0.90$ ($0.005$) gives $\\phi = ${fmt(phi, 3)}$.`,
      examTipFa: 'شیب ناحیه انتقالی برای تنگ‌دار $250/3$ و برای مارپیچی $50$ است.',
      examTipEn: 'Transition slope is $250/3$ (tied) and $50$ (spiral).',
    }));
  });

  // ================= PART B: STEEL STRUCTURES (120 Qs = 12 × 10) =================

  // 14. Tension member net area with staggered holes (10)
  const stagCases: Array<[number, number, number, number, number]> = [
    [200, 10, 22, 60, 75], [240, 12, 24, 50, 100], [180, 10, 20, 40, 80],
    [220, 10, 22, 80, 80], [250, 12, 22, 60, 90], [200, 12, 24, 70, 70],
    [260, 10, 20, 60, 100], [190, 10, 22, 50, 50], [210, 10, 24, 60, 60],
    [240, 10, 22, 80, 100],
  ];
  stagCases.forEach(([b, t, dh, s, g]) => {
    const id = nextId();
    const wNet = b - 2 * dh + (s * s) / (4 * g);
    const An = wNet * t;
    const opts = buildNumericOptions(id, An, [
      (b - 2 * dh) * t,
      (b - dh) * t,
      (b - 2 * dh + (s * s) / (2 * g)) * t,
    ], 'mm^2', 0);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_steel_staggered_net_area',
      patternFa: 'سطح مقطع خالص ($A_n$) ورق کششی با سوراخ‌های زیگزاگی ($s^2/4g$)',
      patternEn: 'Tension Plate Net Area ($A_n$) with Staggered Holes ($s^2/4g$)',
      difficulty: 2,
      lessonId: 'f6_tension',
      promptFa: `ورق کششی فولادی با $b = ${b}\\,\\text{mm}$ و $t = ${t}\\,\\text{mm}$ دارای دو سوراخ زیگزاگی با قطر مؤثر سوراخ $d_h = ${dh}\\,\\text{mm}$، گام $s = ${s}\\,\\text{mm}$ و گام عرضی $g = ${g}\\,\\text{mm}$ است. سطح مقطع خالص ($A_n$) در مسیر شکست زیگزاگی عبوری از دو سوراخ چقدر است؟`,
      promptEn: `A tension plate ($b=${b}\\,\\text{mm}, t=${t}\\,\\text{mm}$) has two staggered holes ($d_h=${dh}, s=${s}, g=${g}\\,\\text{mm}$). Find net area $A_n$ along the zigzag path.`,
      ...opts,
      solutionFa: `$b_n = b - 2d_h + \\frac{s^2}{4g} = ${fmt(wNet, 1)}\\,\\text{mm}$ و $A_n = b_n t = ${fmt(An, 0)}\\,\\text{mm}^2$.`,
      solutionEn: `$b_n = b - 2d_h + s^2/(4g) = ${fmt(wNet, 1)}\\,\\text{mm}$, $A_n = ${fmt(An, 0)}\\,\\text{mm}^2$.`,
      examTipFa: 'در مبحث دهم قطر مؤثر سوراخ برای محاسبه $A_n$ برابر قطر اسمی پیچ $+ 3\\,\\text{mm}$ است.',
      examTipEn: 'Effective hole diameter for net section = nominal bolt diameter + 3 mm.',
    }));
  });

  // 15. Tension member yielding vs fracture LRFD (10)
  const tenCases: Array<[number, number, number, number]> = [
    [3000, 2400, 240, 370], [4000, 3000, 240, 370], [2500, 1800, 240, 370],
    [3500, 2800, 250, 400], [5000, 3600, 240, 370], [3200, 2200, 240, 370],
    [4200, 3400, 250, 400], [2800, 2000, 240, 370], [3600, 2900, 240, 370],
    [4500, 3200, 250, 400],
  ];
  tenCases.forEach(([Ag, Ae, Fy, Fu]) => {
    const id = nextId();
    const py = (0.9 * Fy * Ag) / 1000;
    const pu = (0.75 * Fu * Ae) / 1000;
    const designP = Math.min(py, pu);
    const other = Math.max(py, pu);
    const opts = buildNumericOptions(id, designP, [other, (Fy * Ag) / 1000, (0.9 * Fu * Ae) / 1000], 'kN', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_steel_tension_lrfd',
      patternFa: 'مقاومت کششی طراحی عضو فولادی (تسلیم و گسیختگی)',
      patternEn: 'LRFD Steel Tension Design Strength (Yielding vs Rupture)',
      difficulty: 1,
      lessonId: 'f6_tension',
      promptFa: `عضو کششی فولادی ($F_y = ${Fy}\\,\\text{MPa}, F_u = ${Fu}\\,\\text{MPa}$) دارای $A_g = ${Ag}\\,\\text{mm}^2$ و $A_e = ${Ae}\\,\\text{mm}^2$ است. مقاومت کششی طراحی LRFD ($\\phi_t P_n$) چند کیلونیوتن است؟`,
      promptEn: `A steel tension member ($F_y=${Fy}, F_u=${Fu}\\,\\text{MPa}$) has $A_g=${Ag}, A_e=${Ae}\\,\\text{mm}^2$. Find LRFD design strength $\\phi_t P_n$.`,
      ...opts,
      solutionFa: `تسلیم: $0.9 F_y A_g = ${fmt(py, 1)}$؛ گسیختگی: $0.75 F_u A_e = ${fmt(pu, 1)}$. مقدار حاکم مینیمم دو عدد برابر $${fmt(designP, 1)}\\,\\text{kN}$ است.`,
      solutionEn: `Yielding: ${fmt(py, 1)}, Rupture: ${fmt(pu, 1)}, governing $= ${fmt(designP, 1)}\\,\\text{kN}$.`,
      examTipFa: 'ضریب کاهش مقاومت تسلیم $0.90$ و گسیختگی $0.75$ است.',
      examTipEn: 'LRFD tension factors: $\\phi_t = 0.90$ (yielding), $0.75$ (rupture).',
    }));
  });

  // 16. Block shear rupture capacity (10)
  const bsCases: Array<[number, number, number, number]> = [
    [1600, 1200, 800, 1.0], [2000, 1500, 1000, 1.0], [1800, 1400, 900, 0.5],
    [2400, 1800, 1200, 1.0], [1500, 1100, 700, 1.0], [2200, 1600, 1100, 0.5],
    [1400, 1000, 600, 1.0], [2500, 2000, 1000, 1.0], [1900, 1500, 800, 1.0],
    [1700, 1300, 750, 0.5],
  ];
  bsCases.forEach(([Agv, Anv, Ant, Ubs]) => {
    const id = nextId();
    const r1 = 0.6 * 370 * Anv + Ubs * 370 * Ant;
    const r2 = 0.6 * 240 * Agv + Ubs * 370 * Ant;
    const phiRn = (0.75 * Math.min(r1, r2)) / 1000;
    const opts = buildNumericOptions(id, phiRn, [
      Math.min(r1, r2) / 1000,
      (0.75 * Math.max(r1, r2)) / 1000,
      (0.9 * Math.min(r1, r2)) / 1000,
    ], 'kN', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_steel_block_shear',
      patternFa: 'مقاومت گسیختگی برش بلوکی ($\\phi R_n$) در مبحث دهم',
      patternEn: 'Block Shear Rupture Strength ($\\phi R_n$)',
      difficulty: 2,
      lessonId: 'f6_tension',
      promptFa: `در یک اتصال پیچ‌شده با فولاد ST37 ($F_y=240, F_u=370\\,\\text{MPa}$)، مساحت‌های برش بلوکی $A_{gv}=${Agv}$، $A_{nv}=${Anv}$، $A_{nt}=${Ant}\\,\\text{mm}^2$ و $U_{bs}=${Ubs}$ است. مقاومت طراحی برش بلوکی ($\\phi R_n$ با $\\phi=0.75$) چند کیلونیوتن است؟`,
      promptEn: `A bolted connection ($F_y=240, F_u=370\\,\\text{MPa}$) has $A_{gv}=${Agv}, A_{nv}=${Anv}, A_{nt}=${Ant}\\,\\text{mm}^2, U_{bs}=${Ubs}$. Find $\\phi R_n$.`,
      ...opts,
      solutionFa: `$R_n = \\min(0.6F_u A_{nv}, 0.6F_y A_{gv}) + U_{bs}F_u A_{nt}$ و $\\phi R_n = 0.75 R_n = ${fmt(phiRn, 1)}\\,\\text{kN}$.`,
      solutionEn: `$\\phi R_n = 0.75[\\min(0.6F_uA_{nv}, 0.6F_yA_{gv}) + U_{bs}F_uA_{nt}] = ${fmt(phiRn, 1)}\\,\\text{kN}$.`,
      examTipFa: 'تنش کششی یکنواخت $U_{bs}=1.0$ و غیریکنواخت $U_{bs}=0.5$ است.',
      examTipEn: '$U_{bs} = 1.0$ for uniform tension; $0.5$ for non-uniform tension.',
    }));
  });

  // 17. Steel column flexural buckling Fcr (10)
  const stColCases: Array<[number, number, number]> = [
    [60, 240, 200000], [80, 240, 200000], [100, 240, 200000], [140, 240, 200000],
    [160, 240, 200000], [50, 345, 200000], [90, 240, 200000], [120, 240, 200000],
    [150, 240, 200000], [70, 240, 200000],
  ];
  stColCases.forEach(([klr, Fy, E]) => {
    const id = nextId();
    const Fe = (Math.PI * Math.PI * E) / (klr * klr);
    const limit = 4.71 * Math.sqrt(E / Fy);
    const Fcr = klr <= limit ? Math.pow(0.658, Fy / Fe) * Fy : 0.877 * Fe;
    const opts = buildNumericOptions(id, Fcr, [Fe, 0.9 * Fcr, klr <= limit ? 0.877 * Fe : Math.pow(0.658, Fy / Fe) * Fy], 'MPa', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_steel_column_fcr',
      patternFa: 'تنش بحرانی کمانش خمشی ستون فولادی ($F_{cr}$ مبحث دهم)',
      patternEn: 'AISC 360 Steel Column Critical Buckling Stress ($F_{cr}$)',
      difficulty: 2,
      lessonId: 'f6_frames',
      promptFa: `ستون فولادی فشرده با $F_y = ${Fy}\\,\\text{MPa}$ و $E = 200\\,\\text{GPa}$ دارای ضریب لاغری $KL/r = ${klr}$ است. تنش بحرانی کمانش خمشی ($F_{cr}$) طبق مبحث دهم چند مگاپاسکال است؟`,
      promptEn: `A compact steel column ($F_y=${Fy}\\,\\text{MPa}, E=200\\,\\text{GPa}$) has $KL/r=${klr}$. Find $F_{cr}$ per AISC 360.`,
      ...opts,
      solutionFa: `$F_e = \\frac{\\pi^2 E}{(KL/r)^2} = ${fmt(Fe, 1)}\\,\\text{MPa}$، حد لاغری $4.71\\sqrt{E/F_y} = ${fmt(limit, 1)}$ که منجر به $F_{cr} = ${fmt(Fcr, 1)}\\,\\text{MPa}$ می‌شود.`,
      solutionEn: `$F_e=${fmt(Fe, 1)}\\,\\text{MPa}$, threshold $= ${fmt(limit, 1)}$, giving $F_{cr}=${fmt(Fcr, 1)}\\,\\text{MPa}$.`,
      examTipFa: 'مرز کمانش غیرالاستیک و الاستیک $KL/r = 4.71\\sqrt{E/F_y}$ است.',
      examTipEn: 'Inelastic/elastic boundary is $KL/r = 4.71\\sqrt{E/F_y}$.',
    }));
  });

  // 18. Steel beam plastic moment φMp & shape factor Z/S (10)
  const mpCases: Array<[number, number, number]> = [
    [500, 440, 240], [600, 520, 240], [800, 700, 240], [1000, 880, 240],
    [400, 350, 345], [750, 650, 240], [900, 800, 240], [1200, 1050, 240],
    [550, 480, 345], [650, 570, 240],
  ];
  mpCases.forEach(([ZxCm3, SxCm3, Fy], idx) => {
    const id = nextId();
    const askDesign = idx % 2 === 0;
    const phiMp = (0.9 * ZxCm3 * 1e3 * Fy) / 1e6;
    const phiMy = (0.9 * SxCm3 * 1e3 * Fy) / 1e6;
    const sf = ZxCm3 / SxCm3;
    if (askDesign) {
      const opts = buildNumericOptions(id, phiMp, [phiMp / 0.9, phiMy, (0.75 * ZxCm3 * 1e3 * Fy) / 1e6], 'kN\\cdot m', 1);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'design',
        patternId: 'des_steel_beam_plastic_moment',
        patternFa: 'مقاومت خمشی پلاستیک طراحی تیر فولادی فشرده ($\\phi_b M_p$)',
        patternEn: 'Design Plastic Moment of Compact Steel Beam ($\\phi_b M_p$)',
        difficulty: 1,
        lessonId: 'f6_beams',
        promptFa: `تیر فولادی فشرده با مهار جانبی پیوسته دارای $Z_x = ${ZxCm3}\\,\\text{cm}^3$، $S_x = ${SxCm3}\\,\\text{cm}^3$ و $F_y = ${Fy}\\,\\text{MPa}$ است. مقاومت خمشی طراحی LRFD ($\\phi_b M_n$) چند کیلونیوتن‌متر است؟`,
        promptEn: `A braced compact steel beam has $Z_x=${ZxCm3}\\,\\text{cm}^3$, $S_x=${SxCm3}\\,\\text{cm}^3$, $F_y=${Fy}\\,\\text{MPa}$. Find $\\phi_b M_n$.`,
        ...opts,
        solutionFa: `$\\phi_b M_n = 0.9 Z_x F_y = 0.9(${ZxCm3}\\times 10^3)(${Fy})/10^6 = ${fmt(phiMp, 1)}\\,\\text{kN}\\cdot\\text{m}$.`,
        solutionEn: `$\\phi_b M_p = 0.9 Z_x F_y = ${fmt(phiMp, 1)}\\,\\text{kN}\\cdot\\text{m}$.`,
        examTipFa: 'ضریب شکل مستطیل ۱.۵، دایره ۱.۷ و مقاطع Iشکل حدود ۱.۱۲ تا ۱.۱۵ است.',
        examTipEn: 'Shape factor $Z/S$: 1.5 (rectangle), 1.7 (circle), ~1.12–1.15 (I-shapes).',
      }));
    } else {
      const opts = buildNumericOptions(id, sf, [1 / sf, sf * 1.15, 1.5], '', 3);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'design',
        patternId: 'des_steel_beam_plastic_moment',
        patternFa: 'مقاومت خمشی پلاستیک طراحی تیر فولادی فشرده ($\\phi_b M_p$)',
        patternEn: 'Design Plastic Moment of Compact Steel Beam ($\\phi_b M_p$)',
        difficulty: 1,
        lessonId: 'f6_beams',
        promptFa: `اگر $Z_x = ${ZxCm3}\\,\\text{cm}^3$ و $S_x = ${SxCm3}\\,\\text{cm}^3$ باشد، ضریب شکل ($f = M_p/M_y$) مقطع چقدر است؟`,
        promptEn: `Given $Z_x=${ZxCm3}\\,\\text{cm}^3$ and $S_x=${SxCm3}\\,\\text{cm}^3$, find shape factor $f = M_p/M_y$.`,
        ...opts,
        solutionFa: `$f = Z_x / S_x = ${ZxCm3} / ${SxCm3} = ${fmt(sf, 3)}$.`,
        solutionEn: `$f = Z_x/S_x = ${fmt(sf, 3)}$.`,
        examTipFa: 'ضریب شکل فقط به هندسه مقطع وابسته است و مستقل از $F_y$ است.',
        examTipEn: 'Shape factor depends solely on section geometry.',
      }));
    }
  });

  // 19. LTB moment gradient factor Cb (10)
  const cbCases: Array<[number, number, number, number]> = [
    [100, 100, 100, 100], [100, 50, 0, 50], [100, 75, 50, 25], [120, 90, 60, 30],
    [100, 25, 50, 75], [80, 60, 80, 60], [100, 100, 50, 0], [100, 0, 0, 0],
    [120, 60, 0, 60], [100, 80, 60, 40],
  ];
  cbCases.forEach(([Mmax, MA, MB, MC]) => {
    const id = nextId();
    const Cb = (12.5 * Mmax) / (2.5 * Mmax + 3 * MA + 4 * MB + 3 * MC);
    const opts = buildNumericOptions(id, Cb, [
      (12.5 * Mmax) / (2.5 * Mmax + 3 * MA + 3 * MB + 4 * MC),
      Cb === 1 ? 1.32 : 1.0,
      Cb * 0.8,
    ], '', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_steel_ltb_cb',
      patternFa: 'ضریب گرادیان لنگر ($C_b$) در کمانش پیچشی–جانبی',
      patternEn: 'LTB Moment Gradient Factor ($C_b$)',
      difficulty: 2,
      lessonId: 'f6_beams',
      promptFa: `در طول مهارنشده تیر فولادی، قدرمطلق لنگرها $M_{\\max}=${Mmax}$، $M_A=${MA}$، $M_B=${MB}$ و $M_C=${MC}\\,\\text{kN}\\cdot\\text{m}$ است. ضریب اصلاح کمانش پیچشی–جانبی ($C_b$) چقدر است؟`,
      promptEn: `In an unbraced beam segment, absolute moments are $M_{\\max}=${Mmax}, M_A=${MA}, M_B=${MB}, M_C=${MC}$. Calculate $C_b$.`,
      ...opts,
      solutionFa: `$C_b = \\frac{12.5 M_{\\max}}{2.5 M_{\\max} + 3M_A + 4M_B + 3M_C} = ${fmt(Cb, 2)}$.`,
      solutionEn: `$C_b = \\frac{12.5M_{\\max}}{2.5M_{\\max}+3M_A+4M_B+3M_C} = ${fmt(Cb, 2)}$.`,
      examTipFa: 'لنگر یکنواخت $C_b=1.0$، بار گسترده دو سر ساده $1.14$ و بار متمرکز میانی $1.32$.',
      examTipEn: 'Uniform moment $C_b=1.0$, UDL $1.14$, midspan point load $1.32$.',
    }));
  });

  // 20. Steel rolled I-beam web shear φVn = 1.0 * 0.6 Fy Aw (10)
  const webCases: Array<[number, number, number]> = [
    [300, 7.1, 240], [360, 8.0, 240], [270, 6.6, 240], [400, 8.6, 240], [240, 6.2, 240],
    [330, 7.5, 240], [450, 9.4, 240], [220, 5.9, 240], [300, 7.1, 345], [500, 10.2, 240],
  ];
  webCases.forEach(([d, tw, Fy]) => {
    const id = nextId();
    const phiVn = (1.0 * 0.6 * Fy * d * tw) / 1000;
    const opts = buildNumericOptions(id, phiVn, [0.9 * phiVn, 0.75 * phiVn, (Fy * d * tw) / 1000], 'kN', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_steel_web_shear',
      patternFa: 'مقاومت برشی جان تیرآهن نوردشده ($\\phi_v = 1.0$)',
      patternEn: 'Rolled Steel I-Beam Web Shear Capacity ($\\phi_v = 1.0$)',
      difficulty: 1,
      lessonId: 'f6_beams',
      promptFa: `تیرآهن نوردشده با $d = ${d}\\,\\text{mm}$، $t_w = ${tw}\\,\\text{mm}$ و $F_y = ${Fy}\\,\\text{MPa}$ شرط $h/t_w \\le 2.24\\sqrt{E/F_y}$ را ارضا می‌کند. مقاومت برشی طراحی LRFD ($\\phi_v V_n$) چند کیلونیوتن است؟`,
      promptEn: `A rolled I-beam ($d=${d}\\,\\text{mm}, t_w=${tw}\\,\\text{mm}, F_y=${Fy}\\,\\text{MPa}$) satisfies $h/t_w \\le 2.24\\sqrt{E/F_y}$. Find $\\phi_v V_n$.`,
      ...opts,
      solutionFa: `با $\\phi_v = 1.0$ و $C_v = 1.0$: $\\phi_v V_n = 0.6 F_y d t_w = ${fmt(phiVn, 1)}\\,\\text{kN}$.`,
      solutionEn: `With $\\phi_v=1.0, C_v=1.0$: $\\phi_v V_n = 0.6 F_y d t_w = ${fmt(phiVn, 1)}\\,\\text{kN}$.`,
      examTipFa: 'برای جان تیرآهن نوردشده غیرلاغر $\\phi_v = 1.0$ است نه $0.90$.',
      examTipEn: 'Rolled I-beam webs meeting the compactness limit use $\\phi_v = 1.0$.',
    }));
  });

  // 21. Beam-column LRFD interaction (H1-1a vs H1-1b) (10)
  const bcCases: Array<[number, number, number, number]> = [
    [400, 1000, 120, 300], [150, 1000, 180, 300], [600, 1200, 150, 400], [200, 1500, 210, 300],
    [300, 1000, 160, 320], [180, 1200, 240, 300], [500, 1000, 135, 300], [120, 1000, 200, 250],
    [350, 1000, 180, 360], [240, 1200, 180, 400],
  ];
  bcCases.forEach(([Pu, Pc, Mu, Mc]) => {
    const id = nextId();
    const pr = Pu / Pc;
    const mr = Mu / Mc;
    const ratio = pr >= 0.2 ? pr + (8 / 9) * mr : pr / 2 + mr;
    const wrongBranch = pr >= 0.2 ? pr / 2 + mr : pr + (8 / 9) * mr;
    const opts = buildNumericOptions(id, ratio, [wrongBranch, pr + mr, ratio * 0.85], '', 3);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_steel_beam_column_interaction',
      patternFa: 'اندرکنش تیر–ستون فولادی (H1-1a و H1-1b)',
      patternEn: 'AISC 360 Beam-Column Interaction (H1-1a & H1-1b)',
      difficulty: 2,
      lessonId: 'f6_frames',
      promptFa: `برای تیر–ستون فولادی با خمش یک‌محوره، $P_u = ${Pu}\\,\\text{kN}$، $\\phi_c P_n = ${Pc}\\,\\text{kN}$، $M_u = ${Mu}\\,\\text{kN}\\cdot\\text{m}$ و $\\phi_b M_n = ${Mc}\\,\\text{kN}\\cdot\\text{m}$ است. نسبت اندرکنش (DCR) طبق مبحث دهم چقدر است؟`,
      promptEn: `A steel beam-column has $P_u=${Pu}, \\phi_c P_n=${Pc}\\,\\text{kN}$, $M_u=${Mu}, \\phi_b M_n=${Mc}\\,\\text{kN}\\cdot\\text{m}$. Calculate AISC H1-1 ratio.`,
      ...opts,
      solutionFa: `$P_u/P_c = ${fmt(pr, 3)} ${pr >= 0.2 ? '\\ge' : '<'} 0.2$، پس ${pr >= 0.2 ? 'H1-1a' : 'H1-1b'} حاکم است و نسبت برابر $${fmt(ratio, 3)}$ می‌شود.`,
      solutionEn: `$P_u/P_c = ${fmt(pr, 3)}$ selects ${pr >= 0.2 ? 'H1-1a' : 'H1-1b'}, yielding ${fmt(ratio, 3)}.`,
      examTipFa: 'مرز انتخاب بین دو رابطه H1-1a و H1-1b نسبت محوری $0.20$ است.',
      examTipEn: 'Threshold between H1-1a and H1-1b is $P_r/P_c = 0.20$.',
    }));
  });

  // 22. High-strength bolt shear capacity (10)
  const boltCases: Array<[number, number, boolean, number]> = [
    [20, 4, false, 372], [20, 4, true, 469], [22, 6, false, 372], [16, 4, true, 372],
    [24, 2, true, 469], [20, 6, false, 469], [22, 4, true, 372], [16, 6, false, 372],
    [20, 5, true, 372], [24, 4, false, 372],
  ];
  boltCases.forEach(([d, nBolts, dblShear, Fnv]) => {
    const id = nextId();
    const Ab = (Math.PI * d * d) / 4;
    const planes = dblShear ? 2 : 1;
    const phiRn = (0.75 * Fnv * Ab * planes * nBolts) / 1000;
    const opts = buildNumericOptions(id, phiRn, [
      phiRn / 0.75,
      dblShear ? phiRn / 2 : phiRn * 2,
      phiRn * 0.9,
    ], 'kN', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_steel_bolt_shear',
      patternFa: 'مقاومت برشی اتصال پیچ‌شده (تک‌برش و دوبرش)',
      patternEn: 'High-Strength Bolt Shear Capacity (Single & Double Shear)',
      difficulty: 1,
      lessonId: 'f6_bolted',
      promptFa: `اتصالی شامل $${nBolts}$ پیچ M${d} با $F_{nv} = ${Fnv}\\,\\text{MPa}$ در حالت **${dblShear ? 'دوبرش' : 'تک‌برش'}** است. مقاومت برشی طراحی LRFD ($\\phi = 0.75$) چقدر است؟`,
      promptEn: `A connection has $${nBolts}$ M${d} bolts ($F_{nv}=${Fnv}\\,\\text{MPa}$) in **${dblShear ? 'double' : 'single'} shear**. Find LRFD bolt shear strength ($\\phi=0.75$).`,
      ...opts,
      solutionFa: `$A_b = \\frac{\\pi(${d})^2}{4} = ${fmt(Ab, 1)}\\,\\text{mm}^2$ و $\\phi R_n = 0.75(${nBolts})(${planes})(${Fnv})A_b/1000 = ${fmt(phiRn, 1)}\\,\\text{kN}$.`,
      solutionEn: `$A_b=${fmt(Ab, 1)}\\,\\text{mm}^2$, $\\phi R_n = ${fmt(phiRn, 1)}\\,\\text{kN}$.`,
      examTipFa: 'A325-N ($F_{nv}=372$) و A325-X ($F_{nv}=469\\,\\text{MPa}$).',
      examTipEn: 'A325-N ($F_{nv}=372\\,\\text{MPa}$) vs A325-X ($F_{nv}=469\\,\\text{MPa}$).',
    }));
  });

  // 23. Eccentrically loaded bolt group (elastic vector method) (10)
  const eccBoltCases: Array<[number, number, number]> = [
    [100, 200, 100], [120, 150, 100], [80, 250, 100], [160, 200, 80], [100, 300, 150],
    [140, 200, 100], [90, 240, 120], [120, 200, 80], [150, 160, 100], [100, 240, 120],
  ];
  eccBoltCases.forEach(([P, e, d]) => {
    const id = nextId();
    const Fv = P / 4;
    const Fh = (0.3 * P * e) / d;
    const Rmax = Math.hypot(Fv, Fh);
    const opts = buildNumericOptions(id, Rmax, [Fv + Fh, Fh, Math.hypot(Fv, (0.5 * P * e) / d)], 'kN', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_steel_eccentric_bolts',
      patternFa: 'گروه پیچ تحت بار برون‌مرکز در صفحه (روش الاستیک)',
      patternEn: 'In-Plane Eccentrically Loaded Bolt Group (Elastic Method)',
      difficulty: 3,
      lessonId: 'f6_bolted',
      promptFa: `گروه پیچی متشکل از ۴ پیچ در یک ردیف قائم با فاصله $d = ${d}\\,\\text{mm}$، تحت بار قائم $P = ${P}\\,\\text{kN}$ با خروج از مرکز افقی $e = ${e}\\,\\text{mm}$ است. به روش الاستیک، حداکثر نیروی برآیند در بحرانی‌ترین پیچ چقدر است؟`,
      promptEn: `A vertical line of 4 bolts spaced at $d=${d}\\,\\text{mm}$ carries vertical load $P=${P}\\,\\text{kN}$ at eccentricity $e=${e}\\,\\text{mm}$. Find max resultant bolt force (elastic method).`,
      ...opts,
      solutionFa: `$\\sum r_i^2 = 5d^2$، $F_v = P/4 = ${fmt(Fv, 1)}$، $F_h = \\frac{0.3Pe}{d} = ${fmt(Fh, 1)}$ و $R_{\\max} = \\sqrt{F_v^2 + F_h^2} = ${fmt(Rmax, 1)}\\,\\text{kN}$.`,
      solutionEn: `$\\sum y^2 = 5d^2$, $F_v=${fmt(Fv, 1)}$, $F_h=${fmt(Fh, 1)}$, $R_{\\max}=${fmt(Rmax, 1)}\\,\\text{kN}$.`,
      examTipFa: 'در یک ردیف قائم، برش مستقیم عمود بر نیروی پیچشی است (فیثاغورس).',
      examTipEn: 'Direct shear and torsional force are perpendicular in a single vertical line.',
    }));
  });

  // 24. Fillet weld LRFD design strength (10)
  const weldCases: Array<[number, number, number, boolean]> = [
    [6, 200, 480, false], [8, 150, 480, false], [6, 200, 480, true], [10, 120, 480, false],
    [8, 180, 420, false], [6, 250, 480, true], [8, 100, 480, true], [10, 150, 420, false],
    [6, 300, 480, false], [8, 200, 480, true],
  ];
  weldCases.forEach(([w, L, Fexx, isTransverse]) => {
    const id = nextId();
    const mult = isTransverse ? 1.5 : 1.0;
    const phiRn = (0.75 * 0.6 * Fexx * mult * 0.707 * w * L) / 1000;
    const opts = buildNumericOptions(id, phiRn, [
      isTransverse ? phiRn / 1.5 : phiRn * 1.5,
      phiRn / 0.707,
      phiRn / 0.75,
    ], 'kN', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_steel_fillet_weld',
      patternFa: 'مقاومت طراحی جوش گوشه طولی و عرضی',
      patternEn: 'Fillet Weld LRFD Capacity (Longitudinal & Transverse)',
      difficulty: 2,
      lessonId: 'f6_welded',
      promptFa: `جوش گوشه **${isTransverse ? 'عرضی (عمود بر نیرو)' : 'طولی (موازی نیرو)'}** با بعد ساق $w = ${w}\\,\\text{mm}$، طول مؤثر $L = ${L}\\,\\text{mm}$ و $F_{EXX} = ${Fexx}\\,\\text{MPa}$ مفروض است. با لحاظ ضریب زاویه بار، مقاومت طراحی LRFD ($\\phi = 0.75$) چند کیلونیوتن است؟`,
      promptEn: `A **${isTransverse ? 'transverse ($90^\\circ$)' : 'longitudinal ($0^\\circ$)'}** fillet weld ($w=${w}, L=${L}\\,\\text{mm}, F_{EXX}=${Fexx}\\,\\text{MPa}$) is loaded. Find LRFD design strength ($\\phi=0.75$).`,
      ...opts,
      solutionFa: `$\\phi R_n = 0.75(0.6\\times ${Fexx}\\times ${mult})(0.707\\times ${w})(${L})/1000 = ${fmt(phiRn, 1)}\\,\\text{kN}$.`,
      solutionEn: `$\\phi R_n = 0.75(0.6 F_{EXX}\\times ${mult})(0.707 w L)/1000 = ${fmt(phiRn, 1)}\\,\\text{kN}$.`,
      examTipFa: 'مقاومت جوش عرضی ۱.۵ برابر جوش طولی است اما شکل‌پذیری آن کمتر است.',
      examTipEn: 'Transverse fillet welds have 1.5× strength but lower ductility.',
    }));
  });

  // 25. Standard 2800 seismic base shear V = C W (10)
  const seisCases: Array<[number, number, number, number, number]> = [
    [0.35, 2.5, 1.0, 7.5, 6000], [0.3, 2.0, 1.2, 6.0, 5000], [0.35, 2.75, 1.0, 5.0, 8000],
    [0.25, 2.5, 1.0, 5.0, 4000], [0.35, 2.0, 1.2, 7.0, 7000], [0.3, 2.5, 1.0, 7.5, 9000],
    [0.35, 2.4, 1.0, 6.0, 5000], [0.2, 2.5, 1.0, 5.0, 10000], [0.35, 2.2, 1.4, 7.0, 6000],
    [0.3, 2.6, 1.0, 6.5, 5000],
  ];
  seisCases.forEach(([A, B, I, Ru, W]) => {
    const id = nextId();
    const C = (A * B * I) / Ru;
    const V = C * W;
    const opts = buildNumericOptions(id, V, [(A * B * W) / Ru, V * 1.4, V * 0.7], 'kN', 0);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_seismic_2800_base_shear',
      patternFa: 'برش پایه لرزه‌ای استاندارد ۲۸۰۰ ($V = \\frac{ABI}{R_u}W$)',
      patternEn: 'Standard 2800 Seismic Base Shear ($V = \\frac{ABI}{R_u}W$)',
      difficulty: 1,
      lessonId: 'f6_frames',
      promptFa: `ساختمانی با وزن لرزه‌ای $W = ${W}\\,\\text{kN}$ دارای $A = ${A}$، $B = ${B}$، $I = ${I}$ و $R_u = ${Ru}$ است. نیروی برش پایه لرزه‌ای طرح ($V$) چند کیلونیوتن است؟`,
      promptEn: `A building ($W=${W}\\,\\text{kN}$) has $A=${A}, B=${B}, I=${I}, R_u=${Ru}$. Find design seismic base shear $V$.`,
      ...opts,
      solutionFa: `$C = \\frac{ABI}{R_u} = ${fmt(C, 4)}$ و $V = CW = ${fmt(V, 0)}\\,\\text{kN}$.`,
      solutionEn: `$C = ABI/R_u = ${fmt(C, 4)}$, $V = CW = ${fmt(V, 0)}\\,\\text{kN}$.`,
      examTipFa: 'در استاندارد ۲۸۰۰، حداقل ضریب زلزله $C_{\\min} = 0.12 A I$ است.',
      examTipEn: 'Standard 2800 requires $C \\ge 0.12 A I$.',
    }));
  });

  // ================= PART C: HIGHWAY & PAVEMENT (100 Qs = 10 × 10) =================

  // 26. Stopping Sight Distance (SSD) on grades (10)
  const ssdCases: Array<[number, number, number]> = [
    [80, 0.35, 0], [100, 0.35, -0.04], [60, 0.35, 0.05], [90, 0.35, -0.03], [70, 0.35, 0],
    [110, 0.35, -0.05], [80, 0.35, 0.04], [100, 0.35, 0], [60, 0.35, -0.06], [90, 0.35, 0.03],
  ];
  ssdCases.forEach(([V, aOverG, G]) => {
    const id = nextId();
    const d1 = 0.278 * V * 2.5;
    const d2 = (V * V) / (254 * (aOverG + G));
    const ssd = d1 + d2;
    const opts = buildNumericOptions(id, ssd, [
      d1 + (V * V) / (254 * (aOverG - G + (G === 0 ? 0.05 : 0))),
      d2,
      ssd * 0.8,
    ], 'm', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_hw_ssd',
      patternFa: 'مسافت دید توقف (SSD) در مسیر افقی و شیب‌دار',
      patternEn: 'Stopping Sight Distance (SSD) on Level & Graded Roads',
      difficulty: 1,
      lessonId: 'f4_curves',
      promptFa: `در راهی با سرعت طرح $V = ${V}\\,\\text{km/h}$، زمان عکس‌العمل $t = 2.5\\,\\text{s}$، ضریب اصطکاک ترمز $f = ${aOverG}$ و شیب طولی $G = ${fmt(G * 100, 0)}\\%$، مسافت دید توقف (SSD) چند متر است؟`,
      promptEn: `Find SSD for $V=${V}\\,\\text{km/h}$, $t=2.5\\,\\text{s}$, $f=${aOverG}$, and grade $G=${fmt(G * 100, 0)}\\%$.`,
      ...opts,
      solutionFa: `$SSD = 0.278Vt + \\frac{V^2}{254(f+G)} = ${fmt(d1, 1)} + ${fmt(d2, 1)} = ${fmt(ssd, 1)}\\,\\text{m}$.`,
      solutionEn: `$SSD = 0.278Vt + V^2/[254(f+G)] = ${fmt(ssd, 1)}\\,\\text{m}$.`,
      examTipFa: 'در سرازیری $G$ منفی است، بنابراین مسافت دید توقف بلندتر و بحرانی‌تر می‌شود.',
      examTipEn: 'Downgrades have negative $G$, lengthening stopping distance.',
    }));
  });

  // 27. Horizontal curve minimum radius R_min (10)
  const hCurveCases: Array<[number, number, number]> = [
    [100, 0.08, 0.12], [80, 0.06, 0.14], [120, 0.08, 0.09], [90, 0.07, 0.13], [60, 0.06, 0.15],
    [110, 0.08, 0.11], [70, 0.06, 0.14], [100, 0.06, 0.12], [80, 0.08, 0.14], [90, 0.06, 0.12],
  ];
  hCurveCases.forEach(([V, e, f]) => {
    const id = nextId();
    const Rmin = (V * V) / (127 * (e + f));
    const opts = buildNumericOptions(id, Rmin, [
      (V * V) / (127 * Math.max(0.02, f - e)),
      (V * V) / (254 * (e + f)),
      Rmin * 1.25,
    ], 'm', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_hw_horizontal_curve',
      patternFa: 'حداقل شعاع قوس افقی ($R_{\\min} = \\frac{V^2}{127(e+f)}$)',
      patternEn: 'Horizontal Curve Minimum Radius ($R_{\\min}$)',
      difficulty: 1,
      lessonId: 'f4_curves',
      promptFa: `در قوس افقی با $V = ${V}\\,\\text{km/h}$، $e_{\\max} = ${fmt(e * 100, 0)}\\%$ و $f_s = ${f}$، حداقل شعاع مجاز قوس ($R_{\\min}$) چند متر است؟`,
      promptEn: `Find minimum horizontal curve radius $R_{\\min}$ for $V=${V}\\,\\text{km/h}$, $e_{\\max}=${fmt(e * 100, 0)}\\%$, $f_s=${f}$.`,
      ...opts,
      solutionFa: `$R_{\\min} = \\frac{V^2}{127(e+f_s)} = ${fmt(Rmin, 1)}\\,\\text{m}$.`,
      solutionEn: `$R_{\\min} = V^2/[127(e+f_s)] = ${fmt(Rmin, 1)}\\,\\text{m}$.`,
      examTipFa: 'ثابت مخرج SSD برابر ۲۵۴ و ثابت مخرج شعاع قوس افقی برابر ۱۲۷ است.',
      examTipEn: 'Metric denominator is 254 for SSD and 127 for horizontal curve radius.',
    }));
  });

  // 28. Spiral transition curve minimum length (10)
  const spiralCases: Array<[number, number, number]> = [
    [90, 300, 0.6], [100, 400, 0.5], [80, 250, 0.6], [120, 600, 0.5], [70, 200, 0.6],
    [100, 500, 0.4], [110, 450, 0.6], [80, 320, 0.5], [90, 360, 0.5], [60, 150, 0.6],
  ];
  spiralCases.forEach(([V, R, C]) => {
    const id = nextId();
    const Ls = Math.pow(V / 3.6, 3) / (R * C);
    const opts = buildNumericOptions(id, Ls, [Ls * 1.5, Ls * 0.5, (V * V) / (127 * R)], 'm', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_hw_spiral_length',
      patternFa: 'حداقل طول قوس اتصال کلوتوئید (معیار نرخ شتاب گریز از مرکز $C$)',
      patternEn: 'Minimum Spiral Transition Length (Comfort Criterion)',
      difficulty: 2,
      lessonId: 'f4_curves',
      promptFa: `قوس افقی به شعاع $R = ${R}\\,\\text{m}$ با سرعت طرح $V = ${V}\\,\\text{km/h}$ و نرخ تغییر شتاب گریز از مرکز $C = ${C}\\,\\text{m/s}^3$ طراحی می‌شود. حداقل طول قوس اتصال کلوتوئید ($L_s$) چند متر است؟`,
      promptEn: `A horizontal curve ($R=${R}\\,\\text{m}, V=${V}\\,\\text{km/h}$) uses $C=${C}\\,\\text{m/s}^3$. Find minimum spiral length $L_s$.`,
      ...opts,
      solutionFa: `$L_s = \\frac{V^3}{46.656 R C} = ${fmt(Ls, 1)}\\,\\text{m}$.`,
      solutionEn: `$L_s = 0.0214 V^3/(RC) = ${fmt(Ls, 1)}\\,\\text{m}$.`,
      examTipFa: 'ضریب متریک $1/3.6^3 \\approx 0.0214$ است.',
      examTipEn: 'Metric spiral formula: $L_s = 0.0214 V^3/(RC)$.',
    }));
  });

  // 29. Crest vertical curve minimum length (10)
  const crestCases: Array<[number, number, number]> = [
    [150, 3, -2], [180, 4, -2], [120, 2, -3], [200, 3, -4], [140, 2.5, -2.5],
    [160, 4, -3], [130, 3, -3], [220, 4, -4], [100, 2, -2], [170, 3.5, -2.5],
  ];
  crestCases.forEach(([S, g1, g2]) => {
    const id = nextId();
    const A = Math.abs(g1 - g2);
    const L = (A * S * S) / 658;
    const opts = buildNumericOptions(id, L, [(A * S * S) / 404, 2 * S - 658 / A, L * 0.7], 'm', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_hw_crest_vertical_curve',
      patternFa: 'حداقل طول قوس قائم محدب (معیار AASHTO: $L = AS^2/658$)',
      patternEn: 'Crest Vertical Curve Minimum Length ($L = AS^2/658$)',
      difficulty: 2,
      lessonId: 'f4_curves',
      promptFa: `قوس قائم محدبی شیب $+${g1}\\%$ را به شیب $${g2}\\%$ متصل می‌کند. اگر $S = ${S}\\,\\text{m}$ باشد (ثابت آشتو ۶۵۸، فرض $S < L$)، حداقل طول قوس ($L$) چند متر است؟`,
      promptEn: `A crest vertical curve joins $+${g1}\\%$ to $${g2}\\%$ with $S=${S}\\,\\text{m}$ (AASHTO constant 658, $S<L$). Find minimum length $L$.`,
      ...opts,
      solutionFa: `$A = |${g1} - (${g2})| = ${fmt(A, 1)}\\%$ و $L = \\frac{AS^2}{658} = ${fmt(L, 1)}\\,\\text{m}$.`,
      solutionEn: `$A = ${fmt(A, 1)}\\%$, $L = AS^2/658 = ${fmt(L, 1)}\\,\\text{m}$.`,
      examTipFa: 'اگر $L < S$ شد، باید از رابطه $L = 2S - 658/A$ استفاده کنید.',
      examTipEn: 'Verify $S < L$; otherwise switch to $L = 2S - 658/A$.',
    }));
  });

  // 30. Vertical curve turning point (high/low point) (10)
  const turnCases: Array<[number, number, number, number]> = [
    [3, -2, 200, 100], [4, -4, 320, 120], [2, -3, 250, 80], [-3, 2, 200, 95],
    [3.5, -1.5, 200, 110], [-4, 2, 300, 150], [2.4, -3.6, 300, 90], [-2, 4, 240, 105],
    [5, -3, 400, 200], [-3, 3, 180, 100],
  ];
  turnCases.forEach(([g1, g2, L, elBvc], idx) => {
    const id = nextId();
    const x = (g1 * L) / (g1 - g2);
    const r = (g2 - g1) / L;
    const elTurn = elBvc + (g1 / 100) * x + 0.5 * (r / 100) * x * x;
    const askEl = idx % 2 === 1;
    const opts = askEl
      ? buildNumericOptions(id, elTurn, [elBvc + (g1 / 100) * x, elBvc, elTurn + 1.5], 'm', 2)
      : buildNumericOptions(id, x, [L - x, L / 2, (Math.abs(g2) * L) / Math.abs(g1 - g2) + 20], 'm', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_hw_vertical_turning_point',
      patternFa: 'مکان و رقوم نقطه اوج یا قعر قوس قائم سهموی',
      patternEn: 'High/Low Turning Point of Parabolic Vertical Curve',
      difficulty: 2,
      lessonId: 'f4_curves',
      promptFa: `در یک قوس قائم متقارن با $L = ${L}\\,\\text{m}$، $g_1 = ${g1}\\%$، $g_2 = ${g2}\\%$ و رقوم PVC برابر $${elBvc}\\,\\text{m}$، ${askEl ? 'رقوم نقطه اوج (یا قعر) قوس' : 'فاصله افقی نقطه اوج (یا قعر) از شروع قوس ($x$)'} چند متر است؟`,
      promptEn: `A symmetric vertical curve ($L=${L}\\,\\text{m}, g_1=${g1}\\%, g_2=${g2}\\%, \\text{Elev}_{PVC}=${elBvc}\\,\\text{m}$) has a turning point. Find its ${askEl ? 'elevation' : 'distance $x$ from PVC'}.`,
      ...opts,
      solutionFa: `$x = \\frac{g_1 L}{g_1 - g_2} = ${fmt(x, 1)}\\,\\text{m}$.${askEl ? ` رقوم برابر $${fmt(elTurn, 2)}\\,\\text{m}$ است.` : ''}`,
      solutionEn: `$x = g_1 L / (g_1 - g_2) = ${fmt(x, 1)}\\,\\text{m}$.${askEl ? ` Elevation $= ${fmt(elTurn, 2)}\\,\\text{m}$.` : ''}`,
      examTipFa: 'نقطه اوج یا قعر فقط وقتی داخل قوس است که $g_1$ و $g_2$ مختلف‌العلامت باشند.',
      examTipEn: 'A turning point exists inside the curve only when $g_1$ and $g_2$ have opposite signs.',
    }));
  });

  // 31. Earthwork volume: Prismoidal formula (10)
  const earthCases: Array<[number, number, number, number]> = [
    [20, 40, 30, 50], [30, 50, 36, 40], [16, 36, 25, 60], [24, 48, 34, 50],
    [10, 30, 18, 40], [40, 60, 48, 30], [25, 45, 34, 50], [18, 42, 28, 60],
    [32, 56, 42, 40], [20, 50, 32, 50],
  ];
  earthCases.forEach(([A1, A2, Am, L]) => {
    const id = nextId();
    const Vprism = (L / 6) * (A1 + 4 * Am + A2);
    const Vavg = (L / 2) * (A1 + A2);
    const opts = buildNumericOptions(id, Vprism, [Vavg, L * Am, (L / 3) * (A1 + Am + A2)], 'm^3', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_hw_earthwork_prismoidal',
      patternFa: 'حجم عملیات خاکی به روش منشورواره (پریزموئیدال)',
      patternEn: 'Earthwork Volume: Prismoidal Formula',
      difficulty: 1,
      lessonId: 'f4_earthwork',
      promptFa: `در قطعه خاکی به طول $L = ${L}\\,\\text{m}$، مساحت مقاطع $A_1=${A1}$، $A_m=${Am}$ و $A_2=${A2}\\,\\text{m}^2$ است. حجم دقیق به روش منشورواره (پریزموئیدال) چند متر مکعب است؟`,
      promptEn: `An earthwork segment ($L=${L}\\,\\text{m}$) has $A_1=${A1}, A_m=${Am}, A_2=${A2}\\,\\text{m}^2$. Find prismoidal volume.`,
      ...opts,
      solutionFa: `$V_p = \\frac{L}{6}(A_1 + 4A_m + A_2) = ${fmt(Vprism, 1)}\\,\\text{m}^3$.`,
      solutionEn: `$V_p = (L/6)(A_1 + 4A_m + A_2) = ${fmt(Vprism, 1)}\\,\\text{m}^3$.`,
      examTipFa: 'روش میانگین سطوح انتهایی معمولاً حجم را بیشتر از روش دقیق منشورواره برآورد می‌کند.',
      examTipEn: 'Average-end-area usually overestimates volume compared to prismoidal.',
    }));
  });

  // 32. Marshall asphalt mix volumetrics: Va & VFA (10)
  const marshCases: Array<[number, number, number]> = [
    [2.35, 2.45, 16], [2.32, 2.44, 15], [2.38, 2.48, 14], [2.3, 2.42, 16],
    [2.36, 2.46, 15], [2.34, 2.45, 17], [2.31, 2.4, 14], [2.37, 2.49, 16],
    [2.33, 2.43, 15], [2.29, 2.41, 16],
  ];
  marshCases.forEach(([Gmb, Gmm, VMA], idx) => {
    const id = nextId();
    const Va = ((Gmm - Gmb) / Gmm) * 100;
    const VFA = ((VMA - Va) / VMA) * 100;
    const askVfa = idx % 2 === 1;
    const opts = askVfa
      ? buildNumericOptions(id, VFA, [(Va / VMA) * 100, VFA - 10, Math.min(98, VFA + 8)], '\\%', 1)
      : buildNumericOptions(id, Va, [((Gmm - Gmb) / Gmb) * 100, VMA - Va, Va * 1.5], '\\%', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_hw_marshall_volumetrics',
      patternFa: 'تحلیل حجمی مخلوط آسفالتی مارشال ($V_a$ و $VFA$)',
      patternEn: 'Marshall Asphalt Mix Volumetrics ($V_a$ & $VFA$)',
      difficulty: 2,
      lessonId: 'f4_materials',
      promptFa: `در نمونه آسفالت گرم، $G_{mb} = ${Gmb}$، $G_{mm} = ${Gmm}$ و $VMA = ${VMA}\\%$ است. ${askVfa ? 'درصد فضای خالی پرشده با قیر ($VFA$)' : 'درصد فضای خالی هوا ($V_a$)'} چقدر است؟`,
      promptEn: `An HMA sample has $G_{mb}=${Gmb}, G_{mm}=${Gmm}, VMA=${VMA}\\%$. Calculate ${askVfa ? '$VFA$' : 'Air Voids $V_a$'} (%).`,
      ...opts,
      solutionFa: `$V_a = \\frac{G_{mm}-G_{mb}}{G_{mm}}\\times 100 = ${fmt(Va, 2)}\\%$.${askVfa ? ` $VFA = \\frac{VMA-V_a}{VMA}\\times 100 = ${fmt(VFA, 1)}\\%$.` : ''}`,
      solutionEn: `$V_a = ${fmt(Va, 2)}\\%$.${askVfa ? ` $VFA = (VMA-V_a)/VMA\\times 100 = ${fmt(VFA, 1)}\\%$.` : ''}`,
      examTipFa: 'فضای خالی هوا در طراحی مارشال معمولاً روی ۴٪ (بازه ۳ تا ۵٪) تنظیم می‌شود.',
      examTipEn: 'Target design air voids $V_a$ in Marshall mix design is 4% (range 3–5%).',
    }));
  });

  // 33. AASHTO 1993 flexible pavement Structural Number SN (10)
  const snCases: Array<[number, number, number, number]> = [
    [10, 20, 30, 1.0], [12, 25, 30, 0.9], [15, 20, 25, 1.0], [10, 30, 40, 0.8],
    [14, 20, 35, 1.0], [12, 20, 25, 1.1], [8, 25, 30, 1.0], [15, 25, 30, 0.9],
    [10, 25, 35, 1.0], [12, 30, 30, 0.85],
  ];
  snCases.forEach(([d1Cm, d2Cm, d3Cm, m]) => {
    const id = nextId();
    const d1 = d1Cm / 2.54;
    const d2 = d2Cm / 2.54;
    const d3 = d3Cm / 2.54;
    const SN = 0.44 * d1 + 0.14 * d2 * m + 0.11 * d3 * m;
    const opts = buildNumericOptions(id, SN, [SN * 2.54, SN + 0.65, SN * 0.75], '', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_hw_aashto_sn',
      patternFa: 'عدد سازه‌ای روسازی انعطاف‌پذیر آشتو ۱۹۹۳ ($SN$)',
      patternEn: 'AASHTO 1993 Flexible Pavement Structural Number ($SN$)',
      difficulty: 2,
      lessonId: 'f4_flex_pave',
      promptFa: `روسازی آسفالتی شامل رویه $${d1Cm}\\,\\text{cm}$ ($a_1=0.44$)، اساس $${d2Cm}\\,\\text{cm}$ ($a_2=0.14$) و زیراساس $${d3Cm}\\,\\text{cm}$ ($a_3=0.11$) با $m_2=m_3=${m}$ است. عدد سازه‌ای ($SN$) به سیستم اینچی آشتو چقدر است؟ ($1\\,\\text{in}=2.54\\,\\text{cm}$)`,
      promptEn: `A flexible pavement has HMA $${d1Cm}\\,\\text{cm}$ ($a_1=0.44$), base $${d2Cm}\\,\\text{cm}$ ($a_2=0.14$), subbase $${d3Cm}\\,\\text{cm}$ ($a_3=0.11$) with $m_2=m_3=${m}$. Find AASHTO $SN$ (in inches).`,
      ...opts,
      solutionFa: `با تبدیل ضخامت‌ها به اینچ: $SN = a_1 D_1 + a_2 D_2 m_2 + a_3 D_3 m_3 = ${fmt(SN, 2)}$.`,
      solutionEn: `$SN = a_1D_1 + a_2D_2m_2 + a_3D_3m_3 = ${fmt(SN, 2)}$ (with $D_i$ in inches).`,
      examTipFa: 'لایه رویه آسفالتی ضریب زهکشی ($m_1$) ندارد و ضخامت‌ها باید به اینچ تبدیل شوند.',
      examTipEn: 'HMA surface has no drainage factor $m_1$, and thicknesses must be in inches.',
    }));
  });

  // 34. ESAL fourth-power law (10)
  const esalCases: Array<[number, number]> = [
    [10, 8.2], [12, 8.2], [13, 8.2], [16.4, 8.2], [9, 8.2],
    [11, 8.2], [14, 8.2], [6, 8.2], [15, 8.2], [10.5, 8.2],
  ];
  esalCases.forEach(([W, Ws]) => {
    const id = nextId();
    const LEF = Math.pow(W / Ws, 4);
    const opts = buildNumericOptions(id, LEF, [Math.pow(W / Ws, 2), Math.pow(W / Ws, 3), W / Ws], '', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_hw_esal_fourth_power',
      patternFa: 'ضریب هم‌ارزی بار محوری (قانون توان چهارم آشتو - ESAL)',
      patternEn: 'Load Equivalency Factor (AASHTO Fourth-Power Law)',
      difficulty: 1,
      lessonId: 'f4_flex_pave',
      promptFa: `مطابق قانون توان چهارم آشتو، ضریب هم‌ارزی بار (LEF) برای یک محور منفرد $${W}$ تنی نسبت به محور استاندارد $${Ws}$ تنی چقدر است؟`,
      promptEn: `By the AASHTO fourth-power law, find LEF for a $${W}$-ton single axle relative to the standard $${Ws}$-ton axle.`,
      ...opts,
      solutionFa: `$LEF \\approx \\left(\\frac{${W}}{${Ws}}\\right)^4 = ${fmt(LEF, 2)}$.`,
      solutionEn: `$LEF = (${W}/${Ws})^4 = ${fmt(LEF, 2)}$.`,
      examTipFa: 'دو برابر شدن وزن محور، تخریب روسازی را $2^4 = 16$ برابر می‌کند!',
      examTipEn: 'Doubling axle weight increases pavement damage 16-fold ($2^4$).',
    }));
  });

  // 35. Greenshields traffic capacity q_max = v_f k_j / 4 (10)
  const trafCases: Array<[number, number]> = [
    [80, 100], [100, 120], [60, 120], [90, 80], [80, 120],
    [70, 100], [100, 80], [120, 100], [60, 100], [90, 120],
  ];
  trafCases.forEach(([vf, kj]) => {
    const id = nextId();
    const qMax = (vf * kj) / 4;
    const opts = buildNumericOptions(id, qMax, [(vf * kj) / 2, vf * kj, (vf * kj) / 8], 'veh/h', 0);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'design',
      patternId: 'des_hw_greenshields_capacity',
      patternFa: 'مدل ترافیکی گرینشیلدز و حداکثر ظرفیت راه ($q_{\\max} = v_f k_j / 4$)',
      patternEn: 'Greenshields Traffic Capacity ($q_{\\max} = v_f k_j / 4$)',
      difficulty: 1,
      lessonId: 'f4_curves',
      promptFa: `در خط عبور بزرگراهی با مدل خطی گرینشیلدز، سرعت جریان آزاد $v_f = ${vf}\\,\\text{km/h}$ و چگالی قفل‌شدگی $k_j = ${kj}\\,\\text{veh/km}$ است. حداکثر ظرفیت عبوری ($q_{\\max}$) چند وسیله نقلیه در ساعت است؟`,
      promptEn: `A highway lane follows Greenshields' model with $v_f=${vf}\\,\\text{km/h}$ and $k_j=${kj}\\,\\text{veh/km}$. Find capacity $q_{\\max}$ (veh/h).`,
      ...opts,
      solutionFa: `$q_{\\max} = \\frac{v_f k_j}{4} = \\frac{${vf}\\times ${kj}}{4} = ${fmt(qMax, 0)}\\,\\text{veh/h}$.`,
      solutionEn: `$q_{\\max} = v_f k_j / 4 = ${fmt(qMax, 0)}\\,\\text{veh/h}$.`,
      examTipFa: 'در لحظه حداکثر ظرفیت، سرعت نصف $v_f$ و چگالی نصف $k_j$ است.',
      examTipEn: 'At capacity, $v = v_f/2$ and $k = k_j/2$.',
    }));
  });

  return qs;
}
