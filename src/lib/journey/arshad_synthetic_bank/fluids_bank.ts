import {
  buildNumericOptions,
  buildShuffledOptions,
  createSyntheticQuestion,
  fmt,
  type SyntheticArshadQuestion,
} from './types';

/**
 * 230 Sanjesh-pattern Fluid Mechanics & Hydraulics questions:
 * 23 classic Sanjesh archetypes × 10 analytically verified instances = 230 questions.
 */
export function buildSyntheticFluidsBank(): SyntheticArshadQuestion[] {
  const qs: SyntheticArshadQuestion[] = [];
  let seq = 1;
  const nextId = () => `syn-fluids-${String(seq++).padStart(3, '0')}`;

  // 1. Newton's law of viscosity (moving plate between parallel walls) (10)
  const viscCases: Array<[number, number, number, number]> = [
    [0.2, 4, 2, 0.5], [0.3, 6, 3, 0.4], [0.25, 5, 2, 0.6], [0.4, 4, 4, 0.5],
    [0.15, 3, 1.5, 0.8], [0.5, 5, 2.5, 0.4], [0.2, 6, 2, 0.5], [0.35, 7, 3.5, 0.5],
    [0.1, 4, 1, 0.6], [0.3, 3, 2, 0.5],
  ];
  viscCases.forEach(([mu, V, hMm, A]) => {
    const id = nextId();
    const h = hMm / 1000;
    const F = (mu * V * A) / h;
    const opts = buildNumericOptions(id, F, [F * 0.5, F * 2, F / 10], 'N', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_viscosity_shear',
      patternFa: 'قانون لزجت نیوتن و تنش برشی در لایه نازک سیال',
      patternEn: "Newton's Law of Viscosity & Thin-Film Shear Force",
      difficulty: 1,
      lessonId: 'f8_fluids',
      promptFa: `صفحه تختی به مساحت $A = ${A}\\,\\text{m}^2$ با سرعت ثابت $V = ${V}\\,\\text{m/s}$ روی لایه روغنی به ضخامت $h = ${hMm}\\,\\text{mm}$ و لزجت دینامیکی $\\mu = ${mu}\\,\\text{Pa}\\cdot\\text{s}$ کشیده می‌شود. با فرض پروفیل سرعت خطی، نیروی لازم چقدر است؟`,
      promptEn: `A flat plate ($A=${A}\\,\\text{m}^2$) moves at $V=${V}\\,\\text{m/s}$ over an oil film of thickness $h=${hMm}\\,\\text{mm}$ and viscosity $\\mu=${mu}\\,\\text{Pa}\\cdot\\text{s}$. Assuming linear velocity profile, find the required force.`,
      ...opts,
      solutionFa: `$F = \\mu \\frac{V}{h} A = ${mu} \\times \\frac{${V}}{${h}} \\times ${A} = ${fmt(F, 1)}\\,\\text{N}$.`,
      solutionEn: `$F = \\mu (V/h) A = ${fmt(F, 1)}\\,\\text{N}$.`,
      examTipFa: 'اگر صفحه بین دو دیوار ثابت کشیده شود، مجموع نیروهای برشی هر دو طرف ($\\frac{1}{h_1} + \\frac{1}{h_2}$) را جمع کنید.',
      examTipEn: 'When moving between two fixed walls, sum shear forces from both gaps.',
    }));
  });

  // 2. Differential U-tube manometer ΔP (10)
  const manoCases: Array<[number, number, number]> = [
    [0.2, 13.6, 1.0], [0.3, 13.6, 0.8], [0.25, 13.6, 1.0], [0.4, 2.6, 1.0],
    [0.15, 13.6, 0.85], [0.5, 2.0, 1.0], [0.35, 13.6, 1.0], [0.2, 3.0, 0.9],
    [0.45, 13.6, 0.9], [0.3, 1.8, 0.8],
  ];
  manoCases.forEach(([h, sgM, sgF]) => {
    const id = nextId();
    const dP = (sgM - sgF) * 10 * h; // kPa with gamma_w = 10
    const opts = buildNumericOptions(id, dP, [sgM * 10 * h, (sgM + sgF) * 10 * h, dP * 0.5], 'kPa', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_manometer',
      patternFa: 'فشارسنجی و مانومتر Uشکل تفاضلی',
      patternEn: 'Differential U-Tube Manometer Pressure Difference',
      difficulty: 1,
      lessonId: 'f8_fluids',
      promptFa: `دو لوله افقی هم‌تراز حامل سیالی با چگالی ویژه $S_f = ${sgF}$ به یک مانومتر Uشکل حاوی سیال مانومتری با $S_m = ${sgM}$ متصل‌اند. اگر اختلاف ارتفاع سیال مانومتری $h = ${fmt(h * 100, 0)}\\,\\text{cm}$ باشد، اختلاف فشار دو لوله چند کیلوپاسکال است؟ ($\\gamma_w = 10\\,\\text{kN/m}^3$)`,
      promptEn: `Two horizontal pipes at the same elevation carrying fluid ($S_f=${sgF}$) connect to a U-tube manometer with fluid ($S_m=${sgM}$) showing deflection $h=${fmt(h * 100, 0)}\\,\\text{cm}$. Find $\\Delta P$ in kPa ($\\gamma_w=10$).`,
      ...opts,
      solutionFa: `$\\Delta P = (S_m - S_f)\\gamma_w h = (${sgM} - ${sgF})(10)(${h}) = ${fmt(dP, 2)}\\,\\text{kPa}$.`,
      solutionEn: `$\\Delta P = (S_m - S_f)\\gamma_w h = ${fmt(dP, 2)}\\,\\text{kPa}$.`,
      examTipFa: 'برای مانومتر Uشکل وارونه با سیال سبک‌تر در بالا، علامت $(S_f - S_m)$ می‌شود.',
      examTipEn: 'For an inverted U-tube manometer with lighter fluid at top, use $(S_f - S_m)$.',
    }));
  });

  // 3. Hydrostatic force & center of pressure on submerged vertical gate (10)
  const gateCases: Array<[number, number, number]> = [
    [2, 3, 1], [2, 4, 2], [3, 2, 1], [2, 6, 0], [4, 2, 2],
    [1.5, 4, 1], [2, 3, 3], [3, 4, 2], [2.5, 2, 1], [2, 5, 0],
  ];
  gateCases.forEach(([b, h, d], idx) => {
    const id = nextId();
    const yc = d + h / 2;
    const F = 10 * yc * b * h; // kN
    const yp = yc + (h * h) / (12 * yc);
    const askYp = idx % 2 === 1;
    const ans = askYp ? yp : F;
    const opts = askYp
      ? buildNumericOptions(id, yp, [yc, d + (2 * h) / 3, yc + (h * h) / (6 * yc)], 'm', 3)
      : buildNumericOptions(id, F, [10 * d * b * h, 10 * (d + h) * b * h, F * 0.5], 'kN', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_hydrostatic_plane',
      patternFa: 'نیروی هیدرواستاتیک و مرکز فشار روی دریچه تخت مستغرق',
      patternEn: 'Hydrostatic Force & Center of Pressure on Submerged Plane Gate',
      difficulty: 2,
      lessonId: 'f8_fluids',
      promptFa: `دریچه قائم مستطیلی به عرض $b = ${b}\\,\\text{m}$ و ارتفاع $h = ${h}\\,\\text{m}$ طوری در آب ($\\gamma = 10\\,\\text{kN/m}^3$) مستغرق است که لبه بالایی آن در عمق $${d}\\,\\text{m}$ زیر سطح آزاد قرار دارد. ${askYp ? 'عمق مرکز فشار ($y_p$) از سطح آزاد آب' : 'نیروی کل هیدرواستاتیک وارد به دریچه'} چقدر است؟`,
      promptEn: `A vertical rectangular gate ($b=${b}\\,\\text{m}, h=${h}\\,\\text{m}$) is submerged in water ($\\gamma=10\\,\\text{kN/m}^3$) with its top edge $${d}\\,\\text{m}$ below the free surface. Find ${askYp ? 'center of pressure depth $y_p$' : 'total hydrostatic force $F$'}.`,
      ...opts,
      solutionFa: `عمق مرکز سطح $y_c = ${d} + \\frac{${h}}{2} = ${fmt(yc, 2)}\\,\\text{m}$. ${askYp ? `$y_p = y_c + \\frac{I_{xc}}{y_c A} = ${fmt(yc, 2)} + \\frac{${h}^2}{12(${fmt(yc, 2)})} = ${fmt(yp, 3)}\\,\\text{m}$.` : `$F = \\gamma y_c A = 10(${fmt(yc, 2)})(${b}\\times ${h}) = ${fmt(F, 1)}\\,\\text{kN}$.`}`,
      solutionEn: `$y_c = ${fmt(yc, 2)}\\,\\text{m}$, ${askYp ? `$y_p = y_c + h^2/(12y_c) = ${fmt(yp, 3)}\\,\\text{m}$` : `$F = \\gamma y_c A = ${fmt(F, 1)}\\,\\text{kN}$`}.`,
      examTipFa: 'مرکز فشار همیشه پایین‌تر از مرکز سطح است و با افزایش عمق استغراق به مرکز سطح نزدیک می‌شود.',
      examTipEn: 'Center of pressure is always below centroid and approaches it as depth increases.',
    }));
  });

  // 4. Hydrostatic force on quarter-cylinder curved gate (10)
  const curveCases: Array<[number, number]> = [
    [2, 1], [3, 1], [2, 2], [4, 1], [1.5, 2], [2.5, 1], [3, 2], [1, 3], [2, 3], [4, 2],
  ];
  curveCases.forEach(([R, w]) => {
    const id = nextId();
    const Fh = 0.5 * 10 * R * R * w;
    const Fv = 10 * ((Math.PI * R * R) / 4) * w;
    const Fr = Math.hypot(Fh, Fv);
    const opts = buildNumericOptions(id, Fr, [Fh + Fv, Fh, Fv], 'kN', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_curved_gate',
      patternFa: 'نیروی هیدرواستاتیک بر سطح منحنی ربع‌استوانه‌ای',
      patternEn: 'Hydrostatic Force on Quarter-Cylinder Curved Gate',
      difficulty: 2,
      lessonId: 'f8_fluids',
      promptFa: `دریچه‌ای به شکل ربع‌استوانه به شعاع $R = ${R}\\,\\text{m}$ و عرض $W = ${w}\\,\\text{m}$ آب ($\\gamma = 10\\,\\text{kN/m}^3$) را تا تراز مرکز انحنای بالایی خود نگه داشته است. اندازه برآیند نیروی هیدرواستاتیک ($F_R$) چقدر است؟`,
      promptEn: `A quarter-cylinder gate ($R=${R}\\,\\text{m}$, width $W=${w}\\,\\text{m}$) holds water ($\\gamma=10\\,\\text{kN/m}^3$) flush with its top center of curvature. Find resultant hydrostatic force $F_R$.`,
      ...opts,
      solutionFa: `$F_H = \\frac{1}{2}\\gamma R^2 W = ${fmt(Fh, 1)}\\,\\text{kN}$ و $F_V = \\gamma\\frac{\\pi R^2}{4}W = ${fmt(Fv, 1)}\\,\\text{kN}$. برآیند $F_R = \\sqrt{F_H^2 + F_V^2} = ${fmt(Fr, 1)}\\,\\text{kN}$.`,
      solutionEn: `$F_H=${fmt(Fh, 1)}$, $F_V=${fmt(Fv, 1)}$, $F_R=\\sqrt{F_H^2+F_V^2}=${fmt(Fr, 1)}\\,\\text{kN}$.`,
      examTipFa: 'خط اثر برآیند نیروی هیدرواستاتیک روی هر سطح استوانه‌ای دقیقاً از مرکز دایره می‌گذرد.',
      examTipEn: 'The resultant hydrostatic force on a circular arc always passes through its center of curvature.',
    }));
  });

  // 5. Buoyancy & metacentric height GM of rectangular pontoon (10)
  const metaCases: Array<[number, number, number]> = [
    [4, 2, 0.5], [6, 2, 0.6], [4, 1.5, 0.5], [3, 1, 0.6], [5, 2, 0.5],
    [6, 3, 0.5], [4, 2, 0.75], [8, 2, 0.5], [5, 2.5, 0.6], [3, 1.5, 0.5],
  ];
  metaCases.forEach(([B, H, sg]) => {
    const id = nextId();
    const d = sg * H; // submerged depth
    const bm = (B * B) / (12 * d);
    const bg = H / 2 - d / 2;
    const gm = bm - bg;
    const opts = buildNumericOptions(id, gm, [bm, bm + bg, (B * B) / (12 * H) - bg], 'm', 3);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_buoyancy_metacenter',
      patternFa: 'شناوری و ارتفاع متاسنتریک ($GM = BM - BG$)',
      patternEn: 'Buoyancy & Metacentric Height ($GM = BM - BG$)',
      difficulty: 2,
      lessonId: 'f8_fluids',
      promptFa: `پانتون مکعب‌مستطیلی همگن به عرض $B = ${B}\\,\\text{m}$، ارتفاع $H = ${H}\\,\\text{m}$ و چگالی ویژه $S = ${sg}$ در آب شناور است. ارتفاع متاسنتریک ($GM$) این شناور چند متر است؟`,
      promptEn: `A homogeneous rectangular pontoon ($B=${B}\\,\\text{m}, H=${H}\\,\\text{m}, S=${sg}$) floats in water. Calculate its metacentric height $GM$.`,
      ...opts,
      solutionFa: `عمق آبخور $d = S H = ${fmt(d, 2)}\\,\\text{m}$. $BM = \\frac{I}{\\forall_{\\text{sub}}} = \\frac{B^2}{12d} = ${fmt(bm, 3)}\\,\\text{m}$ و $BG = \\frac{H-d}{2} = ${fmt(bg, 3)}\\,\\text{m}$. پس $GM = BM - BG = ${fmt(gm, 3)}\\,\\text{m}$.`,
      solutionEn: `Draft $d=${fmt(d, 2)}\\,\\text{m}$, $BM=B^2/(12d)=${fmt(bm, 3)}\\,\\text{m}$, $BG=(H-d)/2=${fmt(bg, 3)}\\,\\text{m}$, $GM=${fmt(gm, 3)}\\,\\text{m}$.`,
      examTipFa: 'شرط پایداری جسم شناور $GM > 0$ (قرار گرفتن متاسنتر $M$ بالای مرکز جرم $G$) است.',
      examTipEn: 'Floating stability requires $GM > 0$ ($M$ above $G$).',
    }));
  });

  // 6. Rigid-body motion: horizontal acceleration & forced vortex (10)
  const rigidCases: Array<[number, number, number]> = [
    [4, 2, 4.9], [6, 2.5, 3.27], [2, 1.5, 9.81], [5, 2, 3.92], [3, 1.8, 6.54],
    [4, 2.2, 2.45], [8, 3, 2.45], [2.5, 1.6, 4.9], [6, 2, 1.96], [5, 2.5, 4.9],
  ];
  rigidCases.forEach(([L, H, ax]) => {
    const id = nextId();
    const dh = (L / 2) * (ax / 9.81);
    const maxDepth = H - dh; // max initial fill depth before spilling
    const opts = buildNumericOptions(id, maxDepth, [H - 2 * dh, H + dh, dh], 'm', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_rigid_body_acceleration',
      patternFa: 'حرکت صلب سیال (مخزن شتاب‌دار افقی بدون سرریز)',
      patternEn: 'Rigid-Body Fluid Motion (Horizontally Accelerated Tank)',
      difficulty: 2,
      lessonId: 'f8_fluids',
      promptFa: `مخزن روباز مکعب‌مستطیلی به طول $L = ${L}\\,\\text{m}$ و ارتفاع $H = ${H}\\,\\text{m}$ با شتاب افقی ثابت $a_x = ${ax}\\,\\text{m/s}^2$ در راستای طول حرکت می‌کند. حداکثر عمق اولیه آب چقدر باشد تا هنگام حرکت آب سرریز نکند؟ ($g = 9.81\\,\\text{m/s}^2$)`,
      promptEn: `An open rectangular tank ($L=${L}\\,\\text{m}, H=${H}\\,\\text{m}$) accelerates horizontally at $a_x=${ax}\\,\\text{m/s}^2$. Find the maximum initial water depth without spilling ($g=9.81$).`,
      ...opts,
      solutionFa: `شیب سطح آزاد $\\tan\\theta = \\frac{a_x}{g} = ${fmt(ax / 9.81, 3)}$. بالاآمدگی در انتهای مخزن $\\Delta h = \\frac{L}{2}\\tan\\theta = ${fmt(dh, 2)}\\,\\text{m}$؛ پس $h_{\\max} = H - \\Delta h = ${fmt(maxDepth, 2)}\\,\\text{m}$.`,
      solutionEn: `$\\tan\\theta = a_x/g$, rise $\\Delta h = (L/2)(a_x/g) = ${fmt(dh, 2)}\\,\\text{m}$, so $h_{\\max} = H - \\Delta h = ${fmt(maxDepth, 2)}\\,\\text{m}$.`,
      examTipFa: 'تا وقتی کف مخزن خشک نشود، سطح آزاد حول نقطه میانی طول مخزن می‌چرخد.',
      examTipEn: 'Unless the bottom becomes exposed, the free surface pivots about the tank midpoint.',
    }));
  });

  // 7. Kinematics: continuity, stream function & vorticity (10)
  const kinCases: Array<[number, number, number, number]> = [
    [2, 3, 2, 1], [3, 2, 1, 2], [4, 1, 2, 3], [2, 4, 3, 1], [5, 2, 1, 1],
    [3, 3, 2, 2], [1, 4, 2, 1], [4, 2, 1, 3], [2, 5, 2, 2], [3, 4, 1, 2],
  ];
  kinCases.forEach(([a, b, x, y]) => {
    const id = nextId();
    // u = a x + b y, v = -a y + 2 x -> vorticity omega_z = dv/dx - du/dy = 2 - b, or stream function psi = a*x*y => speed = sqrt((a x)^2 + (a y)^2)
    // Let's use clean stream function psi = a*x^2 - b*y^2 -> u = dpsi/dy = -2by, v = -dpsi/dx = -2ax -> V = sqrt(u^2+v^2)
    const u = -2 * b * y;
    const v = -2 * a * x;
    const speed = Math.hypot(u, v);
    const opts = buildNumericOptions(id, speed, [Math.abs(u) + Math.abs(v), Math.hypot(a * x, b * y), speed * 0.5], 'm/s', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_stream_function',
      patternFa: 'سینماتیک سیالات: تابع جریان ($\\psi$) و اندازه سرعت',
      patternEn: 'Fluid Kinematics: Stream Function ($\\psi$) & Velocity Magnitude',
      difficulty: 2,
      lessonId: 'f8_fluids',
      promptFa: `تابع جریان یک جریان دوبعدی تراکم‌ناپذیر به صورت $\\psi = ${a}x^2 - ${b}y^2$ داده شده است. اندازه بردار سرعت در نقطه $(${x}, ${y})$ چند متر بر ثانیه است؟`,
      promptEn: `A 2D incompressible flow has stream function $\\psi = ${a}x^2 - ${b}y^2$. Find the velocity magnitude at $(${x}, ${y})$.`,
      ...opts,
      solutionFa: `$u = \\frac{\\partial\\psi}{\\partial y} = -${2 * b}y = ${u}$ و $v = -\\frac{\\partial\\psi}{\\partial x} = -${2 * a}x = ${v}$. پس $|\\vec{V}| = \\sqrt{${u}^2 + ${v}^2} = ${fmt(speed, 2)}\\,\\text{m/s}$.`,
      solutionEn: `$u = \\partial\\psi/\\partial y = ${u}$, $v = -\\partial\\psi/\\partial x = ${v}$, $|V| = ${fmt(speed, 2)}\\,\\text{m/s}$.`,
      examTipFa: 'دبی بین دو خط جریان در واحد عرض دقیقاً برابر $|\\psi_2 - \\psi_1|$ است.',
      examTipEn: 'Volume flow rate per unit width between two streamlines equals $|\\psi_2 - \\psi_1|$.',
    }));
  });

  // 8. Bernoulli equation & Venturi / Pitot tube (10)
  const bernCases: Array<[number, number, number]> = [
    [2, 200, 2], [3, 180, 2], [2, 250, 2.5], [1.5, 160, 2], [4, 300, 2],
    [2.5, 220, 2], [3, 240, 2], [2, 150, 3], [1, 120, 3], [3, 280, 2.5],
  ];
  bernCases.forEach(([v1, p1Kpa, dRatio]) => {
    const id = nextId();
    // Horizontal venturi: D1/D2 = dRatio -> V2 = V1 * dRatio^2 -> P2 = P1 - 0.5*rho*(V2^2 - V1^2)/1000
    const v2 = v1 * dRatio * dRatio;
    const p2 = p1Kpa - 0.5 * (v2 * v2 - v1 * v1); // since rho=1000 -> 0.5*1000/1000 = 0.5 kPa per (m/s)^2
    const opts = buildNumericOptions(id, p2, [
      p1Kpa - 0.5 * (Math.pow(v1 * dRatio, 2) - v1 * v1),
      p1Kpa + 0.5 * (v2 * v2 - v1 * v1),
      p1Kpa - 0.5 * v2 * v2,
    ], 'kPa', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_bernoulli_venturi',
      patternFa: 'معادله برنولی و افت فشار در گلوگاه ونتوری',
      patternEn: 'Bernoulli Equation & Venturi Throat Pressure',
      difficulty: 1,
      lessonId: 'f8_fluids',
      promptFa: `آب ($\\rho = 1000\\,\\text{kg/m}^3$) در یک لوله افقی با سرعت $V_1 = ${v1}\\,\\text{m/s}$ و فشار $P_1 = ${p1Kpa}\\,\\text{kPa}$ جریان دارد و وارد گلوگاهی با نسبت قطر $D_1/D_2 = ${dRatio}$ می‌شود. با صرف‌نظر از افت، فشار در گلوگاه ($P_2$) چند کیلوپاسکال است؟`,
      promptEn: `Water ($\\rho=1000\\,\\text{kg/m}^3$) flows in a horizontal pipe at $V_1=${v1}\\,\\text{m/s}$ and $P_1=${p1Kpa}\\,\\text{kPa}$ into a constriction with $D_1/D_2=${dRatio}$. Neglecting losses, find throat pressure $P_2$.`,
      ...opts,
      solutionFa: `از پیوستگی $V_2 = V_1(D_1/D_2)^2 = ${v1}(${dRatio * dRatio}) = ${fmt(v2, 2)}\\,\\text{m/s}$. از برنولی $P_2 = P_1 - \\frac{1}{2}\\rho(V_2^2 - V_1^2) = ${p1Kpa} - 0.5(${fmt(v2 * v2 - v1 * v1, 2)}) = ${fmt(p2, 1)}\\,\\text{kPa}$.`,
      solutionEn: `$V_2 = V_1(D_1/D_2)^2 = ${fmt(v2, 2)}\\,\\text{m/s}$, $P_2 = P_1 - \\frac{1}{2}\\rho(V_2^2-V_1^2) = ${fmt(p2, 1)}\\,\\text{kPa}$.`,
      examTipFa: 'سرعت با مجذور نسبت قطر ($D_1^2/D_2^2$) تغییر می‌کند، پس هد سرعتی با توان چهارم قطر تغییر می‌کند!',
      examTipEn: 'Velocity scales with $(D_1/D_2)^2$, so velocity head scales with $(D_1/D_2)^4$.',
    }));
  });

  // 9. Linear momentum: jet impacting flat/curved vane (10)
  const momCases: Array<[number, number, number]> = [
    [0.02, 10, 90], [0.03, 12, 180], [0.015, 20, 90], [0.025, 16, 120],
    [0.04, 8, 180], [0.01, 25, 90], [0.02, 15, 120], [0.03, 10, 60],
    [0.05, 10, 90], [0.02, 18, 180],
  ];
  momCases.forEach(([Q, V, thetaDeg]) => {
    const id = nextId();
    const Fx = 1000 * Q * V * (1 - Math.cos((thetaDeg * Math.PI) / 180));
    const opts = buildNumericOptions(id, Fx, [
      1000 * Q * V,
      1000 * Q * V * (1 + Math.cos((thetaDeg * Math.PI) / 180)),
      1000 * Q * V * Math.sin((thetaDeg * Math.PI) / 180),
    ], 'N', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_momentum_jet',
      patternFa: 'معادله اندازه حرکت خطی (برخورد جت به پره منحنی ثابت)',
      patternEn: 'Linear Momentum: Free Jet Deflected by Stationary Vane',
      difficulty: 2,
      lessonId: 'f8_fluids',
      promptFa: `جت آب با دبی $Q = ${Q}\\,\\text{m}^3/\\text{s}$ و سرعت $V = ${V}\\,\\text{m/s}$ به یک پره ثابت برخورد کرده و به اندازه $${thetaDeg}^\\circ$ از راستای اولیه منحرف می‌شود. مولفه افقی نیروی وارد از طرف آب به پره ($F_x$) چند نیوتن است؟`,
      promptEn: `A water jet ($Q=${Q}\\,\\text{m}^3/\\text{s}, V=${V}\\,\\text{m/s}$) strikes a stationary vane and is deflected by $${thetaDeg}^\\circ$. Find the horizontal force $F_x$ exerted on the vane.`,
      ...opts,
      solutionFa: `$F_x = \\rho Q V (1 - \\cos\\theta) = 1000(${Q})(${V})(1 - \\cos ${thetaDeg}^\\circ) = ${fmt(Fx, 1)}\\,\\text{N}$.`,
      solutionEn: `$F_x = \\rho QV(1 - \\cos\\theta) = ${fmt(Fx, 1)}\\,\\text{N}$.`,
      examTipFa: 'برای انحراف $180^\\circ$ نیروی افقی دقیقاً دو برابر صفحه تخت عمود ($2\\rho QV$) می‌شود.',
      examTipEn: 'A $180^\\circ$ reversal doubles the force to $2\\rho QV$.',
    }));
  });

  // 10. Dimensional analysis & Froude/Reynolds hydraulic modeling (10)
  const dimCases: Array<[number, boolean]> = [
    [25, true], [16, true], [9, true], [36, true], [49, true],
    [10, false], [20, false], [15, false], [4, true], [100, true],
  ];
  dimCases.forEach(([Lr, isFroude]) => {
    const id = nextId();
    // Froude: Q_r = L_r^(5/2) (or V_r = L_r^0.5); Reynolds same fluid: V_m/V_p = L_r
    const ans = isFroude ? Math.pow(Lr, 2.5) : Lr;
    const opts = isFroude
      ? buildNumericOptions(id, ans, [Math.pow(Lr, 1.5), Math.pow(Lr, 2), Math.pow(Lr, 3)], '', 1)
      : buildNumericOptions(id, ans, [Math.sqrt(Lr), Lr * Lr, 1 / Lr], '', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_similitude_modeling',
      patternFa: 'تحلیل ابعادی و مدل‌سازی هیدرولیکی (فرود و رینولدز)',
      patternEn: 'Dimensional Analysis & Hydraulic Modeling (Froude & Reynolds)',
      difficulty: 1,
      lessonId: 'f8_hydraulics',
      promptFa: isFroude
        ? `مدل هیدرولیکی یک سرریز با مقیاس طولی $L_p/L_m = ${Lr}$ بر اساس تشابه فرود ساخته شده است. نسبت دبی نمونه اصلی به مدل ($Q_p/Q_m$) چقدر است؟`
        : `مدل یک جریان تحت فشار با مقیاس طولی $L_p/L_m = ${Lr}$ با همان سیال اصلی و بر اساس تشابه رینولدز آزمایش می‌شود. نسبت سرعت مدل به نمونه اصلی ($V_m/V_p$) چقدر است؟`,
      promptEn: isFroude
        ? `A spillway model is built to length scale $L_p/L_m = ${Lr}$ using Froude similarity. Find the discharge scale ratio $Q_p/Q_m$.`
        : `A closed-conduit model ($L_p/L_m = ${Lr}$) uses the same fluid under Reynolds similarity. Find velocity ratio $V_m/V_p$.`,
      ...opts,
      solutionFa: isFroude
        ? `در تشابه فرود $V_r = L_r^{1/2}$ و $Q_r = A_r V_r = L_r^{5/2} = ${Lr}^{2.5} = ${fmt(ans, 1)}$.`
        : `در تشابه رینولدز با سیال یکسان ($\\nu_m = \\nu_p$): $V_m L_m = V_p L_p \\Rightarrow \\frac{V_m}{V_p} = \\frac{L_p}{L_m} = ${Lr}$.`,
      solutionEn: isFroude
        ? `Under Froude similarity, $Q_r = L_r^{5/2} = ${fmt(ans, 1)}$.`
        : `Under Reynolds similarity with same fluid, $V_m/V_p = L_p/L_m = ${Lr}$.`,
      examTipFa: 'مقیاس‌های کلیدی فرود: $V_r = L_r^{0.5}$، $t_r = L_r^{0.5}$، $Q_r = L_r^{2.5}$، $F_r = L_r^3$ و $P_r = L_r^{3.5}$.',
      examTipEn: 'Key Froude scales: $V_r=L_r^{0.5}$, $Q_r=L_r^{2.5}$, $F_r=L_r^3$.',
    }));
  });

  // 11. Laminar Hagen-Poiseuille pipe flow (f = 64/Re & D^4 scaling) (10)
  const lamCases: Array<[number, number]> = [
    [1600, 2], [800, 2], [1280, 1.5], [1000, 2], [640, 2],
    [1600, 1.5], [2000, 2], [400, 2], [1280, 2], [800, 3],
  ];
  lamCases.forEach(([Re, dFactor], idx) => {
    const id = nextId();
    const askFactor = idx % 2 === 1;
    if (askFactor) {
      // Same Q, laminar head loss hf ~ 1/D^4 -> if D increases by dFactor, hf drops by dFactor^4
      const dropRatio = Math.pow(dFactor, 4);
      const opts = buildNumericOptions(id, dropRatio, [Math.pow(dFactor, 5), Math.pow(dFactor, 2), Math.pow(dFactor, 3)], '', 2);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'fluids',
        patternId: 'flu_laminar_poiseuille',
        patternFa: 'جریان آرام در لوله (هاگن–پوآزوی، $f=64/Re$ و مقیاس $D^4$)',
        patternEn: 'Laminar Pipe Flow (Hagen-Poiseuille $f=64/Re$ & $D^4$ Scaling)',
        difficulty: 1,
        lessonId: 'f8_pipe_flow',
        promptFa: `در یک جریان آرام با دبی ثابت درون لوله، اگر قطر لوله ${dFactor} برابر شود، افت هد اصطکاکی چند برابر کاهش می‌یابد (نسبت $h_{f1}/h_{f2}$)?`,
        promptEn: `In laminar pipe flow at constant discharge $Q$, if pipe diameter increases by a factor of ${dFactor}, what is the ratio $h_{f1}/h_{f2}$?`,
        ...opts,
        solutionFa: `از رابطه هاگن–پوآزوی $h_f = \\frac{128\\mu L Q}{\\pi\\gamma D^4} \\propto \\frac{1}{D^4}$. پس $\\frac{h_{f1}}{h_{f2}} = (${dFactor})^4 = ${fmt(dropRatio, 2)}$.`,
        solutionEn: `Hagen-Poiseuille gives $h_f \\propto 1/D^4$, so $h_{f1}/h_{f2} = ${dFactor}^4 = ${fmt(dropRatio, 2)}$.`,
        examTipFa: 'در جریان آرام $h_f \\propto Q/D^4$ ولی در جریان آشفته زبر $h_f \\propto Q^2/D^5$ است.',
        examTipEn: 'Laminar: $h_f \\propto Q/D^4$; rough turbulent: $h_f \\propto Q^2/D^5$.',
      }));
    } else {
      const f = 64 / Re;
      const opts = buildNumericOptions(id, f, [16 / Re, 32 / Re, 128 / Re], '', 4);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'fluids',
        patternId: 'flu_laminar_poiseuille',
        patternFa: 'جریان آرام در لوله (هاگن–پوآزوی، $f=64/Re$ و مقیاس $D^4$)',
        patternEn: 'Laminar Pipe Flow (Hagen-Poiseuille $f=64/Re$ & $D^4$ Scaling)',
        difficulty: 1,
        lessonId: 'f8_pipe_flow',
        promptFa: `جریان کاملاً توسعه‌یافته در لوله‌ای دایره‌ای دارای عدد رینولدز $Re = ${Re}$ است. ضریب اصطکاک دارسی ($f$) برابر کدام است؟`,
        promptEn: `Fully developed flow in a circular pipe has Reynolds number $Re = ${Re}$. Find the Darcy friction factor $f$.`,
        ...opts,
        solutionFa: `چون $Re < 2100$ جریان آرام است و $f = \\frac{64}{Re} = \\frac{64}{${Re}} = ${fmt(f, 4)}$.`,
        solutionEn: `Laminar flow ($Re < 2100$): $f = 64/Re = ${fmt(f, 4)}$.`,
        examTipFa: 'ضریب اصطکاک فنینگ یک‌چهارم ضریب دارسی است ($f_{\\text{Fanning}} = 16/Re$).',
        examTipEn: 'Darcy friction factor is $64/Re$ (Fanning is $16/Re$).',
      }));
    }
  });

  // 12. Darcy-Weisbach head loss in turbulent pipe (10)
  const dwCases: Array<[number, number, number, number]> = [
    [0.02, 500, 0.25, 2], [0.025, 400, 0.2, 2], [0.02, 1000, 0.5, 3], [0.018, 600, 0.3, 2],
    [0.03, 200, 0.2, 2], [0.02, 800, 0.4, 2.5], [0.024, 500, 0.3, 2.5], [0.02, 300, 0.15, 1.5],
    [0.016, 1000, 0.4, 2], [0.025, 600, 0.25, 2],
  ];
  dwCases.forEach(([f, L, D, V]) => {
    const id = nextId();
    const hf = f * (L / D) * ((V * V) / (2 * 9.81));
    const opts = buildNumericOptions(id, hf, [hf * 2, hf * 0.5, hf / V], 'm', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_darcy_weisbach',
      patternFa: 'افت هد اصطکاکی دارسی–وایسباخ در لوله تحت فشار',
      patternEn: 'Darcy-Weisbach Friction Head Loss in Pipes',
      difficulty: 1,
      lessonId: 'f8_pipe_flow',
      promptFa: `آب با سرعت $V = ${V}\\,\\text{m/s}$ در لوله‌ای به طول $L = ${L}\\,\\text{m}$، قطر $D = ${fmt(D * 100, 0)}\\,\\text{cm}$ و ضریب اصطکاک $f = ${f}$ جریان دارد. افت هد اصطکاکی ($h_f$) چند متر است؟ ($g = 9.81\\,\\text{m/s}^2$)`,
      promptEn: `Water flows at $V=${V}\\,\\text{m/s}$ through a pipe ($L=${L}\\,\\text{m}, D=${fmt(D * 100, 0)}\\,\\text{cm}, f=${f}$). Calculate friction head loss $h_f$.`,
      ...opts,
      solutionFa: `$h_f = f\\frac{L}{D}\\frac{V^2}{2g} = ${f}\\times\\frac{${L}}{${D}}\\times\\frac{${V}^2}{19.62} = ${fmt(hf, 2)}\\,\\text{m}$.`,
      solutionEn: `$h_f = f(L/D)(V^2/2g) = ${fmt(hf, 2)}\\,\\text{m}$.`,
      examTipFa: 'برای سرعت محاسبه $2g \\approx 19.62$ را مستقیم استفاده کنید و قطر را به متر تبدیل کنید.',
      examTipEn: 'Always convert $D$ to meters and divide $V^2$ by $2g = 19.62$.',
    }));
  });

  // 13. Parallel pipes discharge split (10)
  const parCases: Array<[number, number, number, number]> = [
    [1, 4, 1, 90], [1, 9, 1, 120], [1, 1, 2, 100], [4, 1, 1, 60], [1, 16, 1, 150],
    [1, 4, 2, 140], [9, 1, 1, 80], [2, 8, 1, 90], [1, 1, 1, 100], [1, 4, 1, 120],
  ];
  parCases.forEach(([L1, L2, d2overd1, Qtot]) => {
    const id = nextId();
    // Same f: h_f1 = h_f2 => Q1^2 L1 / D1^5 = Q2^2 L2 / D2^5 => Q2/Q1 = sqrt(L1/L2) * (D2/D1)^2.5
    const r = Math.sqrt(L1 / L2) * Math.pow(d2overd1, 2.5);
    const Q1 = Qtot / (1 + r);
    const opts = buildNumericOptions(id, Q1, [Qtot - Q1, Qtot / 2, Qtot / (1 + (L1 / L2))], 'L/s', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_parallel_pipes',
      patternFa: 'تقسیم دبی در لوله‌های موازی ($h_{f1} = h_{f2}$)',
      patternEn: 'Discharge Distribution in Parallel Pipes',
      difficulty: 2,
      lessonId: 'f8_pipe_flow',
      promptFa: `دبی کل $Q = ${Qtot}\\,\\text{L/s}$ بین دو لوله موازی با ضریب اصطکاک یکسان تقسیم می‌شود. اگر $L_1/L_2 = ${L1}/${L2}$ و $D_2/D_1 = ${d2overd1}$ باشد، دبی عبوری از لوله اول ($Q_1$) چند لیتر بر ثانیه است؟`,
      promptEn: `Total flow $Q=${Qtot}\\,\\text{L/s}$ splits between two parallel pipes of equal friction factor with $L_1/L_2=${L1}/${L2}$ and $D_2/D_1=${d2overd1}$. Find $Q_1$.`,
      ...opts,
      solutionFa: `از تساوی افت هد: $\\frac{Q_2}{Q_1} = \\sqrt{\\frac{L_1}{L_2}}\\left(\\frac{D_2}{D_1}\\right)^{2.5} = ${fmt(r, 3)}$. پس $Q_1 = \\frac{${Qtot}}{1 + ${fmt(r, 3)}} = ${fmt(Q1, 1)}\\,\\text{L/s}$.`,
      solutionEn: `Equal head loss gives $Q_2/Q_1 = ${fmt(r, 3)}$, so $Q_1 = ${fmt(Q1, 1)}\\,\\text{L/s}$.`,
      examTipFa: 'در لوله‌های موازی افت هد دو شاخه برابر است و دبی‌ها جمع می‌شوند؛ در سری برعکس!',
      examTipEn: 'Parallel: equal $h_f$, additive $Q$. Series: equal $Q$, additive $h_f$.',
    }));
  });

  // 14. Pump power & affinity laws (10)
  const pumpCases: Array<[number, number, number]> = [
    [0.1, 20, 0.8], [0.2, 15, 0.75], [0.15, 24, 0.8], [0.05, 40, 0.8], [0.25, 16, 0.8],
    [0.12, 25, 0.75], [0.08, 30, 0.8], [0.3, 12, 0.75], [0.18, 20, 0.9], [0.1, 36, 0.75],
  ];
  pumpCases.forEach(([Q, Hp, eta]) => {
    const id = nextId();
    const powerKw = (10 * Q * Hp) / eta; // gamma=10 kN/m^3 -> kW
    const opts = buildNumericOptions(id, powerKw, [10 * Q * Hp * eta, 10 * Q * Hp, powerKw * 2], 'kW', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_pump_power',
      patternFa: 'توان ورودی پمپ و قوانین تشابه توربوماشین‌ها',
      patternEn: 'Pump Shaft Power & Turbomachinery Laws',
      difficulty: 1,
      lessonId: 'f8_pipe_flow',
      promptFa: `پمپی با راندمان $\\eta = ${fmt(eta * 100, 0)}\\%$ آب ($\\gamma = 10\\,\\text{kN/m}^3$) را با دبی $Q = ${Q}\\,\\text{m}^3/\\text{s}$ به ارتفاع کل $H_p = ${Hp}\\,\\text{m}$ پمپاژ می‌کند. توان ورودی مورد نیاز پمپ چند کیلووات است؟`,
      promptEn: `A pump ($\\eta=${fmt(eta * 100, 0)}\\%$) delivers water ($\\gamma=10\\,\\text{kN/m}^3$) at $Q=${Q}\\,\\text{m}^3/\\text{s}$ against total head $H_p=${Hp}\\,\\text{m}$. Find required input power (kW).`,
      ...opts,
      solutionFa: `$P_{\\text{in}} = \\frac{\\gamma Q H_p}{\\eta} = \\frac{10 \\times ${Q} \\times ${Hp}}{${eta}} = ${fmt(powerKw, 1)}\\,\\text{kW}$.`,
      solutionEn: `$P_{\\text{in}} = \\gamma Q H_p / \\eta = ${fmt(powerKw, 1)}\\,\\text{kW}$.`,
      examTipFa: 'برای پمپ راندمان در مخرج و برای توربین راندمان در صورت قرار می‌گیرد.',
      examTipEn: 'Divide by $\\eta$ for pump input power; multiply by $\\eta$ for turbine output.',
    }));
  });

  // 15. Water hammer wave speed & Joukowsky pressure rise (10)
  const hammerCases: Array<[number, number, number]> = [
    [1000, 2, 1000], [1200, 1.5, 900], [1000, 2.5, 1200], [800, 2, 800],
    [1100, 2, 1100], [900, 3, 900], [1250, 1.6, 1000], [1000, 3, 1500],
    [1200, 2, 600], [1000, 1.8, 500],
  ];
  hammerCases.forEach(([c, V0, L], idx) => {
    const id = nextId();
    const askTime = idx % 2 === 1;
    const tc = (2 * L) / c;
    const dP = (1000 * c * V0) / 1000; // kPa
    const ans = askTime ? tc : dP;
    const opts = askTime
      ? buildNumericOptions(id, tc, [L / c, (4 * L) / c, c / L], 's', 2)
      : buildNumericOptions(id, dP, [0.5 * dP, 2 * dP, c * V0 / 10], 'kPa', 0);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_water_hammer',
      patternFa: 'ضربه قوچ (زمان بحرانی بستن شیر و افزایش فشار ژوکوفسکی)',
      patternEn: 'Water Hammer (Critical Closure Time & Joukowsky Surge)',
      difficulty: 2,
      lessonId: 'f8_pipe_flow',
      promptFa: askTime
        ? `لوله‌ای به طول $L = ${L}\\,\\text{m}$ دارای سرعت موج فشار $c = ${c}\\,\\text{m/s}$ است. حداکثر زمان بستن شیر برای رخداد بستن سریع (حداکثر ضربه قوچ) چند ثانیه است؟`
        : `آب با سرعت $V_0 = ${V0}\\,\\text{m/s}$ در لوله‌ای با سرعت موج فشار $c = ${c}\\,\\text{m/s}$ جریان دارد. در صورت بستن ناگهانی شیر، افزایش فشار ضربه قوچ ($\\Delta P$) چند کیلوپاسکال است؟`,
      promptEn: askTime
        ? `A pipe ($L=${L}\\,\\text{m}$) has pressure wave celerity $c=${c}\\,\\text{m/s}$. Find the critical valve closure time $T_c$ for rapid closure.`
        : `Water flows at $V_0=${V0}\\,\\text{m/s}$ in a pipe with wave celerity $c=${c}\\,\\text{m/s}$. Find Joukowsky pressure rise $\\Delta P$ (kPa) upon sudden closure.`,
      ...opts,
      solutionFa: askTime
        ? `زمان بحرانی رفت و برگشت موج: $T_c = \\frac{2L}{c} = \\frac{2(${L})}{${c}} = ${fmt(tc, 2)}\\,\\text{s}$.`
        : `از رابطه ژوکوفسکی: $\\Delta P = \\rho c V_0 = 1000(${c})(${V0}) = ${fmt(dP, 0)}\\,\\text{kPa}$.`,
      solutionEn: askTime
        ? `$T_c = 2L/c = ${fmt(tc, 2)}\\,\\text{s}$.`
        : `$\\Delta P = \\rho c V_0 = ${fmt(dP, 0)}\\,\\text{kPa}$.`,
      examTipFa: 'هر زمان بستن $t_c \\le 2L/c$ باشد، افزایش فشار برابر حداکثر مقدار ژوکوفسکی $\\Delta H = cV_0/g$ است.',
      examTipEn: 'Any closure with $t_c \\le 2L/c$ produces the full Joukowsky surge.',
    }));
  });

  // 16. Boundary layer thickness & Stokes drag / terminal velocity (10)
  const blCases: Array<[number, number]> = [
    [10000, 1], [40000, 2], [90000, 3], [160000, 2], [250000, 1],
    [10000, 2], [40000, 1], [62500, 2.5], [160000, 4], [250000, 2],
  ];
  blCases.forEach(([Rex, x]) => {
    const id = nextId();
    // Blasius laminar boundary layer: delta = 5 * x / sqrt(Rex) (in mm)
    const deltaMm = ((5 * x) / Math.sqrt(Rex)) * 1000;
    const opts = buildNumericOptions(id, deltaMm, [
      ((1.72 * x) / Math.sqrt(Rex)) * 1000,
      deltaMm * 2,
      deltaMm * 0.5,
    ], 'mm', 1);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_boundary_layer',
      patternFa: 'ضخامت لایه مرزی آرام بلازیوس روی صفحه تخت',
      patternEn: 'Blasius Laminar Boundary Layer Thickness on Flat Plate',
      difficulty: 2,
      lessonId: 'f8_fluids',
      promptFa: `جریان آرامی روی یک صفحه تخت عبور می‌کند. در فاصله $x = ${x}\\,\\text{m}$ از لبه حمله، عدد رینولدز محلی $Re_x = ${Rex}$ است. ضخامت لایه مرزی ($\\delta$) طبق حل بلازیوس چند میلی‌متر است؟`,
      promptEn: `In laminar flow over a flat plate at $x=${x}\\,\\text{m}$ where $Re_x=${Rex}$, find the Blasius boundary layer thickness $\\delta$ (mm).`,
      ...opts,
      solutionFa: `$\\delta = \\frac{5x}{\\sqrt{Re_x}} = \\frac{5(${x})}{\\sqrt{${Rex}}}\\times 1000 = ${fmt(deltaMm, 1)}\\,\\text{mm}$.`,
      solutionEn: `$\\delta = 5x/\\sqrt{Re_x} = ${fmt(deltaMm, 1)}\\,\\text{mm}$.`,
      examTipFa: 'در حل بلازیوس $\\delta \\approx \\frac{5x}{\\sqrt{Re_x}}$، ضخامت جابه‌جایی $\\delta^* = \\frac{1.72x}{\\sqrt{Re_x}}$ و ضخامت ممنتوم $\\theta = \\frac{0.664x}{\\sqrt{Re_x}}$ است.',
      examTipEn: 'Blasius: $\\delta = 5x/\\sqrt{Re_x}$, $\\delta^* = 1.72x/\\sqrt{Re_x}$, $\\theta = 0.664x/\\sqrt{Re_x}$.',
    }));
  });

  // 17. Open-channel hydraulic radius & best hydraulic rectangular/trapezoidal section (10)
  const bestCases: Array<[number, boolean]> = [
    [8, true], [18, true], [32, true], [12.5, true], [50, true],
    [2, false], [4, false], [3, false], [5, false], [6, false],
  ];
  bestCases.forEach(([val, askDepth]) => {
    const id = nextId();
    if (askDepth) {
      // Best rectangular section: A = b*y = 2y^2 -> y = sqrt(A/2), R_h = y/2
      const y = Math.sqrt(val / 2);
      const opts = buildNumericOptions(id, y, [Math.sqrt(val), y * 2, y / 2], 'm', 2);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'fluids',
        patternId: 'flu_best_hydraulic_section',
        patternFa: 'بهترین مقطع هیدرولیکی کانال روباز (مستطیلی و ذوزنقه‌ای)',
        patternEn: 'Best Hydraulic Open-Channel Section',
        difficulty: 1,
        lessonId: 'f8_open_channel',
        promptFa: `کانال روباز مستطیلی با سطح مقطع $A = ${val}\\,\\text{m}^2$ به‌صورت بهترین مقطع هیدرولیکی طراحی می‌شود. عمق جریان ($y$) چند متر است؟`,
        promptEn: `A rectangular open channel of area $A=${val}\\,\\text{m}^2$ is designed as the best hydraulic section. Find the flow depth $y$.`,
        ...opts,
        solutionFa: `در بهترین مقطع مستطیلی $b = 2y$ پس $A = 2y^2 \\Rightarrow y = \\sqrt{\\frac{${val}}{2}} = ${fmt(y, 2)}\\,\\text{m}$.`,
        solutionEn: `Best rectangular section: $b=2y$, $A=2y^2 \\Rightarrow y = \\sqrt{A/2} = ${fmt(y, 2)}\\,\\text{m}$.`,
        examTipFa: 'در تمام بهترین مقاطع هیدرولیکی (مستطیلی، ذوزنقه‌ای نیم‌شش‌ضلعی و نیم‌دایره‌ای) شعاع هیدرولیکی $R_h = y/2$ است!',
        examTipEn: 'All best rectangular, trapezoidal, and semicircular sections have $R_h = y/2$.',
      }));
    } else {
      // Best trapezoidal section with depth y = val -> R_h = y/2, A = sqrt(3)*y^2
      const A = Math.sqrt(3) * val * val;
      const opts = buildNumericOptions(id, A, [2 * val * val, Math.sqrt(2) * val * val, 1.5 * val * val], 'm^2', 2);
      qs.push(createSyntheticQuestion({
        id,
        subjectId: 'fluids',
        patternId: 'flu_best_hydraulic_section',
        patternFa: 'بهترین مقطع هیدرولیکی کانال روباز (مستطیلی و ذوزنقه‌ای)',
        patternEn: 'Best Hydraulic Open-Channel Section',
        difficulty: 2,
        lessonId: 'f8_open_channel',
        promptFa: `بهترین مقطع هیدرولیکی ذوزنقه‌ای (نیم‌شش‌ضلعی منتظم) با عمق جریان $y = ${val}\\,\\text{m}$ دارای چه مساحت سطح مقطعی است؟`,
        promptEn: `Find the cross-sectional area of the best hydraulic trapezoidal section (half regular hexagon) with flow depth $y=${val}\\,\\text{m}$.`,
        ...opts,
        solutionFa: `در نیم‌شش‌ضلعی منتظم شیب دیواره $m = 1/\\sqrt{3}$ و عرض کف $b = 2y/\\sqrt{3}$ است؛ پس $A = (b+my)y = \\sqrt{3}y^2 = \\sqrt{3}(${val}^2) = ${fmt(A, 2)}\\,\\text{m}^2$.`,
        solutionEn: `For half regular hexagon, $A = \\sqrt{3}y^2 = ${fmt(A, 2)}\\,\\text{m}^2$.`,
        examTipFa: 'بهترین مقطع ذوزنقه‌ای زاویه دیواره $60^\\circ$ ($m=1/\\sqrt{3}$) و مساحت $\\sqrt{3}y^2$ دارد.',
        examTipEn: 'Half regular hexagon: $60^\\circ$ side slopes and $A = \\sqrt{3}y^2$.',
      }));
    }
  });

  // 18. Manning's uniform open-channel discharge (10)
  const mannCases: Array<[number, number, number, number]> = [
    [4, 2, 0.02, 0.0004], [6, 3, 0.015, 0.0009], [2, 1, 0.01, 0.0004], [4, 2, 0.016, 0.0016],
    [8, 4, 0.02, 0.0001], [3, 1.5, 0.015, 0.0004], [5, 2.5, 0.025, 0.0009], [2, 2, 0.02, 0.0016],
    [6, 2, 0.015, 0.0004], [4, 1, 0.02, 0.0009],
  ];
  mannCases.forEach(([b, y, n, S0]) => {
    const id = nextId();
    const A = b * y;
    const P = b + 2 * y;
    const R = A / P;
    const Q = (1 / n) * A * Math.pow(R, 2 / 3) * Math.sqrt(S0);
    const opts = buildNumericOptions(id, Q, [Q / Math.pow(R, 2 / 3), Q * 1.5, Q * 0.5], 'm^3/s', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_manning_uniform',
      patternFa: 'جریان یکنواخت در کانال روباز (رابطه مانینگ)',
      patternEn: "Manning's Uniform Open-Channel Flow",
      difficulty: 1,
      lessonId: 'f8_open_channel',
      promptFa: `در یک کانال مستطیلی به عرض $b = ${b}\\,\\text{m}$، عمق یکنواخت $y = ${y}\\,\\text{m}$، ضریب زبری مانینگ $n = ${n}$ و شیب کف $S_0 = ${S0}$ برقرار است. دبی جریان ($Q$) چند متر مکعب بر ثانیه است؟`,
      promptEn: `A rectangular channel ($b=${b}\\,\\text{m}, n=${n}, S_0=${S0}$) carries uniform flow at depth $y=${y}\\,\\text{m}$. Find discharge $Q$.`,
      ...opts,
      solutionFa: `$A = ${A}\\,\\text{m}^2$، $P = ${P}\\,\\text{m}$، $R_h = ${fmt(R, 3)}\\,\\text{m}$. از مانینگ: $Q = \\frac{1}{${n}}(${A})(${fmt(R, 3)})^{2/3}\\sqrt{${S0}} = ${fmt(Q, 2)}\\,\\text{m}^3/\\text{s}$.`,
      solutionEn: `$R_h = ${fmt(R, 3)}\\,\\text{m}$, $Q = (1/n)AR_h^{2/3}S_0^{1/2} = ${fmt(Q, 2)}\\,\\text{m}^3/\\text{s}$.`,
      examTipFa: 'در کانال بسیار عریض ($b \\gg y$) می‌توان $R_h \\approx y$ قرار داد و $q = \\frac{1}{n}y^{5/3}S_0^{1/2}$.',
      examTipEn: 'For wide channels ($b \\gg y$), $R_h \\approx y$ and $q = \\frac{1}{n}y^{5/3}S_0^{1/2}$.',
    }));
  });

  // 19. Specific energy, critical depth y_c & E_min = 1.5 y_c (10)
  const critCases: Array<[number, number]> = [
    [3.13, 1], [8.86, 2], [16.28, 3], [6.26, 2], [25.06, 4],
    [4.43, 1], [12.53, 2], [1.1, 0.5], [10.85, 2.5], [19.8, 3],
  ];
  critCases.forEach(([q], idx) => {
    const id = nextId();
    const yc = Math.cbrt((q * q) / 9.81);
    const eMin = 1.5 * yc;
    const askEmin = idx % 2 === 1;
    const ans = askEmin ? eMin : yc;
    const opts = askEmin
      ? buildNumericOptions(id, eMin, [yc, 1.25 * yc, 2 * yc], 'm', 2)
      : buildNumericOptions(id, yc, [eMin, (q * q) / 9.81, yc * 0.5], 'm', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_specific_energy_critical',
      patternFa: 'انرژی مخصوص، عمق بحرانی ($y_c$) و حداقل انرژی ($E_{\\min} = 1.5 y_c$)',
      patternEn: 'Specific Energy, Critical Depth ($y_c$) & $E_{\\min} = 1.5 y_c$',
      difficulty: 1,
      lessonId: 'f8_open_channel',
      promptFa: `در یک کانال مستطیلی با دبی در واحد عرض $q = ${q}\\,\\text{m}^2/\\text{s}$، ${askEmin ? 'حداقل انرژی مخصوص ($E_{\\min}$)' : 'عمق بحرانی جریان ($y_c$)'} چند متر است؟ ($g = 9.81\\,\\text{m/s}^2$)`,
      promptEn: `In a rectangular channel with unit discharge $q=${q}\\,\\text{m}^2/\\text{s}$, find ${askEmin ? 'minimum specific energy $E_{\\min}$' : 'critical depth $y_c$'}.`,
      ...opts,
      solutionFa: `$y_c = \\left(\\frac{q^2}{g}\\right)^{1/3} = \\left(\\frac{${q}^2}{9.81}\\right)^{1/3} = ${fmt(yc, 2)}\\,\\text{m}$ و $E_{\\min} = \\frac{3}{2}y_c = ${fmt(eMin, 2)}\\,\\text{m}$.`,
      solutionEn: `$y_c = (q^2/g)^{1/3} = ${fmt(yc, 2)}\\,\\text{m}$, $E_{\\min} = 1.5 y_c = ${fmt(eMin, 2)}\\,\\text{m}$.`,
      examTipFa: 'در کانال مستطیلی $E_{\\min} = 1.5y_c$ و در کانال مثلثی $E_{\\min} = 1.25y_c$ است.',
      examTipEn: 'Rectangular: $E_{\\min} = 1.5y_c$; Triangular: $E_{\\min} = 1.25y_c$.',
    }));
  });

  // 20. Maximum floor hump height without choking Δz_max (10)
  const humpCases: Array<[number, number]> = [
    [2.0, 2.0], [2.5, 2.0], [3.0, 2.5], [1.8, 1.5], [2.2, 1.8],
    [3.5, 3.0], [2.4, 2.0], [1.6, 1.2], [2.8, 2.2], [3.2, 2.4],
  ];
  humpCases.forEach(([y1, V1]) => {
    const id = nextId();
    const E1 = y1 + (V1 * V1) / (2 * 9.81);
    const q = y1 * V1;
    const yc = Math.cbrt((q * q) / 9.81);
    const eMin = 1.5 * yc;
    const dzMax = Math.max(0.05, E1 - eMin);
    const opts = buildNumericOptions(id, dzMax, [y1 - yc, E1 - yc, dzMax * 1.5], 'm', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_channel_hump_choking',
      patternFa: 'حداکثر ارتفاع پله (برآمدگی) کف کانال بدون خفگی ($\\Delta z_{\\max}$)',
      patternEn: 'Maximum Channel Hump Height Without Choking',
      difficulty: 2,
      lessonId: 'f8_open_channel',
      promptFa: `در یک کانال مستطیلی جریان زیربحرانی با عمق $y_1 = ${y1}\\,\\text{m}$ و سرعت $V_1 = ${V1}\\,\\text{m/s}$ برقرار است. حداکثر ارتفاع برآمدگی کف ($\\Delta z_{\\max}$) که بدون ایجاد خفگی و تغییر عمق بالادست قابل اجراست چقدر است؟`,
      promptEn: `Subcritical flow in a rectangular channel has $y_1=${y1}\\,\\text{m}$ and $V_1=${V1}\\,\\text{m/s}$. Find maximum hump height $\\Delta z_{\\max}$ without choking upstream flow.`,
      ...opts,
      solutionFa: `$E_1 = ${y1} + \\frac{${V1}^2}{19.62} = ${fmt(E1, 2)}\\,\\text{m}$ و $q = ${fmt(q, 2)}$ پس $y_c = ${fmt(yc, 2)}\\,\\text{m}$ و $E_{\\min} = 1.5y_c = ${fmt(eMin, 2)}\\,\\text{m}$. بنابراین $\\Delta z_{\\max} = E_1 - E_{\\min} = ${fmt(dzMax, 2)}\\,\\text{m}$.`,
      solutionEn: `$E_1=${fmt(E1, 2)}\\,\\text{m}$, $E_{\\min}=1.5y_c=${fmt(eMin, 2)}\\,\\text{m}$, so $\\Delta z_{\\max}=E_1-E_{\\min}=${fmt(dzMax, 2)}\\,\\text{m}$.`,
      examTipFa: 'بسیاری از داوطلبان به اشتباه $y_1 - y_c$ را حساب می‌کنند؛ پاسخ صحیح $E_1 - E_{\\min}$ است.',
      examTipEn: 'Never subtract $y_1 - y_c$; choking limit is always $E_1 - E_{\\min}$.',
    }));
  });

  // 21. Hydraulic jump sequent depth y_2 & energy loss ΔE (10)
  const jumpCases: Array<[number, number]> = [
    [0.5, 4], [0.4, 5], [0.6, 3], [0.5, 6], [0.3, 4],
    [0.8, 3.5], [0.4, 6], [0.5, 5], [0.25, 4], [0.6, 4.5],
  ];
  jumpCases.forEach(([y1, Fr1], idx) => {
    const id = nextId();
    const y2 = (y1 / 2) * (Math.sqrt(1 + 8 * Fr1 * Fr1) - 1);
    const dE = Math.pow(y2 - y1, 3) / (4 * y1 * y2);
    const askLoss = idx % 2 === 1;
    const ans = askLoss ? dE : y2;
    const opts = askLoss
      ? buildNumericOptions(id, dE, [y2 - y1, Math.pow(y2 - y1, 2) / (4 * y1), dE * 2], 'm', 2)
      : buildNumericOptions(id, y2, [y1 * Fr1, y2 * 0.7, (y1 / 2) * (Math.sqrt(1 + 8 * Fr1 * Fr1) + 1)], 'm', 2);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_hydraulic_jump',
      patternFa: 'پرش هیدرولیکی: عمق مزدوج ($y_2$) و افت انرژی ($\\Delta E$)',
      patternEn: 'Hydraulic Jump: Sequent Depth ($y_2$) & Energy Dissipation ($\\Delta E$)',
      difficulty: 2,
      lessonId: 'f8_open_channel',
      promptFa: `در یک کانال مستطیلی افقی، پرش هیدرولیکی با عمق اولیه $y_1 = ${y1}\\,\\text{m}$ و عدد فرود $Fr_1 = ${Fr1}$ رخ می‌دهد. ${askLoss ? 'افت انرژی مخصوص در پرش ($\\Delta E$)' : 'عمق مزدوج پس از پرش ($y_2$)'} چند متر است؟`,
      promptEn: `A hydraulic jump occurs in a horizontal rectangular channel with $y_1=${y1}\\,\\text{m}$ and $Fr_1=${Fr1}$. Find ${askLoss ? 'head loss $\\Delta E$' : 'sequent depth $y_2$'}.`,
      ...opts,
      solutionFa: `از معادله بلانژه: $y_2 = \\frac{y_1}{2}(\\sqrt{1+8Fr_1^2}-1) = ${fmt(y2, 2)}\\,\\text{m}$.${askLoss ? ` افت انرژی $\\Delta E = \\frac{(y_2-y_1)^3}{4y_1 y_2} = ${fmt(dE, 2)}\\,\\text{m}$.` : ''}`,
      solutionEn: `Belanger eq: $y_2 = ${fmt(y2, 2)}\\,\\text{m}$.${askLoss ? ` $\\Delta E = (y_2-y_1)^3/(4y_1y_2) = ${fmt(dE, 2)}\\,\\text{m}$.` : ''}`,
      examTipFa: 'در پرش هیدرولیکی نیروی مخصوص ($M_1 = M_2$) پایسته است، نه انرژی مخصوص!',
      examTipEn: 'Specific force $M$ is conserved across a hydraulic jump, not specific energy $E$.',
    }));
  });

  // 22. Gradually Varied Flow (GVF) water surface profiles classification (10)
  const gvfCases: Array<[string, string, string, string, string, string, string, string]> = [
    ['ملایم ($y_n > y_c$) و عمق جریان $y > y_n > y_c$ (پشت سد)', 'mild slope ($y_n > y_c$) with $y > y_n > y_c$ (backwater behind dam)', 'M1 (منحنی پس‌زدگی صعودی)', 'M1 (Rising backwater)', 'M2 (منحنی افتان)', 'M2 (Drawdown)', 'S1 (منحنی صعودی تند)', 'S1 (Steep rising)'],
    ['ملایم ($y_n > y_c$) و عمق جریان $y_n > y > y_c$ (بالادست ریزش آزاد)', 'mild slope ($y_n > y_c$) with $y_n > y > y_c$ (upstream of free overfall)', 'M2 (منحنی افتان)', 'M2 (Drawdown curve)', 'M1 (منحنی پس‌زدگی)', 'M1 (Backwater)', 'M3 (صعودی فوق‌بحرانی)', 'M3 (Supercritical rising)'],
    ['ملایم ($y_n > y_c$) و عمق جریان $y < y_c < y_n$ (پایین‌دست دریچه کشویی)', 'mild slope ($y_n > y_c$) with $y < y_c < y_n$ (downstream of sluice gate)', 'M3 (صعودی به سمت پرش)', 'M3 (Rising toward jump)', 'S3 (صعودی تند)', 'S3 (Steep rising)', 'M2 (منحنی افتان)', 'M2 (Drawdown)'],
    ['تند ($y_c > y_n$) و عمق جریان $y > y_c > y_n$ (پشت مانع روی شیب تند)', 'steep slope ($y_c > y_n$) with $y > y_c > y_n$', 'S1 (صعودی زیربحرانی)', 'S1 (Subcritical rising)', 'S2 (افتان فوق‌بحرانی)', 'S2 (Supercritical drawdown)', 'M1 (پس‌زدگی ملایم)', 'M1 (Mild backwater)'],
    ['تند ($y_c > y_n$) و عمق جریان $y_c > y > y_n$ (ابتدای سرریز یا تغییر شیب ملایم به تند)', 'steep slope ($y_c > y_n$) with $y_c > y > y_n$', 'S2 (افتان به سمت $y_n$)', 'S2 (Drawdown to $y_n$)', 'S3 (صعودی به سمت $y_n$)', 'S3 (Rising to $y_n$)', 'M2 (افتان ملایم)', 'M2 (Mild drawdown)'],
    ['تند ($y_c > y_n$) و عمق جریان $y < y_n < y_c$ (پایین‌دست دریچه روی شیب تند)', 'steep slope ($y_c > y_n$) with $y < y_n < y_c$', 'S3 (صعودی به سمت $y_n$)', 'S3 (Rising to $y_n$)', 'M3 (صعودی ملایم)', 'M3 (Mild rising)', 'S2 (افتان)', 'S2 (Drawdown)'],
    ['افقی ($S_0 = 0$) و عمق جریان $y > y_c$ (جریان زیربحرانی)', 'horizontal slope ($S_0=0$) with $y > y_c$', 'H2 (افتان زیربحرانی)', 'H2 (Subcritical drawdown)', 'H1 (صعودی افقی)', 'H1 (Does not exist)', 'H3 (صعودی فوق‌بحرانی)', 'H3 (Supercritical rising)'],
    ['افقی ($S_0 = 0$) و عمق جریان $y < y_c$ (پایین‌دست دریچه)', 'horizontal slope ($S_0=0$) with $y < y_c$', 'H3 (صعودی فوق‌بحرانی)', 'H3 (Supercritical rising)', 'H2 (افتان زیربحرانی)', 'H2 (Drawdown)', 'A3 (شیب معکوس)', 'A3 (Adverse rising)'],
    ['معکوس ($S_0 < 0$) و عمق جریان $y > y_c$', 'adverse slope ($S_0 < 0$) with $y > y_c$', 'A2 (افتان روی شیب معکوس)', 'A2 (Adverse drawdown)', 'A1 (منطقه ۱ معکوس)', 'A1 (Does not exist)', 'M2 (افتان ملایم)', 'M2 (Mild drawdown)'],
    ['بحرانی ($y_n = y_c$) و عمق جریان $y > y_c$', 'critical slope ($y_n = y_c$) with $y > y_c$', 'C1 (صعودی نزدیک به افقی)', 'C1 (Rising nearly horizontal)', 'C2 (افتان بحرانی)', 'C2 (Uniform critical)', 'C3 (فوق‌بحرانی)', 'C3 (Supercritical)'],
  ];
  gvfCases.forEach(([condFa, condEn, okFa, okEn, d1Fa, d1En, d2Fa, d2En]) => {
    const id = nextId();
    const opts = buildShuffledOptions(id, [okFa, okEn], [
      [d1Fa, d1En],
      [d2Fa, d2En],
      ['جریان یکنواخت (dy/dx = 0)', 'Uniform flow (dy/dx = 0)'],
    ]);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_gvf_profiles',
      patternFa: 'پروفیل‌های سطح آب در جریان متغیر تدریجی (GVF: M, S, C, H, A)',
      patternEn: 'Gradually Varied Flow (GVF) Water Surface Profiles',
      difficulty: 2,
      lessonId: 'f8_open_channel',
      promptFa: `در یک کانال روباز با شیب ${condFa}، کدام پروفیل سطح آب (GVF) تشکیل می‌شود؟`,
      promptEn: `In an open channel with ${condEn}, which GVF water surface profile develops?`,
      ...opts,
      solutionFa: `بر اساس علامت $\\frac{dy}{dx} = \\frac{S_0 - S_f}{1 - Fr^2}$ و موقعیت عمق $y$ نسبت به $y_n$ و $y_c$، پروفیل تشکیل‌شده **${okFa}** است.`,
      solutionEn: `From $dy/dx = (S_0-S_f)/(1-Fr^2)$, the profile is **${okEn}**.`,
      examTipFa: 'قانون طلایی GVF: ناحیه ۱ و ۳ همیشه صعودی ($dy/dx > 0$) و ناحیه ۲ همیشه نزولی ($dy/dx < 0$) است؛ در شیب افقی و معکوس ناحیه ۱ وجود ندارد.',
      examTipEn: 'Zones 1 & 3 are always rising; Zone 2 is always falling. H1 and A1 do not exist.',
    }));
  });

  // 23. Rectangular sharp-crested & 90-deg V-notch weirs (10)
  const weirCases: Array<[number, number, boolean]> = [
    [2, 0.25, false], [3, 0.36, false], [1.5, 0.16, false], [2.5, 0.25, false], [4, 0.09, false],
    [0, 0.2, true], [0, 0.4, true], [0, 0.3, true], [0, 0.5, true], [0, 0.25, true],
  ];
  weirCases.forEach(([L, H, isVNotch]) => {
    const id = nextId();
    const Cd = 0.6;
    const Q = isVNotch
      ? (8 / 15) * Cd * Math.sqrt(2 * 9.81) * Math.pow(H, 2.5) // 90 deg -> tan(45)=1
      : (2 / 3) * Cd * Math.sqrt(2 * 9.81) * L * Math.pow(H, 1.5);
    const opts = buildNumericOptions(id, Q, [Q * 1.5, Q * 0.5, Q / Cd], 'm^3/s', 3);
    qs.push(createSyntheticQuestion({
      id,
      subjectId: 'fluids',
      patternId: 'flu_weirs',
      patternFa: 'سرریزهای لبه‌تیز مستطیلی و مثلثی ۹۰ درجه',
      patternEn: 'Sharp-Crested Rectangular & 90° V-Notch Weirs',
      difficulty: 2,
      lessonId: 'f8_structures',
      promptFa: isVNotch
        ? `آب با ارتفاع هد $H = ${H}\\,\\text{m}$ از روی یک سرریز مثلثی ۹۰ درجه با ضریب دبی $C_d = ${Cd}$ عبور می‌کند. دبی جریان چند متر مکعب بر ثانیه است؟`
        : `آب با ارتفاع هد $H = ${H}\\,\\text{m}$ از روی سرریز مستطیلی لبه‌تیز بدون انقباض جانبی به طول $L = ${L}\\,\\text{m}$ و ضریب دبی $C_d = ${Cd}$ سرریز می‌شود. دبی جریان چقدر است؟`,
      promptEn: isVNotch
        ? `Water flows over a 90° V-notch weir ($C_d=${Cd}$) under head $H=${H}\\,\\text{m}$. Calculate discharge $Q$.`
        : `Water flows over a suppressed sharp-crested rectangular weir ($L=${L}\\,\\text{m}, C_d=${Cd}$) at head $H=${H}\\,\\text{m}$. Find discharge $Q$.`,
      ...opts,
      solutionFa: isVNotch
        ? `$Q = \\frac{8}{15} C_d \\sqrt{2g} \\tan(45^\\circ) H^{5/2} = \\frac{8}{15}(0.6)\\sqrt{19.62}(${H})^{2.5} = ${fmt(Q, 3)}\\,\\text{m}^3/\\text{s}$.`
        : `$Q = \\frac{2}{3} C_d \\sqrt{2g} L H^{3/2} = \\frac{2}{3}(0.6)\\sqrt{19.62}(${L})(${H})^{1.5} = ${fmt(Q, 3)}\\,\\text{m}^3/\\text{s}$.`,
      solutionEn: isVNotch
        ? `$Q = \\frac{8}{15} C_d \\sqrt{2g} H^{5/2} = ${fmt(Q, 3)}\\,\\text{m}^3/\\text{s}$.`
        : `$Q = \\frac{2}{3} C_d \\sqrt{2g} L H^{3/2} = ${fmt(Q, 3)}\\,\\text{m}^3/\\text{s}$.`,
      examTipFa: 'خطای نسبی دبی در سرریز مستطیلی $1.5(\\Delta H/H)$ و در سرریز مثلثی $2.5(\\Delta H/H)$ است.',
      examTipEn: 'Relative discharge error is $1.5(\\Delta H/H)$ for rectangular and $2.5(\\Delta H/H)$ for V-notch weirs.',
    }));
  });

  return qs;
}
