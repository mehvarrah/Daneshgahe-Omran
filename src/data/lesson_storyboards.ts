import { elementModel, type LessonSlide } from './chapters/lesson_types';
import { directShearSteps, sphereSteps } from './chapters/element_steps';
import { DiagramType, NativeModuleSpec } from './module_specs';

export type { AnimSceneKind, LessonSlide } from './chapters/lesson_types';

/**
 * Generates a rich 6-to-7 slide choreographed interactive storyboard for EVERY module
 * across all 16 chapters (Ch. 1–15 + Ch. 16 Appendices) with distinct non-repeating scenes.
 */
export function buildStoryboardForModule(spec: NativeModuleSpec): LessonSlide[] {
  const d: DiagramType = spec.diagram;
  const variant = elementModel(spec.key);
  if (variant === 'direct_shear') return directShearSteps();
  if (variant === 'spherical_vessel') return sphereSteps();
  const th0 = spec.theorySteps[0];
  const th1 = spec.theorySteps[1];
  const th2 = spec.theorySteps[2];
  const f0 = spec.fields[0];
  const fLast = spec.fields[spec.fields.length - 1];
  const cp0 = spec.checkpoints[0];

  // =========================================================================
  // CHAPTER 1: PIN & CLEVIS / DOUBLE SHEAR (7-Slide Bespoke Sequence)
  // =========================================================================
  if (d === 'pin_clevis' || d === 'double_shear') {
    const isDouble = d === 'double_shear';
    return [
      {
        id: 'pin-1',
        animScene: 'overview',
        titleFa: 'گام ۱: شناخت اجزای اتصال پینی و مسیر انتقال نیرو',
        titleEn: 'Step 1: Pin Connection Assembly & Load Path',
        narrationFa: `در این اتصال ${isDouble ? 'دوبرشی (چنگکی)' : 'تک‌برشی'}، نیروی کششی P به میله اعمال شده و از طریق پین استوانه‌ای به قطر d به پایه چپ منتقل می‌شود. برای طراحی ایمن، باید ۴ نوع تنش مختلف را در این اتصال بررسی کنیم.`,
        narrationEn: `In this ${isDouble ? 'double-shear clevis' : 'single-shear'} joint, axial tensile force P pulls the flat bar and transfers through cylindrical pin diameter d into the fixed clevis. Safe design requires checking four distinct stress modes.`,
        calloutFa: '۴ حالت بحرانی: کشش ناخالص · کشش خالص در سوراخ · برش پین · تنش اتکایی',
        calloutEn: 'Four Checkpoints: Gross Tension · Net Section · Pin Shear · Bearing Stress',
        eq: 'σ = P / A   ,   τ = V / A_v   ,   σ_b = P / A_b',
      },
      {
        id: 'pin-2',
        animScene: 'explode_load',
        titleFa: 'گام ۲: نمای انفجاری و برهم‌کنش میله، چنگک و پین',
        titleEn: 'Step 2: Exploded View & Action-Reaction Transfer',
        narrationFa: `وقتی قطعات را از هم جدا می‌کنیم (نمای انفجاری)، می‌بینیم که کل نیروی P از میله به بدنه میانی پین وارد شده و سپس در ${isDouble ? 'دو شاخک بالا و پایین چنگک (هر کدام P/2)' : 'صفحه تکیه‌گاه'} به تعادل می‌رسد.`,
        narrationEn: `Separating the assembly shows how total load P pushes against the pin shank, which in turn distributes ${isDouble ? 'P/2 to the top clevis fork and P/2 to the bottom fork' : 'reaction P across the overlapping plate'}.`,
        calloutFa: isDouble ? 'هر بازوی چنگک دقیقاً نصف بار کل (P/2) را تحمل می‌کند.' : 'کل نیروی P از یک سطح تماس مشترک عبور می‌کند.',
        calloutEn: isDouble ? 'Each clevis arm carries V = P / 2.' : 'Full force P passes across a single interface plane.',
        eq: isDouble ? 'F_arm = P / 2' : 'F_arm = P',
      },
      {
        id: 'pin-3',
        animScene: 'cut_gross',
        titleFa: 'گام ۳: برش فرضی دور از سوراخ و تنش نرمال ناخالص (σ_gross)',
        titleEn: 'Step 3: Section Cut Away from Hole — Gross Normal Stress',
        narrationFa: 'برای یافتن تنش در بدنه اصلی میله، صفحه‌ای فرضی عمود بر محور و دور از سوراخ پین می‌زنیم. با جدا کردن بخش بریده‌شده، سطح مقطع مستطیلی کامل A_gross = b · t نمایان می‌شود و تنش کششی یکنواخت بر آن اثر می‌گذارد.',
        narrationEn: 'Pass an imaginary cutting plane perpendicular to the bar away from the hole. Exposing the internal cross-section reveals a full rectangle A_gross = b · t carrying uniform tensile stress.',
        calloutFa: 'تنش نرمال عمود بر سطح مقطع است و تمام عرض b در تحمل بار مشارکت دارد.',
        calloutEn: 'Normal stress acts perpendicular to the exposed full rectangular area b × t.',
        eq: 'A_gross = b · t   ⇒   σ_gross = P / (b · t)',
      },
      {
        id: 'pin-4',
        animScene: 'cut_net',
        titleFa: 'گام ۴: برش از مرکز سوراخ و تنش نرمال خالص (σ_net)',
        titleEn: 'Step 4: Cut Through the Pin Hole — Net Normal Stress',
        narrationFa: 'حالا صفحه برش را دقیقاً از مرکز سوراخ پین عبور می‌دهیم. سوراخ به قطر d بخشی از فلز را حذف کرده است؛ بنابراین مساحت مقاوم کوچک‌تر شده و تنها دو نوار کناری با عرض کل (b − d) باقی می‌مانند.',
        narrationEn: 'Now shift the cutting plane directly through the pin hole centerline. Removing diameter d leaves only two side ligaments totaling width (b − d), concentrating force onto a smaller net area.',
        calloutFa: 'چون A_net < A_gross است، تنش خالص σ_net همواره بزرگ‌تر از σ_gross می‌شود!',
        calloutEn: 'Because A_net < A_gross for the same load P, σ_net is always greater than σ_gross.',
        eq: 'A_net = (b - d) · t   ⇒   σ_net = P / [(b - d) · t]',
      },
      {
        id: 'pin-5',
        animScene: 'shear_cut',
        titleFa: `گام ۵: مکانیزم برش پین (${isDouble ? 'دوبرشی' : 'تک‌برشی'}) — τ_pin`,
        titleEn: `Step 5: ${isDouble ? 'Double' : 'Single'} Shear Failure Across the Pin`,
        narrationFa: `میله کشیده‌شده تلاش می‌کند بخش میانی پین را نسبت به چنگک بلغزاند و پین را از ${isDouble ? 'دو مقطع دایره‌ای هم‌زمان' : 'یک مقطع دایره‌ای'} ببرد. تنش برشی مماس بر سطح مقطع دایره‌ای πd²/4 عمل می‌کند.`,
        narrationEn: `The pulling plate tries to slice the pin across ${isDouble ? 'two circular shear planes simultaneously (top & bottom of the inner link)' : 'one circular shear plane'}. Shear stress τ acts parallel to the circular cross-section.`,
        calloutFa: isDouble ? 'برش مضاعف نیروی برشی هر مقطع را نصف می‌کند (V = P/2).' : 'تمام نیروی P از یک سطح مقطع دایره‌ای پین عبور می‌کند.',
        calloutEn: isDouble ? 'Two shear planes halve the shear stress on the pin!' : 'Single circular plane resists entire force P.',
        eq: `A_pin = πd² / 4   ⇒   τ_pin = P / (${isDouble ? 2 : 1} · A_pin)`,
      },
      {
        id: 'pin-6',
        animScene: 'bearing_proj',
        titleFa: 'گام ۶: تنش اتکایی (تماسی) بین استوانه پین و جداره سوراخ — σ_b',
        titleEn: 'Step 6: Bearing (Contact) Stress on Projected Area d × t',
        narrationFa: 'پین استوانه‌ای به دیواره داخلی سوراخ فشار می‌آورد (له‌شدگی یا Bearing). در مکانیک مصالح برای سادگی، تنش اتکایی میانگین را با تقسیم نیروی P بر مساحت تصویر مستطیلی (قطر d × ضخامت t) محاسبه می‌کنیم.',
        narrationEn: 'The cylindrical pin compresses the curved hole wall. By standard convention, average bearing stress divides load P by the flat projected rectangle (diameter d × plate thickness t).',
        calloutFa: 'مساحت اتکایی یک مستطیل تصویرشده به ابعاد d × t است، نه نیم‌استوانه!',
        calloutEn: 'Bearing area is the projected rectangle A_b = d · t, not the curved half-cylinder.',
        eq: 'A_b = d · t   ⇒   σ_b = P / (d · t)',
      },
      {
        id: 'pin-7',
        animScene: 'live_lab',
        titleFa: 'گام ۷: آزمایشگاه تعاملی و مقایسه همزمان تنش‌ها',
        titleEn: 'Step 7: Live Parametric Lab & Stress Comparison',
        narrationFa: 'اسلایدرها را تغییر دهید و ببینید چطور کاهش عرض b یا قطر پین d هر یک از ۴ تنش σ_gross، σ_net، τ_pin و σ_b را به‌صورت لحظه‌ای جابجا می‌کند.',
        narrationEn: 'Drag the interactive sliders below to observe how changing load P, plate width b, thickness t, or pin diameter d shifts all four failure stresses live.',
        calloutFa: 'حالت بحرانی‌تر را از روی نمودار مقایسه‌ای تشخیص دهید.',
        calloutEn: 'Compare all four calculated stresses live to spot the governing failure mode.',
        eq: 'σ_max ≤ σ_allow  ,  τ_max ≤ τ_allow',
      },
    ];
  }

  // =========================================================================
  // CHAPTER 1 & 4: PUNCH SHEAR / BOLTED FLANGE / SHEAR KEY / AXIAL / DESIGN FS
  // =========================================================================
  if (d === 'punch_shear' || d === 'bolted_flange' || d === 'axial_bar' || d === 'beam_strut_fs') {
    const isPunch = d === 'punch_shear';
    const isFlange = d === 'bolted_flange';
    const isFS = d === 'beam_strut_fs';
    const isKey = spec.key.includes('m01_09');
    const isTwoBar = spec.key.includes('m01_04') || isFS;
    return [
      {
        id: 'ch14-1',
        animScene: 'overview',
        titleFa: isKey
          ? 'گام ۱: انتقال گشتاور شفت به توپی از طریق خار'
          : isPunch
          ? 'گام ۱: هندسه پانچ دایره‌ای و ورق تحت برش'
          : isFS
          ? 'گام ۱: شناخت سازه و فلسفه طراحی بر مبنای ضریب اطمینان (FS)'
          : 'گام ۱: مدل فیزیکی سازه و مسیر انتقال بار',
        titleEn: isKey
          ? 'Step 1: Torque Transfer via Key & Shaft'
          : isPunch
          ? 'Step 1: Cylindrical Punch & Sheet Geometry'
          : isFS
          ? 'Step 1: Structural Assembly & Factor of Safety Philosophy'
          : 'Step 1: Structural Geometry & Load Path',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: isPunch
          ? 'محیط دایره پانچ در ضخامت ورق (π·d·t) سطح مقاوم برش است.'
          : isKey
          ? 'نیروی مماسی روی خار برابر F = T / r است.'
          : 'هدف تعیین دقیق نیروهای داخلی و مقایسه تنش کاری با تنش مجاز است.',
        calloutEn: isPunch
          ? 'Cylindrical perimeter π·d over thickness t resists punching.'
          : isKey
          ? 'Tangential force on the key equals F = T / r.'
          : 'Isolate internal member forces before sizing or checking stress.',
        eq: th0?.eq,
      },
      {
        id: 'ch14-2',
        animScene: 'fbd_forces',
        titleFa: 'گام ۲: نمودار جسم آزاد (FBD) و برقراری تعادل استاتیکی',
        titleEn: 'Step 2: Free-Body Diagram & Static Equilibrium',
        narrationFa: isTwoBar
          ? 'گره یا تیر صلب را جدا می‌کنیم؛ نیروهای تکیه‌گاهی و کششی/فشاری میله‌ها با معادلات ΣF_x = 0، ΣF_y = 0 و ΣM = 0 محاسبه می‌شوند.'
          : 'کل سازه یا بخش جداشده را در نمودار جسم آزاد قرار می‌دهیم تا برآیند نیروی داخلی دقیقاً برابر با نیروی محرک یا عکس‌العمل تکیه‌گاه شود.',
        narrationEn: isTwoBar
          ? 'Isolate the joint or rigid beam free-body diagram and solve internal axial bar forces using ΣF_x = 0, ΣF_y = 0, and ΣM = 0.'
          : 'Draw the free-body diagram of the cut assembly to equate external applied load to the internal section resultant.',
        calloutFa: 'عضو دو‌نیرویی مفصلی فقط کشش یا فشار خالص محوری را منتقل می‌کند.',
        calloutEn: 'Pin-ended two-force members carry pure axial tension or compression.',
        eq: 'ΣF_x = 0  ,  ΣF_y = 0  ,  ΣM_O = 0',
      },
      {
        id: 'ch14-3',
        animScene: isPunch || isKey || isFlange ? 'shear_cut' : 'cut_gross',
        titleFa: isPunch || isKey || isFlange ? 'گام ۳: برش سطح تماس و مکانیزم لغزش برشی' : 'گام ۳: برش فرضی عمود بر محور عضو',
        titleEn: isPunch || isKey || isFlange ? 'Step 3: Shear Plane Slicing & Slip Mechanism' : 'Step 3: Transverse Imaginary Cut & Internal Resultant',
        narrationFa: th0?.bodyFa || 'سطح مقاوم در برابر برش یا کشش با زدن صفحه برش مشخص می‌شود.',
        narrationEn: th0?.bodyEn || 'Passing a cutting plane isolates the resisting area carrying internal stress.',
        calloutFa: th1?.titleFa || 'توزیع تنش میانگین روی سطح مقاوم یکنواخت فرض می‌شود.',
        calloutEn: th1?.titleEn || 'Average stress assumes uniform resultant distribution across the cut area.',
        eq: th1?.eq || f0?.formulaStr,
      },
      {
        id: 'ch14-4',
        animScene: 'stress_profile',
        titleFa: 'گام ۴: استخراج فرمول، تبدیل واحدها و توزیع تنش داخلی',
        titleEn: 'Step 4: Stress Profile, Units & Formula Derivation',
        narrationFa: th1?.bodyFa || `رابطه کلیدی ${f0?.labelFa || 'تنش'} در واحدهای استاندارد (N و mm² → MPa) اعمال می‌شود.`,
        narrationEn: th1?.bodyEn || `Apply ${f0?.labelEn || 'governing stress equation'} consistently in N and mm² to obtain MPa directly.`,
        calloutFa: '۱ مگاپاسکال دقیقاً برابر ۱ نیوتن بر میلی‌متر مربع است (1 MPa = 1 N/mm²).',
        calloutEn: '1 MPa is identically 1 N/mm² — convert kN × 1000 → N and m → mm.',
        eq: f0?.formulaStr,
      },
      {
        id: 'ch14-5',
        animScene: 'wedge_fbd',
        titleFa: isFS ? 'گام ۵: کنترل شرط ایمنی و انتخاب حداقل مساحت طراحی' : 'گام ۵: بررسی حالت بحرانی و کنترل طراحی مهندسی',
        titleEn: isFS ? 'Step 5: Safety Criterion & Minimum Required Sizing' : 'Step 5: Critical Limit-State Check & Design Rules',
        narrationFa:
          cp0?.explainFa ||
          (isFS
            ? 'پس از محاسبه تنش مجاز (σ_allow = σ_fail / FS)، مساحت مورد نیاز هر عضو تعیین شده و با مقدار موجود مقایسه می‌گردد.'
            : 'در این مرحله بحرانی‌ترین عضو یا سطح برش شناسایی می‌شود تا ضریب اطمینان واقعی سازه افت نکند.'),
        narrationEn:
          cp0?.explainEn ||
          (isFS
            ? 'After finding σ_allow = σ_fail / FS, determine minimum required area A_req = F / σ_allow and verify against failure.'
            : 'Identify the governing stress mode so actual working stress never exceeds material allowable limits.'),
        calloutFa: th2?.bodyFa || 'همواره بزرگ‌ترین تنش یا کوچک‌ترین مساحت مجاز حاکم بر طراحی است.',
        calloutEn: th2?.bodyEn || 'The most critical stress mode always governs structural safety.',
        eq: fLast?.formulaStr,
      },
      {
        id: 'ch14-6',
        animScene: 'live_lab',
        titleFa: 'گام ۶: آزمایشگاه تعاملی و آزمون حساسیت پارامترها',
        titleEn: 'Step 6: Live Parametric Sensitivity Lab',
        narrationFa: 'اسلایدرهای نیرو، قطر و ابعاد مقطع را تغییر دهید و اثر هم‌زمان آن را روی مدل سازه و گیج تنش ببینید.',
        narrationEn: 'Adjust force and dimensions interactively to observe live shifts in resisting area, factor of safety, and MPa outputs.',
        calloutFa: 'دو برابر کردن سطح مقطع، تنش محوری را دقیقاً نصف می‌کند.',
        calloutEn: 'Doubling resisting area immediately halves average stress.',
        eq: fLast?.formulaStr,
      },
    ];
  }

  // =========================================================================
  // CHAPTER 1 (M1.11–M1.13): INCLINED PLANE STRESSES (6 Slides)
  // =========================================================================
  if (d === 'inclined_plane') {
    return [
      {
        id: 'inc-1',
        animScene: 'overview',
        titleFa: 'گام ۱: میله منشوری تحت کشش محوری خالص روی مقطع عمودی (θ = 0°)',
        titleEn: 'Step 1: Prismatic Bar Under Uniaxial Load (θ = 0°)',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: 'روی برش عمود بر محور فقط تنش نرمال σ₀ = P/A داریم و برش صفر است.',
        calloutEn: 'On a vertical transverse cut (θ = 0°), only σ₀ = P/A exists with zero shear.',
        eq: 'σ₀ = P / A',
      },
      {
        id: 'inc-2',
        animScene: 'fbd_forces',
        titleFa: 'گام ۲: تعادل گوه بریده‌شده تحت زاویه مایل θ',
        titleEn: 'Step 2: Free-Body Equilibrium of the Inclined Wedge',
        narrationFa: 'میله را با صفحه مایل به زاویه θ می‌بریم. نیروی افقی P در سمت چپ باید توسط دو مؤلفه داخلی عمود بر سطح (N) و مماس بر سطح (V) متعادل شود.',
        narrationEn: 'Slice the bar at angle θ. Horizontal load P on the left end is balanced by internal normal force N and shear force V on the oblique cut.',
        calloutFa: 'N = P·cos(θ) عمود بر سطح مایل و V = -P·sin(θ) هم‌راستا با سطح مایل است.',
        calloutEn: 'N = P·cos(θ) acts normal and V = -P·sin(θ) acts tangent to the inclined face.',
        eq: 'N = P·cos(θ)  ,  V = -P·sin(θ)',
      },
      {
        id: 'inc-3',
        animScene: 'wedge_fbd',
        titleFa: 'گام ۳: بزرگ‌شدن مساحت سطح مایل A_θ = A / cos(θ)',
        titleEn: 'Step 3: Inclined Cut Area Geometry A_θ = A / cos(θ)',
        narrationFa: 'مساحت صفحه مایل با افزایش زاویه θ بزرگ‌تر از مساحت عمودی A می‌شود (A_θ = A / cos θ). بنابراین برای یافتن تنش‌ها هم نیرو و هم مساحت به θ وابسته‌اند.',
        narrationEn: 'Because the oblique plane stretches across width, its area grows to A_θ = A / cos(θ). Both force components and area depend on cos(θ).',
        calloutFa: 'تنش نرمال ضرب در cos²(θ) و تنش برشی ضرب در sin(θ)·cos(θ) می‌شود!',
        calloutEn: 'Dividing N and V by A/cos(θ) produces cos²(θ) and sin(θ)cos(θ) factors.',
        eq: 'A_θ = A / cos(θ)',
      },
      {
        id: 'inc-4',
        animScene: 'stress_profile',
        titleFa: 'گام ۴: روابط تبدیل تنش روی صفحه مایل (σ_θ و τ_θ)',
        titleEn: 'Step 4: Oblique Plane Stress Equations σ_θ & τ_θ',
        narrationFa: th1?.bodyFa || 'با تقسیم N و V بر A_θ، معادلات σ_θ = (P/A)cos²θ و τ_θ = -(P/A)sinθ·cosθ به دست می‌آیند.',
        narrationEn: th1?.bodyEn || 'Dividing N and V by A_θ yields σ_θ = σ₀cos²θ and τ_θ = -(σ₀/2)sin(2θ).',
        calloutFa: 'مجموع تنش‌های نرمال روی دو صفحه عمود بر هم (θ و θ+90°) همیشه ثابت و برابر σ₀ است.',
        calloutEn: 'Sum of normal stresses on orthogonal planes remains invariant: σ_θ + σ_{θ+90°} = σ₀.',
        eq: 'σ_θ = σ₀cos²(θ)  ,  |τ_θ| = (σ₀/2)sin(2θ)',
      },
      {
        id: 'inc-5',
        animScene: 'mohr_build',
        titleFa: 'گام ۵: زاویه بیشینه برش (θ = 45°) و خطوط لغزش لودرز',
        titleEn: 'Step 5: Maximum Shear Plane at θ = 45° & Slip Bands',
        narrationFa: 'در زاویه ۴۵ درجه، تابع sin(2θ) به مقدار ۱ می‌رسد؛ یعنی تنش برشی به بیشینه خود (σ₀/2) رسیده و هم‌زمان تنش نرمال نیز نصف σ₀ است. فلزات شکل‌پذیر در این زاویه دچار نوارهای لغزش می‌شوند.',
        narrationEn: 'At θ = 45°, sin(2θ) peaks at 1 so shear stress reaches τ_max = σ₀/2 while σ_45° = σ₀/2 — explaining why ductile tensile bars yield along 45° planes.',
        calloutFa: 'در کشش خالص محوری، حداکثر تنش برشی نصف تنش کششی محوری است.',
        calloutEn: 'Under pure uniaxial tension, max internal shear equals exactly half the axial stress.',
        eq: 'τ_max = σ₀ / 2   at   θ = 45°',
      },
      {
        id: 'inc-6',
        animScene: 'live_lab',
        titleFa: 'گام ۶: جاروب زنده زاویه θ از ۰° تا ۹۰° و نمودار توزیع',
        titleEn: 'Step 6: Live Angle Sweep & Stress Curve Explorer',
        narrationFa: 'زاویه θ را بین ۰ تا ۷۵ درجه تغییر دهید و تقاطع منحنی‌های σ_θ و τ_θ را دقیقاً در θ = 45° مشاهده کنید.',
        narrationEn: 'Sweep θ interactively to watch σ_θ fall monotonically while τ_θ peaks cleanly at θ = 45°.',
        calloutFa: 'نقطه اوج منحنی قرمز همیشه در زاویه ۴۵ درجه قرار دارد.',
        calloutEn: 'Notice the shear curve crest always aligns with θ = 45°.',
        eq: fLast?.formulaStr,
      },
    ];
  }

  // =========================================================================
  // CHAPTER 2 & 3: STRAIN, SHEAR STRAIN, TENSION TEST & HOOKE/POISSON (6 Slides)
  // =========================================================================
  if (
    d === 'strain_bars' ||
    d === 'strain_linkage' ||
    d === 'shear_strain_plate' ||
    d === 'tension_test' ||
    d === 'hooke_poisson'
  ) {
    const isTension = d === 'tension_test' || d === 'hooke_poisson';
    const isShear = d === 'shear_strain_plate';
    return [
      {
        id: 'str-1',
        animScene: 'overview',
        titleFa: isTension ? 'گام ۱: پیکربندی نمونه استاندارد ASTM در دستگاه کشش' : 'گام ۱: هندسه اولیه بدون بارگذاری (شکل مرجع)',
        titleEn: isTension ? 'Step 1: Standard Tensile Specimen Geometry' : 'Step 1: Undeformed Reference Geometry',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: isTension ? 'طول سنجه L₀ و قطر اولیه d₀ پیش از اعمال بار ثبت می‌شوند.' : 'کرنش تغییر شکل نسبی بدون بُعد است (mm/mm یا με).',
        calloutEn: isTension ? 'Gage length L₀ and initial area A₀ define engineering stress & strain.' : 'Strain is a dimensionless kinematic measure of deformation intensity.',
        eq: th0?.eq,
      },
      {
        id: 'str-2',
        animScene: 'fbd_forces',
        titleFa: isTension ? 'گام ۲: اعمال نیروی کششی یک‌محوره و اندازه‌گیری ازدیاد طول ΔL' : 'گام ۲: مقایسه جابجایی هندسی گره‌ها با وضعیت اولیه',
        titleEn: isTension ? 'Step 2: Axial Pull & Extensometer Displacement ΔL' : 'Step 2: Kinematic Displacement vs Reference Grid',
        narrationFa: isTension
          ? 'فک متحرک دستگاه نیروی P را وارد کرده و کرنش‌سنج هم‌زمان تغییر طول ΔL و کاهش قطر Δd را اندازه می‌گیرد.'
          : 'با جابجایی کوچک گره‌ها یا لغزش جانبی صفحه، مثلث‌های جابجایی تشکیل شده و رابطه بین تغییرمکان Δ و کرنش ε یا γ استخراج می‌شود.',
        narrationEn: isTension
          ? 'Machine crosshead applies tensile load P while the extensometer records longitudinal elongation ΔL and lateral contraction Δd.'
          : 'Small nodal deflections create kinematic displacement triangles linking measurable motion δ to normal strain ε or shear angle γ.',
        calloutFa: '۱ میکروکرنش (1 με) برابر یک میلیونیم تغییر طول نسبی (10⁻⁶) است.',
        calloutEn: '1 microstrain (με) equals 10⁻⁶ mm/mm.',
        eq: isShear ? 'γ = δ_s / L ≈ π/2 − θ′' : 'ε = ΔL / L₀',
      },
      {
        id: 'str-3',
        animScene: isTension ? 'curve_trace' : 'wedge_fbd',
        titleFa: isTension ? 'گام ۳: ردیابی منحنی σ–ε از خط هوک تا گلویی‌شدن و شکست' : 'گام ۳: انیمیشن تغییر شکل و مقایسه شبح اولیه',
        titleEn: isTension ? 'Step 3: Tracing the σ–ε Curve From Elastic Slope to Fracture' : 'Step 3: Animated Deformation & Ghost Overlay',
        narrationFa: isTension
          ? 'منحنی ابتدا خطی است (مدول E)، سپس به حد تناسب و تسلیم (یا آفست ۰.۲٪) می‌رسد، در سخت‌شدگی کرنشی به اوج UTS صعود می‌کند و پس از گلویی‌شدن می‌شکند.'
          : 'شکل خط‌چین وضعیت بدون بار و شکل رنگی وضعیت تغییرشکل‌یافته را نشان می‌دهد تا تغییر زاویه یا طول به‌وضوح دیده شود.',
        narrationEn: isTension
          ? 'Curve rises linearly along slope E, passes yield (Lüders plateau or 0.2% offset), strain-hardens to UTS, then necks to fracture.'
          : 'Dashed ghost marks initial position while solid member animates axial elongation or angular shear distortion γ.',
        calloutFa: isTension ? 'پس از UTS سطح مقطع واقعی سریع کوچک می‌شود (گلویی‌شدن).' : 'در مواد همسانگرد، انبساط طولی با انقباض عرضی همراه است.',
        calloutEn: isTension ? 'Beyond UTS, localized necking reduces actual cross-sectional area.' : 'Axial elongation is paired with lateral Poisson contraction ε_lat = -ν·ε_long.',
        eq: th1?.eq || 'σ = E · ε',
      },
      {
        id: 'str-4',
        animScene: 'stress_profile',
        titleFa: 'گام ۴: اثر پواسون، مدول برشی G و تغییر حجم الاستیک',
        titleEn: 'Step 4: Poisson’s Ratio ν, Shear Modulus G & Constitutive Links',
        narrationFa:
          th1?.bodyFa ||
          'در ناحیه الاستیک خطی، کشش در یک راستا باعث انقباض در دو راستای عمود با ضریب پواسون ν می‌شود و ثابت‌های کشسان با رابطه G = E/[2(1+ν)] به هم متصل‌اند.',
        narrationEn:
          th1?.bodyEn ||
          'Within linear elasticity, axial strain causes transverse contraction ε_lat = -ν·ε_long, and E, G, ν satisfy G = E/[2(1+ν)].',
        calloutFa: 'مقادیر مجاز ضریب پواسون برای فلزات معمولاً بین ۰.۲۵ تا ۰.۳۵ است.',
        calloutEn: 'For common structural metals, Poisson’s ratio ν lies between 0.25 and 0.35.',
        eq: 'ε_lat = -ν·ε_long  ,  G = E / [2(1 + ν)]',
      },
      {
        id: 'str-5',
        animScene: isTension ? 'elastic_unload' : 'curve_trace',
        titleFa: isTension ? 'گام ۵: بازگشت الاستیک، کرنش ماندگار، تاب‌آوری و چقرمگی' : 'گام ۵: رفتار ماده روی نمودار و کنترل کرنش مجاز',
        titleEn: isTension ? 'Step 5: Unloading Recovery, Permanent Set, Resilience & Toughness' : 'Step 5: Stress-Strain Interpretation & Strain Limits',
        narrationFa: isTension
          ? 'اگر بار را از ناحیه پلاستیک برداریم، مسیر برگشت موازی شیب اولیه E است؛ کرنش الاستیک برمی‌گردد اما کرنش پلاستیک ε_p ماندگار می‌ماند. سطح زیر ناحیه خطی u_r و سطح کل u_T است.'
          : 'با تبدیل کرنش‌های اندازه‌گیری‌شده (مثلاً تغییر قطر یا جابجایی) به تنش از طریق قانون هوک، ایمنی سازه ارزیابی می‌شود.',
        narrationEn: isTension
          ? 'Unloading beyond yield follows slope E back to zero stress, recovering ε_e while leaving permanent set ε_p. Area under curve measures resilience u_r and toughness u_T.'
          : 'Combine measured strains with Hooke’s law and Poisson’s ratio to evaluate working stresses and volume change.',
        calloutFa: isTension ? 'تنش حقیقی (P/A_inst) حتی پس از UTS تا لحظه شکست صعودی می‌ماند.' : 'فرض تغییر شکل کوچک برای بیشتر سازه‌های مهندسی معتبر است.',
        calloutEn: isTension ? 'True stress P/A_actual continues rising throughout necking!' : 'Small-strain linearity remains accurate prior to yielding.',
        eq: isTension ? 'u_r = σ_PL² / (2E)  ,  ε_p = ε_tot - σ/E' : f0?.formulaStr,
      },
      {
        id: 'str-6',
        animScene: 'live_lab',
        titleFa: 'گام ۶: آزمایشگاه تعاملی پارامترها و شبیه‌ساز کامل تنش–کرنش',
        titleEn: 'Step 6: Live Interactive Strain & Stress-Strain Lab',
        narrationFa: 'پارامترها را تغییر دهید و نمودار زنده و آزمایشگاه کامل تنش–کرنش ASTM را برای ۵ ماده مقایسه کنید.',
        narrationEn: 'Adjust parameters live and compare ductile vs brittle response curves in the synchronized lab.',
        calloutFa: 'فولاد سخت و چدن رفتار کاملاً متفاوتی در کرنش شکست دارند.',
        calloutEn: 'Compare ASTM A36 steel ductility (~24%) against brittle gray cast iron (~0.55%).',
        eq: fLast?.formulaStr,
      },
    ];
  }

  // =========================================================================
  // CHAPTER 5: AXIAL DEFORMATION, INDETERMINATE & THERMAL (6 Slides)
  // =========================================================================
  if (
    d === 'compound_axial' ||
    d === 'three_bar_truss' ||
    d === 'coaxial_axial' ||
    d === 'rigid_bar_rods' ||
    d === 'thermal_axial'
  ) {
    const isTherm = d === 'thermal_axial';
    const isCoax = d === 'coaxial_axial';
    const isRigid = d === 'rigid_bar_rods';
    return [
      {
        id: 'ax5-1',
        animScene: 'overview',
        titleFa: isTherm
          ? 'گام ۱: عضو مقید تحت تغییر دمای ΔT و بارگذاری محوری'
          : isCoax
          ? 'گام ۱: مجموعه هم‌محور (مغزی و پوسته) تحت بار مشترک'
          : isRigid
          ? 'گام ۱: تیر صلب آویزان از میله‌های الاستیک نامعین'
          : 'گام ۱: میله مرکب چندقطعه تحت بارهای محوری متمرکز',
        titleEn: isTherm
          ? 'Step 1: Constrained Axial Member Under Temperature Change ΔT'
          : isCoax
          ? 'Step 1: Coaxial Core & Sleeve Parallel Assembly'
          : isRigid
          ? 'Step 1: Rigid Bar Supported by Elastic Axial Rods'
          : 'Step 1: Multi-Segment Axial Bar & Concentrated Loads',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: 'برای حل مسائل نامعین محوری به ۳ اصل نیاز داریم: تعادل + سازگاری هندسی + رابطه نیرو-تغییرشکل.',
        calloutEn: 'Every indeterminate axial problem rests on 3 pillars: Equilibrium + Compatibility + Force-Deformation.',
        eq: th0?.eq || 'δ = N·L / (A·E)',
      },
      {
        id: 'ax5-2',
        animScene: 'fbd_forces',
        titleFa: 'گام ۲: برش قطعات و رسم نمودار نیروی محوری داخلی N(x)',
        titleEn: 'Step 2: Section Cuts & Internal Axial Force Diagram N(x)',
        narrationFa:
          'در هر بخش بین دو بار یا تغییر مقطع، برش فرضی زده و نیروی داخلی N_i را با تعادل استاتیکی تعیین می‌کنیم. اگر سازه دو سر گیردار باشد، یک عکس‌العمل به‌عنوان مجهول اضافی نگه داشته می‌شود.',
        narrationEn:
          'Cut each uniform segment between loads or area changes to express internal axial force N_i. For statically indeterminate constraints, retain redundant support reactions in the equilibrium equation.',
        calloutFa: 'کشش (+N) موجب افزایش طول و فشار (−N) موجب کوتاه‌شدگی عضو می‌شود.',
        calloutEn: 'Positive internal axial tension (+N) elongates; compression (−N) shortens.',
        eq: isCoax ? 'F_1 + F_2 = P' : 'ΣF_x = 0  ⇒  N_i',
      },
      {
        id: 'ax5-3',
        animScene: 'wedge_fbd',
        titleFa: isRigid
          ? 'گام ۳: رابطه تشابه مثلث‌ها (سازگاری چرخش تیر صلب)'
          : isTherm
          ? 'گام ۳: انبساط حرارتی آزاد در برابر ممانعت تکیه‌گاه'
          : 'گام ۳: شرط سازگاری تغییر شکل بین قطعات متصل',
        titleEn: isRigid
          ? 'Step 3: Rigid-Bar Rotation & Similar-Triangle Compatibility'
          : isTherm
          ? 'Step 3: Unrestrained Thermal Expansion vs Support Constraint'
          : 'Step 3: Geometric Compatibility Condition Across Segments',
        narrationFa: isRigid
          ? 'تیر صلب خم نمی‌شود و حول مفصل دوران خطی دارد؛ بنابراین نسبت تغییر طول میله‌ها دقیقاً متناسب با فاصله آن‌ها از مفصل است.'
          : isTherm
          ? 'اگر تکیه‌گاه راست وجود نداشت، میله به اندازه δ_T = α·ΔT·L منبسط می‌شد. دیوار صلب با اعمال نیروی فشاری مانع این افزایش طول می‌شود (δ_total = 0 یا برابر لقی اولیه).'
          : th1?.bodyFa || 'اعضای موازی یا دو سر بسته باید در گره مشترک جابجایی سازگار داشته باشند.',
        narrationEn: isRigid
          ? 'Because the rigid bar stays straight while rotating about its pin, rod elongations vary linearly with lever-arm distance.'
          : isTherm
          ? 'Free thermal strain α·ΔT·L tries to expand the bar; rigid end supports push back mechanically so net elongation matches the boundary gap.'
          : th1?.bodyEn || 'Parallel or end-constrained components must satisfy identical end displacements.',
        calloutFa: isRigid ? 'δ_B / a = δ_C / b (سازگاری مثلثی)' : isTherm ? 'بدون قید خارجی، تغییر دما به تنهایی تنش ایجاد نمی‌کند!' : 'در سیستم‌های سری تغییرطول‌ها جمع می‌شوند و در موازی‌ها برابرند.',
        calloutEn: isRigid ? 'Similar triangles relate δ_B and δ_C purely by geometry.' : isTherm ? 'Unconstrained uniform heating causes ZERO thermal stress!' : 'Series deformations add; parallel deformations match.',
        eq: isRigid ? 'δ_B / a = δ_C / b' : isTherm ? 'δ_total = δ_T + δ_P = α·ΔT·L + P·L/(A·E)' : 'δ_1 = δ_2',
      },
      {
        id: 'ax5-4',
        animScene: 'stress_profile',
        titleFa: 'گام ۴: جایگذاری قانون هوک δ = NL/(AE) و حل مجهولات',
        titleEn: 'Step 4: Hooke’s Law Substitution & Solving Unknowns',
        narrationFa:
          'رابطه نیرو–تغییرشکل هر قطعه را داخل معادله سازگاری قرار می‌دهیم تا نیروهای داخلی واقعی، تنش هر بخش (σ_i = N_i/A_i) و جابجایی گره‌ها به‌دست آیند.',
        narrationEn:
          'Substitute δ_i = N_i·L_i / (A_i·E_i) into the compatibility equation, solve simultaneously with equilibrium, and compute stress σ_i = N_i / A_i in every segment.',
        calloutFa: 'اعضای با سفتی محوری بالاتر (AE/L بزرگ‌تر) سهم بیشتری از بار موازی می‌برند.',
        calloutEn: 'Stiffer members (higher axial stiffness AE/L) attract proportionally larger force share.',
        eq: f0?.formulaStr || 'δ = Σ (N_i · L_i) / (A_i · E_i)',
      },
      {
        id: 'ax5-5',
        animScene: 'cut_gross',
        titleFa: 'گام ۵: کنترل تنش مجاز قطعات و بررسی حساسیت حرارتی/هندسی',
        titleEn: 'Step 5: Segment Stress Check & Design Verification',
        narrationFa: cp0?.explainFa || 'تنش در هر قطعه نباید از حد تسلیم یا تنش مجاز ماده تجاوز کند؛ به‌خصوص در قطعات باریک‌تر یا دمای شدید.',
        narrationEn: cp0?.explainEn || 'Check every individual segment stress σ_i against allowable yield limits — smallest cross-section often governs.',
        calloutFa: isTherm ? 'تنش حرارتی در میله دو سر گیردار به سطح مقطع و طول بستگی ندارد: σ = -EαΔT!' : 'تجمع تغییرطول بخش‌ها علامت مثبت/منفی جابجایی انتهایی را مشخص می‌کند.',
        calloutEn: isTherm ? 'In a uniformly heated rigid-walled bar, σ_T = -E·α·ΔT is independent of A and L!' : 'Algebraic summation gives true direction of end movement.',
        eq: fLast?.formulaStr,
      },
      {
        id: 'ax5-6',
        animScene: 'live_lab',
        titleFa: 'گام ۶: آزمایشگاه تعاملی تغییر شکل محوری و حرارتی',
        titleEn: 'Step 6: Live Axial & Thermal Deformation Lab',
        narrationFa: 'بار، دما و سطح مقطع قطعات را تغییر دهید و تغییرشکل و تنش هر عضو را هم‌زمان مشاهده کنید.',
        narrationEn: 'Adjust loads, temperature ΔT, and cross-sectional areas live to inspect segment elongations and stresses.',
        calloutFa: 'افزایش مدول E میزان تغییر طول را به‌صورت معکوس کاهش می‌دهد.',
        calloutEn: 'Higher Young’s modulus E stiffens the assembly and cuts displacement.',
        eq: fLast?.formulaStr,
      },
    ];
  }

  // =========================================================================
  // CHAPTER 6: TORSION, PIPES, GEAR TRAINS & COAXIAL SHAFTS (6 Slides)
  // =========================================================================
  if (d === 'torsion_shaft' || d === 'gear_train' || d === 'coaxial_torsion') {
    const isGear = d === 'gear_train';
    const isCoax = d === 'coaxial_torsion';
    const isPipe = spec.key.includes('m06_04') || spec.key.includes('m06_05');
    return [
      {
        id: 'tor-1',
        animScene: 'overview',
        titleFa: isGear
          ? 'گام ۱: قطار چرخ‌دنده‌ها و انتقال گشتاور بین محورهای موازی'
          : isCoax
          ? 'گام ۱: شفت هم‌محور مرکب (مغزی و پوسته) تحت گشتاور T'
          : isPipe
          ? 'گام ۱: شفت لوله‌ای توخالی با شعاع داخلی r_i و خارجی r_o'
          : 'گام ۱: شفت دایره‌ای تحت گشتاور پیچشی خارجی T',
        titleEn: isGear
          ? 'Step 1: Spur Gear Train Kinematics & Torque Ratio'
          : isCoax
          ? 'Step 1: Coaxial Core & Outer Sleeve Composite Shaft'
          : isPipe
          ? 'Step 1: Hollow Circular Pipe Shaft (r_i to r_o)'
          : 'Step 1: Circular Shaft Under Applied Torque T',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: 'در پیچش مقاطع دایره‌ای، مقاطع عرضی پس از پیچش همواره تخت و دایره‌ای باقی می‌مانند.',
        calloutEn: 'Under torsion of circular shafts, plane cross-sections remain plane and undistorted.',
        eq: th0?.eq || 'τ = T·ρ / J',
      },
      {
        id: 'tor-2',
        animScene: 'fbd_forces',
        titleFa: isGear ? 'گام ۲: تعادل نیروی مماسی دندانه F_t روی دایره گام' : 'گام ۲: نمودار گشتاور پیچشی داخلی T(x) در طول شفت',
        titleEn: isGear ? 'Step 2: Tangential Gear Tooth Contact Force F_t' : 'Step 2: Internal Torque Diagram T(x) via Equilibrium Cuts',
        narrationFa: isGear
          ? 'در نقطه درگیری دو چرخ‌دنده، نیروی مماسی F_t برابر و خلاف جهت است؛ بنابراین T₂ = T₁ · (r₂/r₁) و دوران محور خروجی در جهت عکس محرک است.'
          : 'با برش شفت در هر بازه بین قرقره‌ها یا چرخ‌دنده‌ها و اعمال قانون دست راست (ΣT = 0)، گشتاور داخلی T_i و جهت آن به‌دست می‌آید.',
        narrationEn: isGear
          ? 'Equal and opposite tangential tooth force F_t acts at the pitch point, giving T₂/T₁ = r₂/r₁ = N₂/N₁ and reversing shaft rotation.'
          : 'Slice each shaft segment between applied torques and sum axial moments (ΣT_x = 0) with the right-hand rule to plot internal T(x).',
        calloutFa: isGear ? 'دنده بزرگ‌تر گشتاور بیشتر اما سرعت دورانی کمتر (و زاویه پیچش کمتر) دارد.' : 'انتقال توان با سرعت ω به گشتاور تبدیل می‌شود: T = P / ω.',
        calloutEn: isGear ? 'Larger gear multiplies torque by N₂/N₁ while slowing angular speed.' : 'Convert transmitted shaft power via T = P / ω (with ω = 2πn/60).',
        eq: isGear ? 'F_t = T₁ / r₁ = T₂ / r₂' : 'T = P / ω = 60P / (2π·rpm)',
      },
      {
        id: 'tor-3',
        animScene: 'torsion_twist',
        titleFa: 'گام ۳: انیمیشن چرخش مقطع و تغییر زاویه پیچش φ(x)',
        titleEn: 'Step 3: Animated Angle of Twist φ(x) & Shear Strain γ(ρ)',
        narrationFa:
          'خط طولی مستقیم روی سطح شفت هنگام اعمال گشتاور به‌شکل مارپیچ درمی‌آید. کرنش برشی γ متناسب با فاصله شعاعی ρ از مرکز رشد می‌کند (γ = ρ·dφ/dx).',
        narrationEn:
          'A straight longitudinal generator twists into a helix. Shear strain γ varies linearly from zero at the shaft centerline to maximum γ_max at the outer surface.',
        calloutFa: isCoax ? 'در اتصال هم‌محور، زاویه پیچش هر دو لایه برابر است (φ₁ = φ₂).' : 'در شفت‌های متوالی (سری)، زاویه پیچش کل برابر مجموع جبری φ_i قطعات است.',
        calloutEn: isCoax ? 'Coaxial sleeves share identical twist angle φ₁ = φ₂.' : 'For stepped series shafts, total end twist sums all segment twists Σ(T_i·L_i)/(G_i·J_i).',
        eq: 'φ = Σ (T_i · L_i) / (G_i · J_i)',
      },
      {
        id: 'tor-4',
        animScene: 'stress_profile',
        titleFa: 'گام ۴: توزیع خطی تنش برشی τ(ρ) و ممان اینرسی قطبی J',
        titleEn: 'Step 4: Radial Shear Stress Profile τ(ρ) & Polar Inertia J',
        narrationFa:
          th1?.bodyFa ||
          'تنش برشی در مرکز مقطع صفر و روی جداره بیرونی بیشینه است. در لوله‌های توخالی بیشترین تنش به لایه بیرونی محدود می‌شود؛ به همین دلیل لوله نسبت به وزن بسیار بهینه است.',
        narrationEn:
          th1?.bodyEn ||
          'Shear stress varies linearly as τ(ρ) = T·ρ/J — zero at center and maximum at r_o. Hollow shafts eliminate under-stressed core material.',
        calloutFa: 'برای مقطع دایره‌ای توپر J = (π/32)d⁴ و برای لوله J = (π/32)(d_o⁴ − d_i⁴).',
        calloutEn: 'Polar inertia J = (π/2)(r_o⁴ − r_i⁴) scales with the 4th power of radius!',
        eq: 'J = (π/32)(d_o⁴ - d_i⁴)  ,  τ_max = T·c / J',
      },
      {
        id: 'tor-5',
        animScene: 'mohr_build',
        titleFa: 'گام ۵: وضعیت برش خالص و تنش کششی/فشاری ۴۵ درجه روی سطح شفت',
        titleEn: 'Step 5: Pure Shear State & 45° Principal Tensile Stress',
        narrationFa:
          cp0?.explainFa ||
          'یک المان سطحی روی شفت تحت برش خالص τ قرار دارد؛ معادل تنش‌های اصلی σ₁ = +τ و σ₂ = −τ در زاویه ۴۵ درجه. به همین دلیل شفت‌های ترد (مانند گچ یا چدن) تحت پیچش مارپیچی ۴۵ درجه می‌شکنند!',
        narrationEn:
          cp0?.explainEn ||
          'A surface element on a twisted shaft experiences pure shear τ, creating principal stresses ±τ at 45°. Brittle shafts fracture along a 45° helix!',
        calloutFa: 'ممان اینرسی قطبی با توان چهارم قطر متناسب است (۲× قطر ⇒ ۱۶× J).',
        calloutEn: 'Doubling shaft diameter multiplies polar inertia J by 16×!',
        eq: 'σ₁ = +τ_max  ,  σ₂ = -τ_max  at  45°',
      },
      {
        id: 'tor-6',
        animScene: 'live_lab',
        titleFa: 'گام ۶: آزمایشگاه تعاملی گشتاور، شعاع و پروفیل برش',
        titleEn: 'Step 6: Live Torsion & Radial Shear Profile Lab',
        narrationFa: 'گشتاور T، شعاع c یا نسبت چرخ‌دنده‌ها را تغییر دهید تا توزیع مثلثی/ذوزنقه‌ای تنش برشی و زاویه پیچش لحظه‌ای به‌روز شوند.',
        narrationEn: 'Adjust torque T, outer radius c, or gear ratio live to examine shear profiles and twist angles.',
        calloutFa: 'با افزایش قطر خارجی، هم τ_max و هم φ به‌شدت کاهش می‌یابند.',
        calloutEn: 'Larger shaft radius sharply lowers both peak shear stress and angle of twist.',
        eq: fLast?.formulaStr,
      },
    ];
  }

  // =========================================================================
  // CHAPTER 7: EQUILIBRIUM OF BEAMS (V & M DIAGRAMS) (6 Slides)
  // =========================================================================
  if (d === 'beam_diagrams') {
    return [
      {
        id: 'bm7-1',
        animScene: 'overview',
        titleFa: 'گام ۱: شناخت تکیه‌گاه‌ها (مفصل، غلتک، گیردار) و انواع بارگذاری تیر',
        titleEn: 'Step 1: Beam Supports & Applied Loading Types',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: 'مفصل دو عکس‌العمل (R_x, R_y)، غلتک یک عکس‌العمل عمودی و گیردار سه عکس‌العمل دارد.',
        calloutEn: 'Pins resist (R_x, R_y), rollers resist 1 normal force, and fixed walls resist (R_x, R_y, M).',
        eq: 'ΣM_A = 0  ,  ΣF_y = 0',
      },
      {
        id: 'bm7-2',
        animScene: 'fbd_forces',
        titleFa: 'گام ۲: ترسیم نمودار جسم آزاد تیر و محاسبه واکنش تکیه‌گاه‌ها',
        titleEn: 'Step 2: Beam FBD & Solving Support Reactions',
        narrationFa:
          'بار گسترده w را مؤقتاً با برآیند متمرکز w·L در مرکز ثقل آن جایگزین کرده و با لنگرگیری حول تکیه‌گاه A، عکس‌العمل‌های R_A و R_B را محاسبه می‌کنیم.',
        narrationEn:
          'Replace distributed load w by its resultant area w·L at its centroid to solve support reactions R_A and R_B from ΣM_A = 0 and ΣF_y = 0.',
        calloutFa: 'برای محاسبه عکس‌العمل از برآیند بار گسترده استفاده کنید، اما در نمودار V(x) شکل اصلی را نگه دارید!',
        calloutEn: 'Use equivalent concentrated resultants for reactions, then keep original distributed w(x) for V & M!',
        eq: 'R_A + R_B = P + w·L',
      },
      {
        id: 'bm7-3',
        animScene: 'beam_sweep',
        titleFa: 'گام ۳: حرکت صفحه برش x از چپ به راست و ترسیم V(x) و M(x)',
        titleEn: 'Step 3: Sweeping Cut Plane x → Tracing V(x) & M(x)',
        narrationFa:
          'در هر بازه بین بارها، تیر را در فاصله x قطع می‌زنیم. نیروی برشی V(x) در محل بار متمرکز پرش پله‌ای دارد و شیب نمودار لنگر M(x) دقیقاً برابر ارتفاع V(x) است.',
        narrationEn:
          'Sweep an imaginary cut from x = 0 to L. Shear V(x) jumps across concentrated loads, while slope dM/dx everywhere equals shear intensity V(x).',
        calloutFa: 'هرجا برش V(x) محور افقی را قطع کند (یا صفر شود)، لنگر M(x) اکسترمم محلی دارد!',
        calloutEn: 'Wherever shear V(x) crosses zero, bending moment M(x) reaches a local peak!',
        eq: 'dV/dx = -w(x)   ,   dM/dx = V(x)',
      },
      {
        id: 'bm7-4',
        animScene: 'stress_profile',
        titleFa: 'گام ۴: قواعد گرافیکی مساحت (ΔV و ΔM) برای رسم سریع نمودارها',
        titleEn: 'Step 4: Graphical Area Integration Rules (ΔV & ΔM)',
        narrationFa:
          th1?.bodyFa ||
          'تغییر برش ΔV برابر منفی مساحت زیر نمودار بار گسترده و تغییر لنگر ΔM برابر مساحت زیر نمودار برش V(x) است. بار متمرکز در V پرش و لنگر متمرکز در M پرش ایجاد می‌کند.',
        narrationEn:
          th1?.bodyEn ||
          'Change in shear ΔV equals −∫w dx and change in moment ΔM equals ∫V dx. External couples cause vertical jumps directly in M(x).',
        calloutFa: 'درجه نمودار لنگر همیشه یک درجه بالاتر از نمودار برش است (ثابت ← خطی ← سهموی).',
        calloutEn: 'Polynomial degree increases by +1 from load w → shear V → bending moment M.',
        eq: 'ΔM = ∫ V(x) dx  (Area under Shear Diagram)',
      },
      {
        id: 'bm7-5',
        animScene: 'elastic_super',
        titleFa: 'گام ۵: رابطه علامت لنگر خمشی با انحنای تیر (تقعر/تحدب)',
        titleEn: 'Step 5: Moment Sign vs Beam Curvature (Concave Up/Down)',
        narrationFa:
          'لنگر خمشی مثبت (+M) تیر را به شکل لبخند (تقعر رو به بالا) خم می‌کند و تارهای بالایی را تحت فشار قرار می‌دهد؛ لنگر منفی (−M) در سر طره‌ها تقعر رو به پایین می‌سازد.',
        narrationEn:
          'Positive bending moment (+M) bends the beam concave-upward (compressing top fibers), while negative moment (−M) over overhangs bends it concave-downward.',
        calloutFa: 'در نقطه عطف منحنی تغییر شکل، لنگر خمشی M(x) دقیقاً برابر صفر است.',
        calloutEn: 'Inflection points on the deflected beam correspond to M(x) = 0.',
        eq: 'M > 0 (Smiley / Concave Up) , M < 0 (Frown / Concave Down)',
      },
      {
        id: 'bm7-6',
        animScene: 'live_lab',
        titleFa: 'گام ۶: آزمایشگاه زنده جابجایی بار و طول دهانه',
        titleEn: 'Step 6: Live Load Position & V/M Envelope Lab',
        narrationFa: 'موقعیت بار متمرکز a یا طول دهانه L را حرکت دهید و ببینید چطور واکنش‌ها و ماکزیمم لنگر تغییر می‌کنند.',
        narrationEn: 'Slide load position a or span L interactively to watch V(x), M(x), and peak moment adjust live.',
        calloutFa: 'برای یک بار متمرکز، بیشترین لنگر وقتی رخ می‌دهد که بار در وسط دهانه باشد (M = PL/4).',
        calloutEn: 'Peak simple-span moment occurs when a single point load sits at midspan (PL/4).',
        eq: fLast?.formulaStr,
      },
    ];
  }

  // =========================================================================
  // CHAPTER 8 & 16: CENTROIDS, INERTIA, BENDING, COMPOSITE & ECCENTRIC (6 Slides)
  // =========================================================================
  if (
    d === 'centroid_t_u' ||
    d === 'beam_flexure' ||
    d === 'composite_beam' ||
    d === 'eccentric_c_clamp'
  ) {
    const isComp = d === 'composite_beam';
    const isEcc = d === 'eccentric_c_clamp';
    return [
      {
        id: 'bnd-1',
        animScene: 'overview',
        titleFa: isComp
          ? 'گام ۱: تیر مرکب دو ماده‌ای با مدول‌های یانگ متفاوت (E₁ و E₂)'
          : isEcc
          ? 'گام ۱: عضو قوسی/قاب C-شکل تحت بارگذاری خارج از محور (برون‌محور)'
          : 'گام ۱: هندسه مقطع عرضی و موقعیت محور خنثی',
        titleEn: isComp
          ? 'Step 1: Composite Two-Material Beam (E₁ ≠ E₂)'
          : isEcc
          ? 'Step 1: Eccentrically Loaded Frame / C-Clamp Section'
          : 'Step 1: Cross-Section Geometry & Neutral Axis',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: 'پیش‌نیاز هر تحلیل خمشی یافتن مرکز سطح (ȳ) و ممان اینرسی مرکزسطحی (I_x) است.',
        calloutEn: 'Every flexural analysis starts with locating the centroidal axis ȳ and inertia I_x.',
        eq: th0?.eq,
      },
      {
        id: 'bnd-2',
        animScene: 'fbd_forces',
        titleFa: isEcc ? 'گام ۲: انتقال بار برون‌محور به مرکز سطح مقطع (نیرو P + لنگر P·e)' : 'گام ۲: تعادل لنگر خمشی داخلی روی مقطع عرضی',
        titleEn: isEcc ? 'Step 2: Equivalent Force-Couple System at Centroid (P + P·e)' : 'Step 2: Internal Bending Moment Couple Resultant',
        narrationFa: isEcc
          ? 'بار P با بازوی برون‌محوری e نسبت به مرکز سطح مقطع را برش زده و با یک نیروی محوری P در مرکز سطح به‌علاوه لنگر خمشی M = P·e جایگزین می‌کنیم.'
          : 'نیروهای فشاری نیمه بالایی و نیروهای کششی نیمه پایینی تشکیل یک کوپل خالص می‌دهند؛ شرط ΣF_x = 0 ایجاب می‌کند محور خنثی دقیقاً از مرکز سطح بگذرد.',
        narrationEn: isEcc
          ? 'Cut the C-frame section and move eccentric load P to the cross-section centroid, introducing an equivalent bending moment M = P·e.'
          : 'Compressive forces above and tensile forces below form a pure internal couple; zero net axial force forces the neutral axis through the centroid.',
        calloutFa: isEcc ? 'برون‌محوری e هم تنش محوری یکنواخت و هم تنش خمشی خطی می‌سازد!' : 'در خمش خالص روی محور خنثی هم کرنش و هم تنش نرمال برابر صفر است.',
        calloutEn: isEcc ? 'Load eccentricity e simultaneously induces axial P/A AND bending M = P·e!' : 'At the Neutral Axis in pure bending, both strain ε_x and stress σ_x equal zero.',
        eq: isEcc ? 'M = P · e   (Eccentric Moment)' : '∫ y·dA = 0  ⇒  Neutral Axis at Centroid',
      },
      {
        id: 'bnd-3',
        animScene: 'centroid_build',
        titleFa: isComp
          ? 'گام ۳: تبدیل عرض ماده دوم با ضریب مدولی n = E₂ / E₁'
          : 'گام ۳: تفکیک اجزای مستطیلی و قضیه محورهای موازی (اشترنر)',
        titleEn: isComp
          ? 'Step 3: Modular Ratio Width Transformation n = E₂ / E₁'
          : 'Step 3: Composite Shape Decomposition & Parallel-Axis Theorem',
        narrationFa: isComp
          ? 'برای ساخت مقطع همگن معادل، عرض ماده دوم را در نسبت مدولی n = E₂/E₁ ضرب می‌کنیم تا کرنش‌های مشترک در مرز دو ماده حفظ شود.'
          : 'مقطع به زیرمستطیل‌ها تقسیم می‌شود؛ مرکز سطح ȳ = Σ(ỹ_i·A_i)/ΣA_i محاسبه شده و ممان اینرسی کل از مجموع (Ī_i + A_i·d_i²) به‌دست می‌آید.',
        narrationEn: isComp
          ? 'Scale the width of material 2 by modular ratio n = E₂/E₁ while keeping layer depths fixed so plane sections remain plane.'
          : 'Split the cross-section into basic rectangles, locate centroid ȳ = Σ(ỹ_i·A_i)/ΣA_i, then sum Σ(b_i·h_i³/12 + A_i·d_i²) via Parallel-Axis Theorem.',
        calloutFa: isComp ? 'تنش واقعی در ماده دوم پس از محاسبه باید در n ضرب شود: σ₂ = n·(-My/I_tr).' : 'فاصله d_i فاصله مرکز سطح هر جز تا مرکز سطح کل است (d_i = ỹ_i − ȳ).',
        calloutEn: isComp ? 'Remember to multiply formula stress by modular ratio n inside material 2!' : 'Transfer term A_i·d_i² dominates stiffness of flanged I and T beams.',
        eq: isComp ? 'n = E₂ / E₁  ⇒  b_tr = n · b₂' : 'I_x = Σ (b_i·h_i³/12 + A_i·d_i²)',
      },
      {
        id: 'bnd-4',
        animScene: 'stress_profile',
        titleFa: 'گام ۴: توزیع خطی تنش خمشی σ = -My/I (و برهم‌نهی P/A ± My/I)',
        titleEn: 'Step 4: Linear Flexure Distribution σ = -My/I & Extreme Fibers',
        narrationFa: isEcc
          ? 'با جمع جبری تنش یکنواخت P/A و تنش خطی ±My/I، محور خنثی واقعی از مرکز سطح جابجا شده و بیشترین تنش در لبه با هم‌علامت بودن دو اثر رخ می‌دهد.'
          : 'تنش خمشی به صورت خطی از صفر روی محور خنثی تا بیشینه در دورترین تارهای بالا (c_top) و پایین (c_bot) تغییر می‌کند.',
        narrationEn: isEcc
          ? 'Superposing uniform P/A and linear ±My/I shifts the zero-stress neutral line away from the centroid and amplifies peak stress on one edge.'
          : 'Flexural stress varies linearly from 0 at the neutral axis to peak magnitudes at outer distances c_top and c_bot.',
        calloutFa: 'برای لنگر مثبت (+M)، تار بالایی (+y) تحت فشار و تار پایینی (−y) تحت کشش است.',
        calloutEn: 'Positive moment +M compresses upper fibers (+y) and tensions lower fibers (−y).',
        eq: isEcc ? 'σ = P/A − M·y / I_x' : 'σ(y) = − M·y / I_x',
      },
      {
        id: 'bnd-5',
        animScene: 'cut_gross',
        titleFa: 'گام ۵: مقایسه کشش و فشار در مقاطع نامتقارن و بهینه‌سازی مدول مقطع S',
        titleEn: 'Step 5: Asymmetric Top/Bottom Fiber Check & Section Modulus S',
        narrationFa:
          cp0?.explainFa ||
          'در مقاطع نامتقارن مانند T، فاصله محور خنثی تا بالای بال و کف جان متفاوت است؛ بنابراین بیشینه تنش کششی و بیشینه تنش فشاری برابر نیستند و هر دو باید کنترل شوند.',
        narrationEn:
          cp0?.explainEn ||
          'In asymmetric T-beams, c_top ≠ c_bot so peak tensile and compressive stresses differ — check both outer fibers independently, especially for cast iron.',
        calloutFa: 'بیشترین کارایی خمشی با قرار دادن مصالح دورتر از محور خنثی به‌دست می‌آید.',
        calloutEn: 'Flanges placed far from the neutral axis maximize section modulus S = I / c.',
        eq: 'S_top = I / c_top  ,  S_bot = I / c_bot',
      },
      {
        id: 'bnd-6',
        animScene: 'live_lab',
        titleFa: 'گام ۶: آزمایشگاه تعاملی ابعاد مقطع و نمودار توزیع تنش',
        titleEn: 'Step 6: Live Section Dimensions & Bending Profile Lab',
        narrationFa: 'عرض بال، ارتفاع جان یا لنگر M را تغییر دهید و جابجایی محور خنثی، I_x و شکل پاپیونی تنش را زنده بررسی کنید.',
        narrationEn: 'Adjust flange, web, or moment M interactively to inspect real-time centroid shift, I_x, and stress bowtie.',
        calloutFa: 'افزایش ارتفاع h بسیار مؤثرتر از افزایش عرض b در کاهش تنش خمشی است.',
        calloutEn: 'Increasing beam depth h reduces bending stress quadratically (S ∝ bh²/6).',
        eq: fLast?.formulaStr,
      },
    ];
  }

  // =========================================================================
  // CHAPTER 9: TRANSVERSE SHEAR STRESS & FASTENER SHEAR FLOW (6 Slides)
  // =========================================================================
  if (d === 'transverse_shear' || d === 'fastener_shear_flow') {
    const isFast = d === 'fastener_shear_flow';
    return [
      {
        id: 'sh9-1',
        animScene: 'overview',
        titleFa: isFast ? 'گام ۱: تیر مرکب ساخته‌شده از الوارها و اتصال‌دهنده‌های میخ/پیچ' : 'گام ۱: برش عرضی V در تیر خمشی و پدیده لغزش افقی',
        titleEn: isFast ? 'Step 1: Built-Up Box/Channel Beam & Fastener Spacing' : 'Step 1: Transverse Beam Shear V & Horizontal Slip',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: 'برش عمودی V و برش افقی طولی بر روی یک المان کوچک همواره برابر و هم‌مقدارند.',
        calloutEn: 'Complementary vertical and horizontal shear stresses at any point are equal in magnitude.',
        eq: th0?.eq || 'τ = V·Q / (I·t)',
      },
      {
        id: 'sh9-2',
        animScene: 'fbd_forces',
        titleFa: 'گام ۲: تعادل افقی جزء بریده‌شده تیر (اختلاف لنگر ΔM و نیروی برشی ΔH)',
        titleEn: 'Step 2: Horizontal Equilibrium of Sliced Beam Element (ΔM → ΔH)',
        narrationFa:
          'وقتی بین دو مقطع به فاصله dx لنگر خمشی تغییر می‌کند (dM = V·dx)، عدم تعادل تنش‌های نرمال روی کلاهک بالایی فقط توسط نیروی برشی افقی dH = q·dx در درز برش متعادل می‌شود.',
        narrationEn:
          'Unequal bending stresses over length dx create a net horizontal force unbalanced on the isolated cap, balanced by longitudinal shear flow q = dH/dx = VQ/I.',
        calloutFa: 'شار برشی q = V·Q/I نیروی برشی منتقل‌شده در هر واحد طول تیر است (N/mm).',
        calloutEn: 'Shear flow q = V·Q/I measures horizontal shear force per unit beam length (N/mm).',
        eq: 'q = ΔH / Δx = V·Q / I',
      },
      {
        id: 'sh9-3',
        animScene: 'shear_slip',
        titleFa: isFast ? 'گام ۳: نقش میخ‌ها در جلوگیری از لغزش طولی الوارها' : 'گام ۳: اسکن تراز برش و محاسبه گشتاور اول سطح Q = A′·ȳ′',
        titleEn: isFast ? 'Step 3: Fasteners Resisting Horizontal Inter-Laminar Slip' : 'Step 3: Sweeping Cut Level & First Moment Q = A′·ȳ′',
        narrationFa: isFast
          ? 'بدون میخ‌ها، تخته بالایی و پایینی روی هم می‌لغزند. هر ردیف میخ با گام طولی s باید نیروی برشی q·s را در درز چسبیده یا میخی تحمل کند.'
          : 'برای یافتن تنش برشی در ارتفاع y₁، مساحت A′ خارج از آن تراز (بالای خط برش یا زیر آن) را جدا کرده و در فاصله مرکزش تا محور خنثی (ȳ′) ضرب می‌کنیم.',
        narrationEn: isFast
          ? 'Without nails or bolts, planks slide freely over one another. Fasteners spaced at pitch s carry total horizontal seam force q·s.'
          : 'Isolate outer sub-area A′ beyond the shear cut line and multiply by its centroidal distance ȳ′ from the Neutral Axis to get Q = A′·ȳ′.',
        calloutFa: 'مساحت A′ همواره از سمت لبه آزاد بیرونی تا خط برش انتخاب می‌شود، نه از محور خنثی!',
        calloutEn: 'Always take A′ between the cut line and an outer free boundary (never spanning the Neutral Axis).',
        eq: isFast ? 'F_seam = q · s_max  ⇒  s_max = (n · F_nail) / q' : 'Q(y) = A′ · ȳ′',
      },
      {
        id: 'sh9-4',
        animScene: 'stress_profile',
        titleFa: 'گام ۴: توزیع سهموی تنش برشی ژورافسکی τ = VQ/(It)',
        titleEn: 'Step 4: Jourawski Parabolic Shear Profile τ = VQ/(It)',
        narrationFa:
          'تنش برشی روی تارهای آزاد بالا و پایین صفر است و با پایین آمدن به سمت محور خنثی، Q بیشینه شده و τ به ماکزیمم خود می‌رسد. در تیرهای T و I، پرش ناگهانی ضخامت t در مرز بال و جان پله بزرگی در نمودار τ ایجاد می‌کند.',
        narrationEn:
          'Shear stress vanishes at top and bottom free edges (Q = 0) and peaks at the Neutral Axis (max Q). In flanged beams, sudden thickness reduction from b_f to t_w multiplies τ sharply in the web.',
        calloutFa: 'در مقطع مستطیلی توپر: τ_max = 1.5 · (V / A) دقیقاً در ارتفاع میانی!',
        calloutEn: 'For a solid rectangular beam, peak mid-depth shear is τ_max = 1.5 · V / (b·h).',
        eq: 'τ = (V · Q) / (I · t)',
      },
      {
        id: 'sh9-5',
        animScene: 'cut_net',
        titleFa: isFast ? 'گام ۵: تعیین حداکثر فاصله مجاز میخ‌ها s_max و مقایسه ردیف‌ها' : 'گام ۵: مقایسه نقاط بحرانی خمش در برابر برش در مقطع',
        titleEn: isFast ? 'Step 5: Allowable Fastener Pitch s_max = n·F / q' : 'Step 5: Contrasting Peak Bending Fiber vs Peak Shear Axis',
        narrationFa:
          cp0?.explainFa ||
          (isFast
            ? 'اگر دو ردیف میخ موازی داریم (n = 2)، ظرفیت برشی درز دو برابر شده و فاصله مجاز میخ‌ها s_max = 2·F_allow / q افزایش می‌یابد.'
            : 'در تیرهای کشیده معمولاً خمش در لبه‌ها حاکم است، اما در تیرهای کوتاه‌دهانه و بار سنگین یا جان نازک، برش روی محور خنثی بحرانی می‌شود.'),
        narrationEn:
          cp0?.explainEn ||
          (isFast
            ? 'With n parallel rows of connectors across the shear plane, allowable pitch becomes s_max = (n · F_allow) / q.'
            : 'Notice the inverse layout: peak normal bending occurs at outer fibers where shear is zero, whereas peak shear sits at the Neutral Axis where bending is zero.'),
        calloutFa: isFast ? 'فاصله واقعی انتخاب‌شده s باید کوچک‌تر یا مساوی s_max باشد.' : 'نزدیک تکیه‌گاه‌ها V بیشینه و نزدیک وسط دهانه M بیشینه است.',
        calloutEn: isFast ? 'Always round nail pitch DOWN (s ≤ s_max) for safety.' : 'Near supports shear dominates; near midspan bending dominates.',
        eq: isFast ? 's ≤ n · F_allow / q' : 'τ_max (at NA) vs σ_max (at outer y)',
      },
      {
        id: 'sh9-6',
        animScene: 'live_lab',
        titleFa: 'گام ۶: آزمایشگاه تعاملی شار برشی و پروفیل سهموی τ(y)',
        titleEn: 'Step 6: Live Shear Flow & Parabolic Profile Lab',
        narrationFa: 'نیروی برشی V، ابعاد یا ظرفیت میخ را تغییر دهید تا گشتاور اول سطح Q، شار برشی q و نمودار سهموی τ را ببینید.',
        narrationEn: 'Adjust shear force V, geometry, or connector capacity live to examine Q, q, and the parabolic shear curve.',
        calloutFa: 'جان نازک‌تر t_w مستقیماً تنش برشی τ را افزایش می‌دهد.',
        calloutEn: 'Thinner webs t_w concentrate shear flow into higher shear stress τ.',
        eq: fLast?.formulaStr,
      },
    ];
  }

  // =========================================================================
  // CHAPTER 10 & 11: BEAM DEFLECTIONS & STATICALLY INDETERMINATE BEAMS (6 Slides)
  // =========================================================================
  if (d === 'beam_deflection' || d === 'indeterminate_beam') {
    const isIndet = d === 'indeterminate_beam';
    return [
      {
        id: 'def-1',
        animScene: 'overview',
        titleFa: isIndet ? 'گام ۱: تیر نامعین استاتیکی و تشخیص درجه نامعینی' : 'گام ۱: خیز تیر الاستیک و مفهوم سختی خمشی EI',
        titleEn: isIndet ? 'Step 1: Statically Indeterminate Beam & Redundant Reactions' : 'Step 1: Elastic Beam Deflection & Flexural Rigidity EI',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: isIndet ? 'وقتی تعداد مجهولات تکیه‌گاهی بیش از ۳ معادله تعادل است، به سازگاری تغییر شکل نیاز داریم.' : 'سختی خمشی برابر حاصل‌ضرب مدول الاستیسیته E در ممان اینرسی مقطع I است.',
        calloutEn: isIndet ? 'Extra supports beyond 3 static equations require deflection compatibility equations.' : 'Flexural stiffness is governed by the product E·I (in N·m² or N·mm²).',
        eq: 'EI · (d²v / dx²) = M(x)',
      },
      {
        id: 'def-2',
        animScene: 'fbd_forces',
        titleFa: isIndet ? 'گام ۲: انتخاب مجهول اضافی (Redundant) و تجزیه برهم‌نهی' : 'گام ۲: معادله لنگر خمشی M(x) و شرایط مرزی تکیه‌گاه',
        titleEn: isIndet ? 'Step 2: Removing Redundant Support for Superposition' : 'Step 2: Moment Equation M(x) & Support Boundary Conditions',
        narrationFa: isIndet
          ? 'تکیه‌گاه اضافی (مثلاً R_B) را برمی‌داریم تا تیر معین پایه ایجاد شود؛ سپس خیز ناشی از بار خارجی و خیز رو به بالای R_B را جداگانه حساب می‌کنیم.'
          : 'با نوشتن معادله M(x) و مشخص کردن نقاطی که در آن خیز یا شیب صفر است (v = 0 در تکیه‌گاه و v′ = 0 در گیردار)، آماده انتگرال‌گیری می‌شویم.',
        narrationEn: isIndet
          ? 'Release the redundant reaction (e.g., R_B) to form a determinate primary beam, splitting downward load deflection from upward support restoration.'
          : 'Express internal moment M(x) and list all kinematic boundary conditions (v = 0 at pins/rollers; v = 0 & v′ = 0 at fixed walls).',
        calloutFa: 'دو شرط مرزی هر بازه، دو ثابت انتگرال‌گیری C₁ و C₂ را یکتا تعیین می‌کنند.',
        calloutEn: 'Two kinematic boundary/continuity conditions uniquely solve constants C₁ and C₂.',
        eq: isIndet ? 'v_B = (v_B)_load + (v_B)_RB = 0' : 'v(support) = 0  ,  θ(fixed) = 0',
      },
      {
        id: 'def-3',
        animScene: 'elastic_super',
        titleFa: 'گام ۳: انیمیشن خط الاستیک، چرخش خط مماس θ(x) و شرط سازگاری',
        titleEn: 'Step 3: Elastic Curve Animation, Tangent Slope θ & Compatibility',
        narrationFa:
          'منحنی تغییرشکل‌یافته v(x) را همراه با حرکت خط مماس θ(x) مشاهده کنید. حداکثر خیز جایی است که شیب خط مماس افقی (θ = dv/dx = 0) می‌شود.',
        narrationEn:
          'Follow the deflected elastic curve v(x) and moving tangent line θ(x) = dv/dx. Peak span deflection occurs right where slope crosses zero.',
        calloutFa: isIndet ? 'نیروی R_B آن‌قدر تیر را بالا می‌کشد تا خیز کل در نقطه تکیه‌گاه دقیقاً صفر شود!' : 'خط مماس در تکیه‌گاه گیردار افقی می‌ماند و در تکیه‌گاه ساده می‌چرخد.',
        calloutEn: isIndet ? 'Redundant force R_B lifts the beam tip back to zero net deflection!' : 'Tangent slope stays horizontal at fixed clamps and rotates freely at pins/rollers.',
        eq: 'θ(x) = dv/dx = (1/EI) ∫ M(x) dx',
      },
      {
        id: 'def-4',
        animScene: 'stress_profile',
        titleFa: 'گام ۴: انتگرال‌گیری متوالی (شیب θ و خیز v) یا جدول پیوست C',
        titleEn: 'Step 4: Double Integration & Appendix C Superposition Tables',
        narrationFa:
          th1?.bodyFa ||
          'با دو بار انتگرال‌گیری از M(x)/EI یا استفاده مستقیم از فرمول‌های استاندارد پیوست C (مانند wL⁴/8EI و PL³/48EI)، شیب و خیز دقیق در نقاط کلیدی محاسبه می‌شوند.',
        narrationEn:
          th1?.bodyEn ||
          'Integrating M(x)/EI twice—or superposing standard cases from Appendix C—gives exact closed-form slopes and millimeter deflections.',
        calloutFa: 'تغییر طول دهانه L به توان ۳ یا ۴ خیز را عوض می‌کند (2× L ⇒ 8× تا 16× خیز)!',
        calloutEn: 'Deflection scales with L³ (point loads) or L⁴ (UDL) — doubling span explodes deflection!',
        eq: f0?.formulaStr || 'v_max = 5wL⁴ / (384EI)',
      },
      {
        id: 'def-5',
        animScene: 'beam_sweep',
        titleFa: 'گام ۵: بازبینی نمودار برش/لنگر نهایی و کنترل بهره‌برداری (L/240 یا L/360)',
        titleEn: 'Step 5: Final V/M Diagrams & Serviceability Limit Check',
        narrationFa:
          cp0?.explainFa ||
          'در تیرهای نامعین پس از یافتن R_B، نمودارهای V و M واقعی رسم می‌شوند و می‌بینیم که تکیه‌گاه اضافه لنگر ماکزیمم را به شکل چشمگیری کاهش داده است. در نهایت خیز با حد مجاز آیین‌نامه (مثلاً L/360) مقایسه می‌شود.',
        narrationEn:
          cp0?.explainEn ||
          'Once R_B is solved in indeterminate beams, draw final V(x)/M(x) — adding an extra support drastically cuts peak bending moment and deflection.',
        calloutFa: 'بسیاری از تیرهای ساختمانی به جای استحکام (تنش)، بر اساس شرط سختی و خیز (L/360) طراحی می‌شوند.',
        calloutEn: 'Many long-span floor beams are governed by deflection serviceability rather than stress!',
        eq: '|v_max| ≤ L / 360',
      },
      {
        id: 'def-6',
        animScene: 'live_lab',
        titleFa: 'گام ۶: آزمایشگاه تعاملی خیز، شیب و سختی EI',
        titleEn: 'Step 6: Live Deflection & Stiffness EI Lab',
        narrationFa: 'بار، طول دهانه L و سختی EI را تغییر دهید تا خیز میلی‌متری و منحنی تغییر شکل را زنده ارزیابی کنید.',
        narrationEn: 'Adjust load, span L, and rigidity EI interactively to inspect millimeter deflections live.',
        calloutFa: 'مقایسه حالت طره‌ای و دوسر ساده نشان می‌دهد تغییر تکیه‌گاه تا ۱۶ برابر خیز را کم می‌کند.',
        calloutEn: 'Boundary restraints drastically alter stiffness: clamped UDL deflects 1/5th of simply supported!',
        eq: fLast?.formulaStr,
      },
    ];
  }

  // =========================================================================
  // CHAPTER 12, 13 & 16 (MOHR INERTIA): TRANSFORMATIONS & MOHR'S CIRCLE (6 Slides)
  // =========================================================================
  if (
    d === 'stress_element' ||
    d === 'mohr_circle' ||
    d === 'strain_rosette' ||
    d === 'inertia_mohr'
  ) {
    const isStrain = d === 'strain_rosette';
    const isInertia = d === 'inertia_mohr';
    const sym = isInertia ? 'I' : isStrain ? 'ε' : 'σ';
    const shearSym = isInertia ? 'I_xy' : isStrain ? 'γ_xy/2' : 'τ_xy';
    return [
      {
        id: 'mhr-1',
        animScene: 'overview',
        titleFa: isInertia
          ? 'گام ۱: ممان‌های اینرسی اولیه (I_x, I_y, I_xy) و دوران محورهای مختصات'
          : isStrain
          ? 'گام ۱: قرائت کرنش‌سنج سه‌گانه (Strain Rosette) روی سطح قطعه'
          : 'گام ۱: المان تنش صفحه‌ای اولیه (σ_x, σ_y, τ_xy) و قرارداد علامت',
        titleEn: isInertia
          ? 'Step 1: Area Inertia Tensor (I_x, I_y, I_xy) & Axis Rotation'
          : isStrain
          ? 'Step 1: Three-Arm Strain Gage Rosette Readings'
          : 'Step 1: Plane Stress Element & Sign Convention',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: isInertia
          ? 'هدف یافتن محورهای اصلی (I_max, I_min) است که در آن‌ها حاصل‌ضرب اینرسی I_uv صفر شود.'
          : isStrain
          ? 'سه کرنش‌سنج معمولی در زوایای ۰°، ۴۵°، ۹۰° (یا ۶۰°) کل تانسور کرنش صفحه‌ای را می‌دهند.'
          : 'کشش مثبت (+σ) و برش ساعتگرد/پادساعتگرد طبق قرارداد روی وجوه +x و +y ثبت می‌شوند.',
        calloutEn: isInertia
          ? 'Rotate axes by θ_p until product of inertia vanishes (I_uv = 0) to expose I_max and I_min.'
          : isStrain
          ? 'Three normal gage readings (ε_a, ε_b, ε_c) uniquely determine (ε_x, ε_y, γ_xy).'
          : 'Define positive normal tension (+σ) and consistent τ_xy arrow convention before rotating.',
        eq: th0?.eq,
      },
      {
        id: 'mhr-2',
        animScene: 'fbd_forces',
        titleFa: isStrain
          ? 'گام ۲: استخراج (ε_x, ε_y, γ_xy) از سه خوانش کرنش‌سنج'
          : 'گام ۲: تعادل گوه بریده‌شده المان در زاویه دلخواه θ',
        titleEn: isStrain
          ? 'Step 2: Solving (ε_x, ε_y, γ_xy) From Gage Angles'
          : 'Step 2: Wedge Equilibrium on Rotated Plane θ',
        narrationFa: isStrain
          ? 'با جایگذاری زاویه هر بازوی روزت در رابطه ε_θ = ε_x cos²θ + ε_y sin²θ + γ_xy sinθ cosθ، کرنش برشی γ_xy محاسبه می‌شود.'
          : 'با برش المان به زاویه θ و نوشتن تعادل نیروها در امتداد عمود (x′) و مماس (y′)، معادلات تبدیل مثلثاتی بر حسب 2θ نتیجه می‌شوند.',
        narrationEn: isStrain
          ? 'Substitute each gage angle θ_k into ε(θ) = ε_x·cos²θ + ε_y·sin²θ + γ_xy·sinθ·cosθ to solve shear strain γ_xy.'
          : 'Slice the element at angle θ and enforce force equilibrium normal and parallel to the cut face to derive 2θ transformation equations.',
        calloutFa: isInertia ? 'رابطه I_x′ + I_y′ = I_x + I_y برای هر زاویه‌ای ثابت می‌ماند.' : 'تغییر وضعیت تنها به معنای چرخش دستگاه مختصات در همان نقطه فیزیکی است!',
        calloutEn: isInertia ? 'Polar inertia J = I_x + I_y remains strictly invariant under axis rotation.' : 'Stress/strain transformation views the exact same physical state from a rotated frame.',
        eq: isStrain
          ? 'ε_θ = (ε_x+ε_y)/2 + [(ε_x-ε_y)/2]cos(2θ) + (γ_xy/2)sin(2θ)'
          : `${sym}_avg = (${sym}_x + ${sym}_y) / 2`,
      },
      {
        id: 'mhr-3',
        animScene: 'mohr_build',
        titleFa: 'گام ۳: ترسیم گام‌به‌گام دایره مور و تناظر θ روی قطعه با 2θ روی دایره',
        titleEn: 'Step 3: Constructing Mohr’s Circle (Physical θ ↔ Circle 2θ)',
        narrationFa:
          'نقاط X و Y روی صفحه رسم شده و قطر دایره به مرکز C = (' +
          sym +
          '_x + ' +
          sym +
          '_y)/2 شکل می‌گیرد. با چرخش قطر به اندازه 2θ روی دایره، المان فیزیکی به اندازه θ می‌چرخد.',
        narrationEn:
          'Plot state points X and Y to define circle center C and radius R. Rotating the circle diameter by 2θ rotates the physical element by θ in the same sense.',
        calloutFa: 'همیشه به خاطر بسپارید: زاویه در دایره مور دقیقاً دو برابر زاویه فیزیکی است (2θ)!',
        calloutEn: 'Golden rule: every rotation angle on Mohr’s circle is doubled (2θ)!',
        eq: `R = √[ ((${sym}_x − ${sym}_y)/2)² + (${shearSym})² ]`,
      },
      {
        id: 'mhr-4',
        animScene: 'stress_profile',
        titleFa: isInertia ? 'گام ۴: محورهای اصلی اینرسی (I₁, I₂) و صفر شدن I_uv' : 'گام ۴: وضعیت‌های اصلی (σ₁, σ₂) و بیشینه برش درون‌صفحه',
        titleEn: isInertia ? 'Step 4: Principal Moments of Inertia (I₁, I₂) where I_uv = 0' : 'Step 4: Principal Stresses & Max In-Plane Shear State',
        narrationFa:
          th1?.bodyFa ||
          'وقتی قطر دایره روی محور افقی قرار گیرد، تنش یا اینرسی برشی صفر شده و مقادیر اکسترمم (C ± R) ظاهر می‌شوند. با چرخش ۴۵ درجه از صفحات اصلی، بیشینه برش (R) رخ می‌دهد.',
        narrationEn:
          th1?.bodyEn ||
          'Rotating 2θ_p onto the horizontal axis zeroes shear and yields principal extremes C ± R. Rotating 45° further gives max in-plane shear radius R.',
        calloutFa: 'صفحات اصلی همیشه ۹۰ درجه و صفحات بیشینه برش ۴۵ درجه با صفحات اصلی فاصله دارند.',
        calloutEn: 'Maximum shear planes are always oriented ±45° away from the principal planes.',
        eq: `${sym}_1,2 = C ± R   ,   θ_s = θ_p ± 45°`,
      },
      {
        id: 'mhr-5',
        animScene: 'wedge_fbd',
        titleFa: isInertia ? 'گام ۵: کنترل جهت‌گیری محور ضعیف برای کمانش و خمش نامتقارن' : 'گام ۵: برش بیشینه مطلق سه‌بعدی (دایره‌های مور σ₁, σ₂, σ₃ = 0)',
        titleEn: isInertia ? 'Step 5: Weak Principal Axis Check for Bending & Buckling' : 'Step 5: 3D Absolute Max Shear (σ₃ = 0 Out-of-Plane)',
        narrationFa:
          cp0?.explainFa ||
          (isInertia
            ? 'حداقل ممان اینرسی I_min = C − R جهت بحرانی کمانش ستون و حداکثر ممان I_max جهت بیشترین مقاومت خمشی مقطع را مشخص می‌کند.'
            : 'در تنش صفحه‌ای تنش سوم σ₃ = 0 همیشه وجود دارد؛ اگر σ₁ و σ₂ هم‌علامت باشند، بیشینه برش مطلق در فضای سه‌بعدی برابر max(|σ₁|/2, |σ₂|/2) است نه R!'),
        narrationEn:
          cp0?.explainEn ||
          (isInertia
            ? 'Minimum principal inertia I_min governs slender column buckling while I_max gives peak flexural stiffness.'
            : 'Because out-of-plane σ₃ = 0 always exists in 2D plane stress, check all three 3D circles so τ_max,abs = max(|σ₁−σ₂|, |σ₁|, |σ₂|)/2!'),
        calloutFa: isInertia ? 'در مقاطع نامتقارن (مثل نبشی L)، خمش حول محورهای x,y به‌تنهایی دقیق نیست.' : 'وقتی σ₁ و σ₂ هم‌علامت باشند، τ_max,abs بزرگ‌تر از برش درون‌صفحه است.',
        calloutEn: isInertia ? 'Angle sections (L-shapes) have non-zero I_xy so principal axes tilt!' : 'When σ₁ & σ₂ share the same sign, out-of-plane 3D shear governs!',
        eq: isInertia ? 'tan(2θ_p) = -2·I_xy / (I_x - I_y)' : 'τ_max,abs = max(|σ₁−σ₂|, |σ₁|, |σ₂|) / 2',
      },
      {
        id: 'mhr-6',
        animScene: 'live_lab',
        titleFa: 'گام ۶: آزمایشگاه زنده دایره مور و چرخش المان',
        titleEn: 'Step 6: Live Interactive Mohr’s Circle Explorer',
        narrationFa: 'مؤلفه‌های تنش/کرنش/اینرسی و زاویه θ را تغییر دهید تا حرکت نقاط X و Y و مقادیر اصلی را زنده ببینید.',
        narrationEn: 'Adjust state components and angle θ live to trace Mohr’s circle and principal extremes dynamically.',
        calloutFa: 'بقایای تریس (σ_x + σ_y) با چرخش زاویه θ هیچ تغییری نمی‌کند.',
        calloutEn: 'Notice the circle center C remains fixed regardless of rotation angle θ.',
        eq: fLast?.formulaStr,
      },
    ];
  }

  // =========================================================================
  // CHAPTER 14: THIN-WALLED PRESSURE VESSELS (6 Slides)
  // =========================================================================
  if (d === 'pressure_vessel') {
    const isHelical = spec.key.includes('m14_03');
    return [
      {
        id: 'pv-1',
        animScene: 'overview',
        titleFa: isHelical
          ? 'گام ۱: مخزن استوانه‌ای با درز جوش مارپیچی با زاویه β'
          : 'گام ۱: مخزن استوانه‌ای جدارنازک و شرط هندسی r/t ≥ 10',
        titleEn: isHelical
          ? 'Step 1: Cylindrical Pressure Vessel With Helical Weld'
          : 'Step 1: Thin-Walled Cylinder & r/t ≥ 10 Criterion',
        narrationFa: spec.problemFa,
        narrationEn: spec.problemEn,
        calloutFa: 'در جدار نازک (r/t ≥ 10)، توزیع تنش غشایی در ضخامت دیواره یکنواخت فرض می‌شود.',
        calloutEn: 'When wall radius-to-thickness ratio r/t ≥ 10, membrane stress is uniform across thickness t.',
        eq: 'r / t ≥ 10  (Thin-Wall Validity)',
      },
      {
        id: 'pv-2',
        animScene: 'fbd_forces',
        titleFa: 'گام ۲: تعادل فشار داخلی سیال با تنش حلقوی دیواره (Hoop Equilibrium)',
        titleEn: 'Step 2: Free-Body Pressure Balance for Hoop Stress σ₁',
        narrationFa: 'با برش طولی استوانه، فشار داخلی p روی مساحت مستطیل تصویرشده (2r·L) توسط دو دیواره برش‌خورده (2t·L) تحمل می‌شود و σ₁ = p·r/t به‌دست می‌آید.',
        narrationEn: 'Slice the cylinder longitudinally: internal pressure force p·(2r·L) is balanced by two wall strips 2·σ₁·(t·L), yielding σ₁ = pr/t.',
        calloutFa: 'در مخزن استوانه‌ای، تنش محیطی (حلقوی) دقیقاً دو برابر تنش طولی است!',
        calloutEn: 'In a closed cylindrical tank, hoop stress is twice the longitudinal stress (σ₁ = 2·σ₂).',
        eq: 'σ₁ = p·r / t   (Hoop Stress)',
      },
      {
        id: 'pv-3',
        animScene: 'vessel_cut',
        titleFa: isHelical ? 'گام ۳: تبدیل تنش روی صفحه درز جوش مارپیچی (زاویه β)' : 'گام ۳: برش عرضی درپوش انتهایی و تنش طولی σ₂ = p·r/(2t)',
        titleEn: isHelical ? 'Step 3: Transforming Membrane Stresses Onto Helical Weld' : 'Step 3: Transverse End-Cap Cut & Axial Stress σ₂ = pr/(2t)',
        narrationFa: isHelical
          ? 'تنش‌های اصلی غشایی (σ₁, σ₂) با چرخش زاویه درز جوش β روی جهت عمود بر جوش (σ_n) و موازی درز جوش (τ_weld) تصویر می‌شوند.'
          : 'با برش عمود بر محور استوانه، فشار روی درپوش انتهایی (p·πr²) توسط حلقه محیطی دیواره (2πr·t) مهار می‌شود و σ₂ = p·r/(2t) نتیجه می‌گردد.',
        narrationEn: isHelical
          ? 'Resolve principal hoop and axial stresses onto the oblique weld seam angle β to determine normal tension σ_n and in-seam shear τ_weld.'
          : 'Cut perpendicular to the cylinder axis: end-cap pressure p·πr² pulls the circular wall area 2πr·t, producing axial stress σ₂ = pr/(2t).',
        calloutFa: isHelical ? 'درز جوش طولی مستقیماً تحت بیشترین تنش محیطی (σ₁) قرار دارد!' : 'به همین دلیل شکست مخازن استوانه‌ای معمولاً با شکاف طولی (عمود بر تنش حلقوی) آغاز می‌شود.',
        calloutEn: isHelical ? 'Longitudinal seam welds see full σ₁, whereas helical seams experience combined (σ_n, τ_w).' : 'Over-pressurized cylinders split longitudinally perpendicular to the larger hoop stress σ₁!',
        eq: 'σ₂ = p·r / (2t)   (Axial Stress)',
      },
      {
        id: 'pv-4',
        animScene: 'mohr_build',
        titleFa: 'گام ۴: دایره‌های مور سه‌بعدی در سطح بیرونی و درونی دیواره',
        titleEn: 'Step 4: 3D Mohr’s Circles at Outer (σ₃=0) & Inner (σ₃=-p) Walls',
        narrationFa:
          'اگرچه در صفحه دیواره بیشینه برش (σ₁−σ₂)/2 = pr/(4t) است، اما با لحاظ کردن تنش شعاعی سطح بیرونی (σ₃ = 0)، بزرگ‌ترین دایره مور سه‌بعدی قطر σ₁ دارد و τ_max,abs = σ₁/2 = pr/(2t) است.',
        narrationEn:
          'In-plane max shear in a cylinder is only pr/(4t), yet including out-of-plane stress σ₃ = 0 yields a larger 3D Mohr circle with absolute max shear τ_max,abs = pr/(2t)!',
        calloutFa: 'در مخزن کروی برش درون‌صفحه صفر است اما برش سه‌بعدی برابر pr/(4t) وجود دارد!',
        calloutEn: 'Even a spherical vessel (zero in-plane shear) still carries 3D shear τ_abs = pr/(4t)!',
        eq: 'τ_max,abs = σ₁ / 2 = p·r / (2t)',
      },
      {
        id: 'pv-5',
        animScene: 'stress_profile',
        titleFa: 'گام ۵: کرنش‌های دیواره (قانون هوک دو‌محوره) و کنترل فشار مجاز',
        titleEn: 'Step 5: Biaxial Wall Strains & Allowable Pressure Check',
        narrationFa:
          cp0?.explainFa ||
          'با استفاده از قانون هوک تعمیم‌یافته ε₁ = (σ₁ − ν·σ₂)/E، می‌توان فشار داخلی مخزن را مستقیماً از روی قرائت یک کرنش‌سنج سطحی محاسبه کرد.',
        narrationEn:
          cp0?.explainEn ||
          'Using biaxial Hooke’s law ε_hoop = (σ₁ − ν·σ₂)/E, engineers reverse-calculate internal vessel pressure from a single surface strain gage.',
        calloutFa: 'در ضخامت زیاد (r/t < 10)، باید به جای روابط غشایی از معادلات لامه (Lamé) استفاده شود.',
        calloutEn: 'Thick cylinders (r/t < 10) invalidate uniform-stress assumptions and require Lamé theory.',
        eq: 'ε_hoop = (σ₁ − ν·σ₂) / E  =  (p·r / Et)(1 − ν/2)',
      },
      {
        id: 'pv-6',
        animScene: 'live_lab',
        titleFa: 'گام ۶: آزمایشگاه تعاملی فشار داخلی، شعاع و دایره‌های مور ۳D',
        titleEn: 'Step 6: Live Pressure Vessel & 3D Mohr Lab',
        narrationFa: 'فشار داخلی p، شعاع r و ضخامت t را تغییر دهید تا تنش‌های حلقوی، طولی و بیشینه برش سه‌بعدی هم‌زمان محاسبه شوند.',
        narrationEn: 'Adjust pressure p, radius r, and wall thickness t interactively to inspect wall stresses and 3D Mohr circles.',
        calloutFa: 'هر بار نسبت r/t زیر ۱۰ برود، فرض جدارنازک دقت خود را از دست می‌دهد.',
        calloutEn: 'Keep r/t ≥ 10 to stay within valid thin-walled membrane theory.',
        eq: fLast?.formulaStr,
      },
    ];
  }

  // =========================================================================
  // CHAPTER 15: COMBINED LOADING (6 Slides — Component-by-Component Superposition)
  // =========================================================================
  return [
    {
      id: 'cmb-1',
      animScene: 'overview',
      titleFa: 'گام ۱: سازه سه‌بعدی تحت بارگذاری هم‌زمان (محوری، خمش، برش و پیچش)',
      titleEn: 'Step 1: 3D Member Under Combined Axial, Bending, Shear & Torsion',
      narrationFa: spec.problemFa,
      narrationEn: spec.problemEn,
      calloutFa: 'اصل برهم‌نهی (Superposition): در محدوده الاستیک خطی، تنش هر بار را جدا محاسبه و جمع برداری می‌کنیم.',
      calloutEn: 'Linear Superposition: compute internal stresses per load component individually, then sum at point K.',
      eq: 'σ_x = (N/A) ± (M·y/I)',
    },
    {
      id: 'cmb-2',
      animScene: 'fbd_forces',
      titleFa: 'گام ۲: برش در مقطع بحرانی و انتقال بارها به مرکز سطح (N, V, M, T)',
      titleEn: 'Step 2: Section Cut & Internal Resultants (N, V, M, T)',
      narrationFa:
        'سازه را در مقطع مورد نظر (مثلاً پای تکیه‌گاه دیوار) قطع می‌زنیم و با تعادل سه‌بعدی، چهار برآیند داخلی نیروی محوری N، برش عرضی V، لنگر خمشی M و گشتاور پیچشی T را تعیین می‌کنیم.',
      narrationEn:
        'Cut the member at the critical cross-section and sum 3D forces/moments to isolate internal axial N, shear V, bending M, and torque T.',
      calloutFa: 'همواره بازوی لنگر و گشتاور هر نیروی خارجی را نسبت به مرکز سطح مقطع بسنجید!',
      calloutEn: 'Measure every moment arm carefully from the cross-section centroid.',
      eq: 'ΣF = 0 , ΣM_centroid = 0  ⇒  (N, V, M, T)',
    },
    {
      id: 'cmb-3',
      animScene: 'vessel_cut',
      titleFa: 'گام ۳: ارزیابی سهم تک‌تک تنش‌ها در نقاط سطحی (K₁ و K₂)',
      titleEn: 'Step 3: Component Stress Evaluation at Surface Points K₁ & K₂',
      narrationFa:
        'در نقطه دورترین تار خمشی (K₁)، تنش خمش M·c/I و پیچش T·c/J بیشینه هستند ولی برش عرضی VQ/It صفر است. روی محور خنثی (K₂)، تنش خمشی صفر ولی برش عرضی VQ/It بیشینه است.',
      narrationEn:
        'At extreme bending fiber K₁, bending M·c/I and torsion T·c/J peak while transverse shear VQ/It is zero. At neutral-axis point K₂, bending vanishes while VQ/It peaks.',
      calloutFa: 'هیچ‌گاه بیشینه خمش و بیشینه برش عرضی VQ/It را در یک نقطه مستطیلی با هم جمع نزنید!',
      calloutEn: 'Bending peak (outer fibers) and transverse shear peak (neutral axis) rarely occur at the same point!',
      eq: 'σ_x(K₁) = N/A ± M·c/I  ,  τ(K₁) = T·c/J',
    },
    {
      id: 'cmb-4',
      animScene: 'stress_profile',
      titleFa: 'گام ۴: تشکیل المان تنش صفحه‌ای (σ_x, σ_y=0, τ_xy) در نقطه بحرانی',
      titleEn: 'Step 4: Plane-Stress Element Assembly at Critical Point K',
      narrationFa:
        th1?.bodyFa ||
        'با مشخص‌شدن علامت کشش/فشار تنش نرمال کل σ_x و جهت تنش برشی کل τ_xy، یک المان دوبعدی در سطح آزاد نقطه بحرانی ترسیم می‌کنیم.',
      narrationEn:
        th1?.bodyEn ||
        'Combine net normal stress σ_x and net surface shear τ_xy onto a 2D stress block aligned with the shaft/beam surface.',
      calloutFa: 'در سطوح آزاد بدون بارگذاری تماسی یا فشار مخزن، σ_y = 0 و σ_z = 0 است.',
      calloutEn: 'On an unloaded exterior surface, transverse stress σ_y = 0 simplifies principal analysis.',
      eq: 'σ_x = σ_axial + σ_bend  ,  τ_xy = τ_torsion + τ_V',
    },
    {
      id: 'cmb-5',
      animScene: 'mohr_build',
      titleFa: 'گام ۵: دایره مور نقطه بحرانی و محاسبه تنش‌های اصلی و معادل فون‌میسز',
      titleEn: 'Step 5: Critical Point Mohr’s Circle, Principal & von Mises Stress',
      narrationFa:
        cp0?.explainFa ||
        'المان تنش ترکیبی با دایره مور به تنش‌های اصلی σ₁, σ₂ و بیشینه برش τ_max تبدیل می‌شود و در طراحی فلزات شکل‌پذیر با معیار فون‌میسز σ_vM = √(σ_x² + 3τ_xy²) مقایسه می‌گردد.',
      narrationEn:
        cp0?.explainEn ||
        'Transform (σ_x, τ_xy) via Mohr’s circle to find principal extremes σ₁, σ₂ and τ_max, then check ductile yielding via von Mises σ_vM = √(σ_x² + 3τ²).',
      calloutFa: 'برای مواد ترد σ₁ و برای فولاد شکل‌پذیر τ_max یا فون‌میسز ملاک گسیختگی است.',
      calloutEn: 'Compare σ₁ against ultimate strength for brittle parts and σ_vM against σ_Y for ductile metals.',
      eq: 'σ₁,₂ = (σ_x/2) ± √[(σ_x/2)² + τ²]  ,  σ_vM = √(σ_x² + 3τ²)',
    },
    {
      id: 'cmb-6',
      animScene: 'live_lab',
      titleFa: 'گام ۶: آزمایشگاه تعاملی بارگذاری ترکیبی سه‌بعدی و دایره مور ۳D',
      titleEn: 'Step 6: Live Combined Loading & 3D Stress Lab',
      narrationFa: 'مقادیر N, M, T, V را هم‌زمان تغییر دهید و تأثیر هر مولفه را در نقطه بحرانی و دایره‌های مور مشاهده کنید.',
      narrationEn: 'Adjust axial, bending, and torsional loads simultaneously to watch critical principal stresses evolve live.',
      calloutFa: 'گشتاور پیچشی کوچک نیز با تغییر جهت تنش اصلی، تنش ماکزیمم σ₁ را بالا می‌برد.',
      calloutEn: 'Even moderate torsion rotates principal planes and amplifies peak tension σ₁.',
      eq: fLast?.formulaStr,
    },
  ];
}
