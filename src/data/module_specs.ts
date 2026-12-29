import { elementModel } from './chapters/lesson_types';
import { profileFor, sectionProfile } from './chapters/section_profile';

export type DiagramType =
  | 'pin_clevis'
  | 'axial_bar'
  | 'double_shear'
  | 'bolted_flange'
  | 'punch_shear'
  | 'inclined_plane'
  | 'strain_bars'
  | 'strain_linkage'
  | 'shear_strain_plate'
  | 'tension_test'
  | 'hooke_poisson'
  | 'beam_strut_fs'
  | 'compound_axial'
  | 'three_bar_truss'
  | 'coaxial_axial'
  | 'rigid_bar_rods'
  | 'thermal_axial'
  | 'torsion_shaft'
  | 'gear_train'
  | 'coaxial_torsion'
  | 'beam_diagrams'
  | 'centroid_t_u'
  | 'beam_flexure'
  | 'composite_beam'
  | 'eccentric_c_clamp'
  | 'transverse_shear'
  | 'fastener_shear_flow'
  | 'beam_deflection'
  | 'indeterminate_beam'
  | 'stress_element'
  | 'mohr_circle'
  | 'strain_rosette'
  | 'pressure_vessel'
  | 'combined_3d'
  | 'inertia_mohr';

export type GameType =
  | 'stress_sign'
  | 'mohr_circle'
  | 'centroid'
  | 'inertia'
  | 'qtile'
  | 'boundary'
  | 'vm_rules';

export interface TryOneParam {
  key: string;
  labelFa: string;
  labelEn: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultVal: number;
}

export interface TryOneField {
  id: string;
  labelFa: string;
  labelEn: string;
  unit: string;
  formulaStr: string;
  compute: (p: Record<string, number>) => number;
}

export interface CheckpointItem {
  qFa: string;
  qEn: string;
  options: { fa: string; en: string }[];
  answerIdx: number;
  explainFa: string;
  explainEn: string;
}

export interface TheoryStep {
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  bodyEn: string;
  eq?: string;
}

export interface NativeModuleSpec {
  key: string; // e.g. 'ch01/m01_01_s000.html'
  diagram: DiagramType;
  gameType?: GameType;
  problemFa: string;
  problemEn: string;
  theorySteps: TheoryStep[];
  params: TryOneParam[];
  fields: TryOneField[];
  checkpoints: CheckpointItem[];
}

// Reusable authentic mechanics solver blueprints customized per module
function makePinClevisSpec(key: string, doubleShear: boolean, focusLabelFa: string, focusLabelEn: string): NativeModuleSpec {
  const n = doubleShear ? 2 : 1;
  return {
    key,
    diagram: doubleShear ? 'double_shear' : 'pin_clevis',
    problemFa: `در یک اتصال پینی ${doubleShear ? 'دوبرشی (چنگکی)' : 'تک‌برشی'}، نیروی محوری P به میله فولادی به عرض b، ضخامت t و سوراخ پین به قطر d اعمال می‌شود. ${focusLabelFa}`,
    problemEn: `In a ${doubleShear ? 'double-shear clevis' : 'single-shear'} pin connection, axial load P acts on a plate of width b, thickness t, and pin diameter d. ${focusLabelEn}`,
    theorySteps: [
      {
        titleFa: 'مساحت ناخالص و خالص عضو',
        titleEn: 'Gross & Net Cross-Sectional Area',
        bodyFa: 'در دور از سوراخ، کل عرض b بار را تحمل می‌کند؛ اما در مقطع سوراخ‌دار باید قطر d از عرض کم شود.',
        bodyEn: 'Away from the pin, the full width b resists P; at the pin hole, subtract pin diameter d.',
        eq: 'A_gross = b · t  ,  A_net = (b - d) · t',
      },
      {
        titleFa: `برش ${doubleShear ? 'مضاعف (۲ صفحه برشی)' : 'یگانه (۱ صفحه برشی)'} در پین`,
        titleEn: `${doubleShear ? 'Double' : 'Single'} Shear Stress in the Pin`,
        bodyFa: `نیروی P در ${n} سطح مقطع دایره‌ای پین توزیع می‌شود.`,
        bodyEn: `Force P is resisted across ${n} circular cross-section(s) of the pin.`,
        eq: `A_pin = π · d² / 4  ,  τ_pin = P / (${n} · A_pin)`,
      },
      {
        titleFa: 'تنش اتکایی (تماسی) بین پین و ورق',
        titleEn: 'Bearing Stress Between Pin & Plate',
        bodyFa: 'تنش اتکایی روی مساحت تصویر‌شده مستطیلی به ابعاد قطر d ضربدر ضخامت ورق t محاسبه می‌شود.',
        bodyEn: 'Bearing stress acts over the projected rectangular area d × t.',
        eq: 'σ_b = P / (d · t)',
      },
    ],
    params: [
      { key: 'P', labelFa: 'نیروی محوری P', labelEn: 'Axial Load P', unit: 'kN', min: 15, max: 120, step: 5, defaultVal: 45 },
      { key: 'b', labelFa: 'عرض ورق b', labelEn: 'Plate Width b', unit: 'mm', min: 40, max: 100, step: 5, defaultVal: 60 },
      { key: 't', labelFa: 'ضخامت ورق t', labelEn: 'Thickness t', unit: 'mm', min: 6, max: 20, step: 2, defaultVal: 10 },
      { key: 'd', labelFa: 'قطر پین d', labelEn: 'Pin Diameter d', unit: 'mm', min: 10, max: 28, step: 2, defaultVal: 16 },
    ],
    fields: [
      {
        id: 'sigma_gross',
        labelFa: 'تنش نرمال ناخالص',
        labelEn: 'Gross Normal Stress σ_gross',
        unit: 'MPa',
        formulaStr: 'σ_gross = (P × 1000) / (b · t)',
        compute: (p) => (p.P * 1000) / (p.b * p.t),
      },
      {
        id: 'sigma_net',
        labelFa: 'تنش نرمال خالص',
        labelEn: 'Net Normal Stress σ_net',
        unit: 'MPa',
        formulaStr: 'σ_net = (P × 1000) / ((b - d) · t)',
        compute: (p) => (p.P * 1000) / ((p.b - p.d) * p.t),
      },
      {
        id: 'tau_pin',
        labelFa: 'تنش برشی پین',
        labelEn: 'Pin Shear Stress τ_pin',
        unit: 'MPa',
        formulaStr: `τ_pin = (P × 1000) / (${n} · (π · d² / 4))`,
        compute: (p) => (p.P * 1000) / (n * ((Math.PI * p.d * p.d) / 4)),
      },
      {
        id: 'sigma_b',
        labelFa: 'تنش اتکایی ورق',
        labelEn: 'Bearing Stress σ_b',
        unit: 'MPa',
        formulaStr: 'σ_b = (P × 1000) / (d · t)',
        compute: (p) => (p.P * 1000) / (p.d * p.t),
      },
    ],
    checkpoints: [
      {
        qFa: 'چرا تنش نرمال خالص (σ_net) همواره از تنش نرمال ناخالص (σ_gross) بزرگ‌تر است؟',
        qEn: 'Why is the net normal stress always larger than the gross normal stress?',
        options: [
          { fa: 'زیرا مساحت سوراخ پین از سطح مقطع کاسته شده و نیروی P در سطح کوچک‌تری توزیع می‌شود', en: 'Because the hole removes area so P acts over a smaller cross-section' },
          { fa: 'زیرا نیروی P در محل پین دو برابر می‌شود', en: 'Because axial force P doubles at the pin' },
          { fa: 'زیرا تنش اتکایی جهت نیرو را تغییر می‌دهد', en: 'Because bearing stress rotates the force vector' },
        ],
        answerIdx: 0,
        explainFa: 'با کاهش مساحت از b·t به (b−d)·t در حالی که نیروی P ثابت است، نسبت P/A افزایش می‌یابد.',
        explainEn: 'Since A_net = (b−d)t < b·t for the same force P, σ = P/A increases.',
      },
      {
        qFa: doubleShear ? 'در اتصال دوبرشی (چنگکی)، تنش برشی پین نسبت به تک‌برشی چگونه تغییر می‌کند؟' : 'مساحت تصویر‌شده برای محاسبه تنش اتکایی چیست؟',
        qEn: doubleShear ? 'In a double-shear clevis, how does pin shear stress compare to single shear?' : 'What is the projected bearing area of a circular pin in a plate of thickness t?',
        options: doubleShear
          ? [
              { fa: 'نصف می‌شود چون دو سطح برشی نیرو را تقسیم می‌کنند', en: 'It is halved because two shear planes resist P' },
              { fa: 'دو برابر می‌شود', en: 'It doubles' },
              { fa: 'تغییری نمی‌کند', en: 'It stays unchanged' },
            ]
          : [
              { fa: 'حاصل‌ضرب قطر پین در ضخامت ورق (d · t)', en: 'Pin diameter times plate thickness (d · t)' },
              { fa: 'مساحت دایره پین (πd²/4)', en: 'Circular cross-section (πd²/4)' },
              { fa: 'محیط پین در ضخامت (πdt)', en: 'Circumference times thickness (πdt)' },
            ],
        answerIdx: 0,
        explainFa: doubleShear
          ? 'در برش مضاعف، نیروی برشی در هر صفحه برابر V = P/2 است.'
          : 'تنش اتکایی میانگین روی سطح تصویر مستطیلی به ابعاد d × t تعریف می‌شود.',
        explainEn: doubleShear
          ? 'Two parallel shear planes share the load so V = P/2 on each plane.'
          : 'Average bearing stress uses the projected rectangle d × t.',
      },
    ],
  };
}

function makeInclinedPlaneSpec(key: string): NativeModuleSpec {
  return {
    key,
    diagram: 'inclined_plane',
    problemFa: 'یک عضو منشوری با مساحت مقطع A تحت بار محوری P قرار دارد. تنش نرمال σ_θ و تنش برشی τ_θ وارد بر صفحه‌ای با زاویه θ را تعیین کنید.',
    problemEn: 'A prismatic bar of area A carries axial load P. Determine the normal stress σ_θ and shear stress τ_θ acting on an inclined plane at angle θ.',
    theorySteps: [
      {
        titleFa: 'مساحت صفحه مایل و تجزیه نیرو',
        titleEn: 'Inclined Area & Force Components',
        bodyFa: 'مساحت سطح مقطع مایل برابر A_θ = A / cos(θ) و مؤلفه‌های نیروی داخلی روی این سطح برابر N = P·cos(θ) و V = -P·sin(θ) هستند.',
        bodyEn: 'The inclined plane area is A_θ = A/cos(θ), with internal components N = P·cos(θ) and V = -P·sin(θ).',
        eq: 'A_θ = A / cos(θ)  ,  N = P·cos(θ)  ,  V = -P·sin(θ)',
      },
      {
        titleFa: 'روابط تنش نرمال و برشی روی صفحه مایل',
        titleEn: 'Inclined Plane Stress Equations',
        bodyFa: 'با تقسیم نیروها بر مساحت مایل A_θ، روابط تنش به دست می‌آیند.',
        bodyEn: 'Dividing internal forces by A_θ yields the transformed normal and shear stresses.',
        eq: 'σ_θ = (P/A)·cos²(θ)  ,  |τ_θ| = (P/A)·sin(θ)·cos(θ)',
      },
    ],
    params: [
      { key: 'P', labelFa: 'بار محوری P', labelEn: 'Axial Load P', unit: 'kN', min: 20, max: 150, step: 5, defaultVal: 60 },
      { key: 'A', labelFa: 'مساحت مقطع A', labelEn: 'Area A', unit: 'mm²', min: 200, max: 1200, step: 50, defaultVal: 500 },
      { key: 'theta', labelFa: 'زاویه صفحه θ', labelEn: 'Inclination θ', unit: 'deg', min: 10, max: 75, step: 5, defaultVal: 30 },
    ],
    fields: [
      {
        id: 'sigma_0',
        labelFa: 'تنش محوری پایه σ₀',
        labelEn: 'Base Axial Stress σ₀',
        unit: 'MPa',
        formulaStr: 'σ₀ = (P × 1000) / A',
        compute: (p) => (p.P * 1000) / p.A,
      },
      {
        id: 'sigma_theta',
        labelFa: 'تنش نرمال صفحه مایل σ_θ',
        labelEn: 'Inclined Normal Stress σ_θ',
        unit: 'MPa',
        formulaStr: 'σ_θ = σ₀ · cos²(θ)',
        compute: (p) => ((p.P * 1000) / p.A) * Math.cos((p.theta * Math.PI) / 180) ** 2,
      },
      {
        id: 'tau_theta',
        labelFa: 'بزرگی تنش برشی |τ_θ|',
        labelEn: 'Shear Magnitude |τ_θ|',
        unit: 'MPa',
        formulaStr: '|τ_θ| = σ₀ · sin(θ) · cos(θ)',
        compute: (p) => {
          const r = (p.theta * Math.PI) / 180;
          return ((p.P * 1000) / p.A) * Math.sin(r) * Math.cos(r);
        },
      },
    ],
    checkpoints: [
      {
        qFa: 'در بارگذاری کششی خالص، بیشینه تنش برشی روی چه زاویه‌ای رخ می‌دهد؟',
        qEn: 'Under pure axial tension, at what plane angle θ does maximum shear stress occur?',
        options: [
          { fa: 'θ = 45° (نصف σ₀)', en: 'θ = 45° (equal to σ₀ / 2)' },
          { fa: 'θ = 0° (مقطع عمود بر محور)', en: 'θ = 0° (transverse cross-section)' },
          { fa: 'θ = 90° (صفحه موازی محور)', en: 'θ = 90° (longitudinal plane)' },
        ],
        answerIdx: 0,
        explainFa: 'چون sin(θ)cos(θ) = ½sin(2θ)، بیشینه مقدار در 2θ = 90° یعنی θ = 45° اتفاق می‌افتد.',
        explainEn: 'Since sin(θ)cos(θ) = ½sin(2θ), maximum shear stress occurs at θ = 45°.',
      },
    ],
  };
}

// Catalog generator covering ALL 164 exact modules cleanly
import mecmoviesRaw from './mecmovies.json';

interface RawMovie {
  file: string;
  title: string;
  thumb: string;
  category: string;
  comment: string;
}

interface RawChapter {
  id: string;
  num: number | null;
  title: string;
  movies: RawMovie[];
}

function buildSpecForModule(chId: string, m: RawMovie, idx: number): NativeModuleSpec {
  const key = chId === 'ch12' && idx === 13 ? 'ch12/m12_14_dup' : `${chId}/${m.file}`;
  const titleLower = m.title.toLowerCase();

  // Specific high-fidelity specs per chapter & module archetype
  if (chId === 'ch01') {
    if (m.file.includes('m01_01') || m.file.includes('m01_05') || m.file.includes('m01_07') || m.file.includes('m01_08')) {
      return makePinClevisSpec(key, m.file.includes('m01_08'), m.comment, m.comment);
    }
    if (m.file.includes('m01_11') || m.file.includes('m01_12') || m.file.includes('m01_13')) {
      return makeInclinedPlaneSpec(key);
    }
    const direct = elementModel(m.file) === 'direct_shear';
    const isPunch = m.file.includes('m01_10');
    const isFlange = m.file.includes('m01_06');
    const isKey = m.file.includes('m01_09');
    return {
      key,
      diagram: isPunch ? 'punch_shear' : isFlange ? 'bolted_flange' : 'axial_bar',
      problemFa: direct
        ? 'نیروی برشی P روی سطح مستطیلی به عرض b و عمق t منتقل می‌شود. تنش برشی میانگین را محاسبه کنید.'
        : isPunch
        ? 'برای ایجاد سوراخ به قطر d در ورق به ضخامت t، پانچ نیروی P وارد می‌کند. مساحت برش‌خورده جداره استوانه و تنش برشی پانچ را بیابید.'
        : isFlange
        ? 'در اتصال فلنج پیچی با n پیچ به قطر d، گشتاور یا نیروی برشی بین صفحات انتقال می‌یابد. تنش برشی میانگین در هر پیچ را محاسبه کنید.'
        : isKey
        ? 'یک خار مستطیلی به عرض b و طول L گشتاور T را از شفت به شعاع r به چرخ‌دنده منتقل می‌کند. نیروی برشی و تنش برشی خار را بیابید.'
        : 'با داشتن نیروی محوری یا برشی P و ابعاد سطح مقطع (عرض b و ضخامت t)، تنش میانگین ایجادشده در عضو را محاسبه کنید.',
      problemEn: direct ? 'Find the average shear stress when force P acts along a rectangular interface of width b and depth t.' : m.comment,
      theorySteps: [
        {
          titleFa: 'تشخیص سطح مقطع مؤثر',
          titleEn: 'Identify Effective Resisting Area',
          bodyFa: isPunch
            ? 'در برش پانچ، محیط سوراخ ضربدر ضخامت ورق سطح استوانه‌ای برش را می‌سازد.'
            : isKey
            ? 'نیروی برشی روی سطح b × L از خار اثر می‌کند.'
            : 'تنش میانگین از تقسیم نیروی داخلی بر مساحت مقطع عمود یا مماس به دست می‌آید.',
          bodyEn: isPunch
            ? 'In punch shear, the cylindrical shear surface equals circumference π·d times plate thickness t.'
            : isKey
            ? 'Direct shear force acts across the key cross-sectional area b × L.'
            : 'Average stress equals internal force divided by the resisting normal or shear area.',
          eq: isPunch ? 'A_v = π · d · t' : isFlange ? 'A_v = n · (π · d² / 4)' : 'A = b · t',
        },
        {
          titleFa: 'محاسبه تنش میانگین',
          titleEn: 'Compute Average Stress',
          bodyFa: 'با تبدیل نیرو به نیوتن و مساحت به میلی‌متر مربع، تنش مستقیماً بر حسب مگاپاسکال (MPa) حاصل می‌شود.',
          bodyEn: 'Converting force to Newtons (kN × 1000) and area to mm² yields stress directly in MPa.',
          eq: direct || isPunch || isFlange || isKey ? 'τ_avg = V / A_v' : 'σ_avg = P / A',
        },
      ],
      params: isPunch
        ? [
            { key: 'P', labelFa: 'نیروی پانچ P', labelEn: 'Punch Force P', unit: 'kN', min: 20, max: 180, step: 5, defaultVal: 75 },
            { key: 'd', labelFa: 'قطر پانچ d', labelEn: 'Punch Diameter d', unit: 'mm', min: 12, max: 40, step: 2, defaultVal: 20 },
            { key: 't', labelFa: 'ضخامت ورق t', labelEn: 'Plate Thickness t', unit: 'mm', min: 4, max: 16, step: 1, defaultVal: 8 },
          ]
        : [
            { key: 'P', labelFa: 'بار واردشده P', labelEn: 'Applied Load P', unit: 'kN', min: 15, max: 160, step: 5, defaultVal: 55 },
            { key: 'b', labelFa: 'عرض مقطع b', labelEn: 'Width b', unit: 'mm', min: 20, max: 100, step: 5, defaultVal: 50 },
            { key: 't', labelFa: 'ضخامت یا ارتفاع t', labelEn: 'Thickness t', unit: 'mm', min: 8, max: 40, step: 2, defaultVal: 12 },
          ],
      fields: isPunch
        ? [
            {
              id: 'area_v',
              labelFa: 'مساحت برشی جداره',
              labelEn: 'Punch Shear Area A_v',
              unit: 'mm²',
              formulaStr: 'A_v = π · d · t',
              compute: (p) => Math.PI * p.d * p.t,
            },
            {
              id: 'tau_punch',
              labelFa: 'تنش برشی پانچ',
              labelEn: 'Punch Shear Stress τ',
              unit: 'MPa',
              formulaStr: 'τ = (P × 1000) / (π · d · t)',
              compute: (p) => (p.P * 1000) / (Math.PI * p.d * p.t),
            },
          ]
        : [
            {
              id: 'area',
              labelFa: 'مساحت مقطع A',
              labelEn: 'Cross-Section Area A',
              unit: 'mm²',
              formulaStr: 'A = b · t',
              compute: (p) => p.b * p.t,
            },
            {
              id: 'stress',
              labelFa: direct ? 'تنش برشی میانگین' : 'تنش میانگین',
              labelEn: direct ? 'Average shear stress' : 'Average Stress',
              unit: 'MPa',
              formulaStr: direct ? 'τ = (P × 1000) / (b · t)' : 'σ = (P × 1000) / (b · t)',
              compute: (p) => (p.P * 1000) / (p.b * p.t),
            },
          ],
      checkpoints: [
        {
          qFa: 'یک مگاپاسکال (1 MPa) از نظر یکاها معادل کدام عبارت است؟',
          qEn: 'One Megapascal (1 MPa) is identically equal to which unit?',
          options: [
            { fa: '۱ نیوتن بر میلی‌متر مربع (1 N/mm²)', en: '1 N/mm²' },
            { fa: '۱ نیوتن بر متر مربع (1 N/m²)', en: '1 N/m²' },
            { fa: '۱ کیلونیوتن بر سانتی‌متر مربع', en: '1 kN/cm²' },
          ],
          answerIdx: 0,
          explainFa: '1 MPa = 10⁶ N/m² = 10⁶ N / (10⁶ mm²) = 1 N/mm².',
          explainEn: 'Since 1 m² = 10⁶ mm², 1 MPa = 10⁶ N/m² = 1 N/mm².',
        },
      ],
    };
  }

  if (chId === 'ch02') {
    const isShear = m.file.includes('m02_05');
    return {
      key,
      diagram: isShear ? 'shear_strain_plate' : m.file.includes('m02_04') || m.file.includes('m02_02') ? 'strain_linkage' : 'strain_bars',
      problemFa: isShear
        ? 'یک ورق مستطیلی به ابعاد a و b تحت تغییرمکان برشی Δx در لبه بالایی قرار می‌گیرد. کرنش برشی γ (به رادیان و میکرواستریـن) را بیابید.'
        : 'میله‌ای به طول اولیه L دچار تغییرطول محوری δ می‌شود. کرنش نرمال میانگین ε و طول نهایی عضو را محاسبه کنید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: isShear ? 'تعریف کرنش برشی' : 'تعریف کرنش نرمال',
          titleEn: isShear ? 'Shear Strain Definition' : 'Normal Strain Definition',
          bodyFa: isShear
            ? 'کرنش برشی برابر تغییر زاویه (بر حسب رادیان) بین دو ضلع عمود برهم اولیه است.'
            : 'کرنش نرمال نسبت تغییرطول به طول اولیه است و معمولاً بر حسب میکروکرنش (με) بیان می‌شود.',
          bodyEn: isShear
            ? 'Shear strain measures angular distortion in radians between two originally perpendicular edges.'
            : 'Normal strain is the ratio of elongation δ to initial length L, commonly reported in microstrain (με).',
          eq: isShear ? 'γ ≈ tan(γ) = Δx / h' : 'ε = δ / L  ,  ε_μ = (δ / L) × 10⁶',
        },
      ],
      params: isShear
        ? [
            { key: 'dx', labelFa: 'جابجایی برشی Δx', labelEn: 'Lateral Shift Δx', unit: 'mm', min: 0.2, max: 3.0, step: 0.1, defaultVal: 0.8 },
            { key: 'h', labelFa: 'ارتفاع ورق h', labelEn: 'Plate Height h', unit: 'mm', min: 100, max: 500, step: 25, defaultVal: 250 },
          ]
        : [
            { key: 'delta', labelFa: 'تغییرطول δ', labelEn: 'Elongation δ', unit: 'mm', min: 0.4, max: 6.0, step: 0.2, defaultVal: 1.8 },
            { key: 'L', labelFa: 'طول اولیه L', labelEn: 'Initial Length L', unit: 'mm', min: 500, max: 3000, step: 100, defaultVal: 1500 },
          ],
      fields: isShear
        ? [
            {
              id: 'gamma_rad',
              labelFa: 'کرنش برشی (رادیان)',
              labelEn: 'Shear Strain γ',
              unit: 'mrad',
              formulaStr: 'γ = (Δx / h) × 1000',
              compute: (p) => (p.dx / p.h) * 1000,
            },
          ]
        : [
            {
              id: 'eps_micro',
              labelFa: 'کرنش نرمال',
              labelEn: 'Normal Strain ε',
              unit: 'με',
              formulaStr: 'ε = (δ / L) × 10⁶',
              compute: (p) => (p.delta / p.L) * 1e6,
            },
          ],
      checkpoints: [
        {
          qFa: 'یکای میکروکرنش (με) چه نسبتی را نشان می‌دهد؟',
          qEn: 'What ratio does 1 microstrain (1 με) represent?',
          options: [
            { fa: '۱۰⁻⁶ میلی‌متر بر میلی‌متر', en: '10⁻⁶ mm/mm' },
            { fa: '۱۰⁻³ متر بر میلی‌متر', en: '10⁻³ m/mm' },
            { fa: '۱ درصد تغییر طول', en: '1% elongation' },
          ],
          answerIdx: 0,
          explainFa: 'پیشوند میکرو برابر 10⁻⁶ است و کرنش کمیتی بدون بعد است.',
          explainEn: 'Micro means 10⁻⁶, and strain δ/L is dimensionless.',
        },
      ],
    };
  }

  if (chId === 'ch03') {
    const isCurve = m.file.includes('m03_01') || m.file.includes('m03_02');
    return {
      key,
      diagram: isCurve ? 'tension_test' : 'hooke_poisson',
      problemFa: isCurve
        ? 'در آزمایش کشش استاندارد بر روی نمونه فولادی، بخش الاستیک خطی، نقطه تسلیم، سخت‌شدگی کرنشی و مقاومت نهایی بررسی می‌شود.'
        : 'یک میله الاستیک همسانگرد با مدول یانگ E و ضریب پواسون ν تحت تنش نرمال σ قرار دارد. کرنش طولی، کرنش جانبی و مدول برشی G را تعیین کنید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: 'قانون هوک در ناحیه الاستیک خطی',
          titleEn: 'Hooke’s Law in Linear Elastic Region',
          bodyFa: 'شیب نمودار تنش-کرنش در ناحیه خطی برابر مدول الاستیسیته E است.',
          bodyEn: 'The slope of the initial linear stress-strain curve equals Young’s modulus E.',
          eq: 'σ = E · ε  ,  G = E / [2(1 + ν)]',
        },
        {
          titleFa: 'اثر پواسون در جهت عرضی',
          titleEn: 'Poisson Lateral Contraction',
          bodyFa: 'کشش طولی سبب نازک‌شدن عرضی با نسبت ν می‌شود.',
          bodyEn: 'Axial elongation produces lateral contraction proportional to ν.',
          eq: 'ε_lat = -ν · ε_long',
        },
      ],
      params: [
        { key: 'sigma', labelFa: 'تنش محوری σ', labelEn: 'Axial Stress σ', unit: 'MPa', min: 40, max: 280, step: 10, defaultVal: 140 },
        { key: 'E', labelFa: 'مدول یانگ E', labelEn: 'Modulus E', unit: 'GPa', min: 60, max: 220, step: 10, defaultVal: 200 },
        { key: 'nu', labelFa: 'نسبت پواسون ν', labelEn: 'Poisson Ratio ν', unit: '', min: 0.2, max: 0.4, step: 0.02, defaultVal: 0.3 },
      ],
      fields: [
        {
          id: 'eps_long',
          labelFa: 'کرنش طولی',
          labelEn: 'Longitudinal Strain ε_long',
          unit: 'με',
          formulaStr: 'ε = (σ / (E × 1000)) × 10⁶',
          compute: (p) => (p.sigma / (p.E * 1000)) * 1e6,
        },
        {
          id: 'G_mod',
          labelFa: 'مدول برشی G',
          labelEn: 'Shear Modulus G',
          unit: 'GPa',
          formulaStr: 'G = E / (2(1 + ν))',
          compute: (p) => p.E / (2 * (1 + p.nu)),
        },
      ],
      checkpoints: [
        {
          qFa: 'حد الاستیک در نمودار تنش-کرنش چه مفهومی دارد؟',
          qEn: 'What happens if a specimen is unloaded below the elastic limit?',
          options: [
            { fa: 'کرنش کاملاً بازیابی شده و تغییرشکل دائمی باقی نمی‌ماند', en: 'All strain recovers with zero permanent deformation' },
            { fa: 'قطعه دچار گلویی‌شدن می‌شود', en: 'The specimen begins necking' },
            { fa: 'مدول یانگ صفر می‌شود', en: 'Young’s modulus drops to zero' },
          ],
          answerIdx: 0,
          explainFa: 'تا پیش از حد الاستیک، ماده پس از باربرداری به طول اولیه بازمی‌گردد.',
          explainEn: 'Below the elastic limit, unloading restores original geometry.',
        },
      ],
    };
  }

  if (chId === 'ch04') {
    return {
      key,
      diagram: m.file.includes('m04_02') ? 'bolted_flange' : 'beam_strut_fs',
      problemFa: 'برای سازه یا اتصال تحت بار P، با داشتن مقاومت تسلیم مصالح σ_Y و ضریب اطمینان مورد نیاز FS، تنش مجاز، کمینه مساحت یا تعداد پیچ لازم را بیابید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: 'محاسبه تنش مجاز (شکل‌پذیر در برابر ترد)',
          titleEn: 'Allowable Stress: Ductile Yield vs. Brittle Ultimate',
          bodyFa: 'برای مصالح شکل‌پذیر معیار گسیختگی تنش تسلیم (σ_Y) و برای مصالح ترد تنش نهایی شکست (σ_U) بر ضریب اطمینان تقسیم می‌شود.',
          bodyEn: 'For ductile alloys use yield strength σ_Y; for brittle materials use ultimate strength σ_U, divided by Factor of Safety FS.',
          eq: 'σ_allow = σ_fail / FS  ,  A_req ≥ P / σ_allow',
        },
      ],
      params: [
        { key: 'P', labelFa: 'بار طراحی P', labelEn: 'Design Load P', unit: 'kN', min: 25, max: 200, step: 5, defaultVal: 90 },
        { key: 'sigmaY', labelFa: 'تنش تسلیم σ_Y', labelEn: 'Yield Stress σ_Y', unit: 'MPa', min: 200, max: 450, step: 10, defaultVal: 250 },
        { key: 'FS', labelFa: 'ضریب اطمینان FS', labelEn: 'Factor of Safety FS', unit: '', min: 1.2, max: 3.0, step: 0.1, defaultVal: 1.8 },
      ],
      fields: [
        {
          id: 'sigma_allow',
          labelFa: 'تنش مجاز طراحی',
          labelEn: 'Allowable Stress σ_allow',
          unit: 'MPa',
          formulaStr: 'σ_allow = σ_Y / FS',
          compute: (p) => p.sigmaY / p.FS,
        },
        {
          id: 'A_req',
          labelFa: 'حداقل مساحت لازم',
          labelEn: 'Required Area A_req',
          unit: 'mm²',
          formulaStr: 'A_req = (P × 1000) / σ_allow',
          compute: (p) => (p.P * 1000) / (p.sigmaY / p.FS),
        },
      ],
      checkpoints: [
        {
          qFa: 'اگر ضریب اطمینان FS بزرگ‌تر از ۱ باشد چه معنایی دارد؟',
          qEn: 'What does a Factor of Safety FS > 1 signify?',
          options: [
            { fa: 'ظرفیت گسیختگی سازه از بار واقعی اعمال‌شده بیشتر است', en: 'Failure capacity exceeds the actual applied load' },
            { fa: 'سازه در آستانه شکست است', en: 'The structure is on the verge of fracture' },
            { fa: 'تغییرشکل حرارتی صفر است', en: 'Thermal strain is zero' },
          ],
          answerIdx: 0,
          explainFa: 'FS = ظرفیت شکست / بار کاری؛ بنابراین FS > 1 حاشیه ایمنی ایجاد می‌کند.',
          explainEn: 'FS = P_fail / P_actual; FS > 1 ensures a safety margin.',
        },
      ],
    };
  }

  if (chId === 'ch05') {
    const isThermal = /m05_1[1-4]/.test(m.file);
    const isRigid = /m05_0[789]/.test(m.file);
    const isTruss = m.file.includes('m05_04');
    const isCoaxial = m.file.includes('m05_06') || m.file.includes('m05_14') || m.file.includes('m05_15');
    return {
      key,
      diagram: isThermal ? 'thermal_axial' : isRigid ? 'rigid_bar_rods' : isTruss ? 'three_bar_truss' : isCoaxial ? 'coaxial_axial' : 'compound_axial',
      problemFa: isThermal
        ? 'عضوی با طول L، سطح مقطع A، مدول E و ضریب انبساط حرارتی α تحت تغییر دما ΔT قرار می‌گیرد. تغییرطول آزاد یا تنش حرارتی در حالت مقید را بیابید.'
        : 'در یک عضو محوری مرکب یا سازه دارای تیر صلب و میله‌ها، با استفاده از تعادل استاتیکی و سازگاری تغییرشکل، تغییرطول کل δ و تنش اعضا را محاسبه کنید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: 'رابطه تغییرطول محوری و حرارتی',
          titleEn: 'Axial & Thermal Deformation Relation',
          bodyFa: 'جمع جبری تغییرطول قطعات به همراه انبساط یا انقباض حرارتی، تغییرطول نهایی عضو را تعیین می‌کند.',
          bodyEn: 'Sum component deformations NL/(AE) along with thermal strain α·ΔT·L.',
          eq: 'δ = Σ[(N_i · L_i) / (A_i · E_i)] + α · ΔT · L',
        },
        {
          titleFa: isThermal ? 'تنش حرارتی در تکیه‌گاه صلب' : 'سازگاری تغییرشکل در اعضای نامعین',
          titleEn: isThermal ? 'Constrained Thermal Stress' : 'Compatibility Condition',
          bodyFa: isThermal
            ? 'در صورت جلوگیری کامل از انبساط (δ_total = 0)، تنش حرارتی برابر −E·α·ΔT خواهد بود.'
            : 'در اعضای متصل به هم، جابجایی هندسی گره یا دوران تیر صلب پیوند میان δ اعضا را می‌سازد.',
          bodyEn: isThermal
            ? 'When rigid walls completely block free thermal expansion (δ_total = 0), compressive stress σ_T = −E·α·ΔT develops.'
            : 'Rigid-bar rotation or joint displacement geometry relates individual bar elongations δ_i.',
          eq: isThermal ? 'σ_T = -E · α · ΔT' : 'δ_1 / a = δ_2 / b',
        },
      ],
      params: isThermal
        ? [
            { key: 'dT', labelFa: 'تغییر دما ΔT', labelEn: 'Temp Change ΔT', unit: '°C', min: 10, max: 120, step: 5, defaultVal: 50 },
            { key: 'L', labelFa: 'طول میله L', labelEn: 'Length L', unit: 'm', min: 0.5, max: 5.0, step: 0.5, defaultVal: 2.0 },
            { key: 'E', labelFa: 'مدول یانگ E', labelEn: 'Modulus E', unit: 'GPa', min: 70, max: 210, step: 10, defaultVal: 200 },
          ]
        : [
            { key: 'P', labelFa: 'نیروی محوری P', labelEn: 'Axial Force P', unit: 'kN', min: 20, max: 160, step: 5, defaultVal: 70 },
            { key: 'L', labelFa: 'طول عضو L', labelEn: 'Length L', unit: 'm', min: 1.0, max: 6.0, step: 0.5, defaultVal: 2.5 },
            { key: 'A', labelFa: 'مساحت مقطع A', labelEn: 'Area A', unit: 'mm²', min: 250, max: 1200, step: 50, defaultVal: 500 },
          ],
      fields: isThermal
        ? [
            {
              id: 'delta_free',
              labelFa: 'انبساط حرارتی آزاد δ_T (α=12×10⁻⁶)',
              labelEn: 'Free Thermal Expansion δ_T',
              unit: 'mm',
              formulaStr: 'δ_T = α · ΔT · (L × 1000)',
              compute: (p) => 12e-6 * p.dT * (p.L * 1000),
            },
            {
              id: 'sigma_blocked',
              labelFa: 'تنش فشاری در صورت قید کامل',
              labelEn: 'Fully Constrained Stress |σ_T|',
              unit: 'MPa',
              formulaStr: '|σ_T| = (E × 1000) · α · ΔT',
              compute: (p) => p.E * 1000 * 12e-6 * p.dT,
            },
          ]
        : [
            {
              id: 'delta',
              labelFa: 'تغییرطول محوری δ (E=200 GPa)',
              labelEn: 'Axial Elongation δ',
              unit: 'mm',
              formulaStr: 'δ = (P × 1000)(L × 1000) / (A · 200000)',
              compute: (p) => (p.P * 1000 * (p.L * 1000)) / (p.A * 200000),
            },
            {
              id: 'sigma',
              labelFa: 'تنش محوری',
              labelEn: 'Axial Stress σ',
              unit: 'MPa',
              formulaStr: 'σ = (P × 1000) / A',
              compute: (p) => (p.P * 1000) / p.A,
            },
          ],
      checkpoints: [
        {
          qFa: 'اگر یک میله آزادانه گرم شود (بدون تکیه‌گاه اضافی)، تنش حرارتی داخلی آن چقدر است؟',
          qEn: 'If a bar is free to expand when heated, what is its internal thermal stress?',
          options: [
            { fa: 'صفر (کرنش حرارتی بدون تنش رخ می‌دهد)', en: 'Zero (free thermal expansion causes no stress)' },
            { fa: 'برابر E·α·ΔT کششی', en: 'Equal to +E·α·ΔT tension' },
            { fa: 'برابر E·α·ΔT فشاری', en: 'Equal to −E·α·ΔT compression' },
          ],
          answerIdx: 0,
          explainFa: 'تنش حرارتی تنها زمانی به وجود می‌آید که تکیه‌گاه‌ها از تغییرطول آزاد جلوگیری کنند.',
          explainEn: 'Thermal stress only develops when boundary restraints prevent free expansion.',
        },
      ],
    };
  }

  if (chId === 'ch06') {
    const isGear = /m06_(09|1[0-5]|18|24)/.test(m.file);
    const isCoaxial = m.file.includes('m06_19') || m.file.includes('m06_22');
    const isPower = /m06_(1[4-7])/.test(m.file);
    return {
      key,
      diagram: isGear ? 'gear_train' : isCoaxial ? 'coaxial_torsion' : 'torsion_shaft',
      problemFa: isGear
        ? 'در یک قطار چرخ‌دنده با دو شفت متصل به چرخ‌دنده‌هایی با شعاع r_1 و r_2، رابطه بین گشتاورها، زاویه دوران و تنش برشی را محاسبه کنید.'
        : isPower
        ? 'شفت دایره‌ای با سرعت چرخشی f (بر حسب rpm یا Hz) توان P را منتقل می‌کند. گشتاور انتقالی T و بیشینه تنش برشی شفت را بیابید.'
        : 'شفت دایره‌ای به شعاع خارجی c و طول L تحت گشتاور پیچشی T قرار دارد. بیشینه تنش برشی τ_max و زاویه پیچش φ را محاسبه کنید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: 'فرمول تنش برشی پیچشی (مخصوص مقاطع دایره‌ای)',
          titleEn: 'Elastic Torsion Formula (Circular Sections Only)',
          bodyFa: 'تنش برشی خطی از صفر در محور تا بیشینه در سطح بیرونی (ρ = c) رشد می‌کند؛ این رابطه فقط برای مقاطع دایره‌ای توپر یا لوله‌ای معتبر است.',
          bodyEn: 'Shear stress grows linearly from 0 at the centerline to max at outer radius c. Strictly valid for circular/annular shafts only (non-circular bars warp).',
          eq: 'J = π · c⁴ / 2  ,  τ_max = (T · c) / J',
        },
        {
          titleFa: isGear ? 'نسبت انتقال در چرخ‌دنده‌ها' : 'زاویه پیچش الاستیک',
          titleEn: isGear ? 'Gear Kinematics & Torque Ratio' : 'Elastic Angle of Twist',
          bodyFa: isGear
            ? 'در نقطه تماس دو دنده، نیروی مماسی برابر و جابجایی کمانی مساوی است.'
            : 'زاویه پیچش بر حسب رادیان به دست می‌آید و با ضرب در 180/π به درجه تبدیل می‌شود.',
          bodyEn: isGear
            ? 'At the mating gear pitch point, tangential contact forces are equal and pitch-circle arc displacements match.'
            : 'Elastic twist angle φ in radians is converted to degrees via multiplying by 180/π.',
          eq: isGear ? 'T_2 / T_1 = r_2 / r_1  ,  r_1 · φ_1 = r_2 · φ_2' : 'φ = (T · L) / (G · J)',
        },
      ],
      params: isGear
        ? [
            { key: 'T1', labelFa: 'گشتاور ورودی T₁', labelEn: 'Input Torque T₁', unit: 'N·m', min: 100, max: 1200, step: 50, defaultVal: 300 },
            { key: 'ratio', labelFa: 'نسبت چرخ‌دنده (r₂/r₁)', labelEn: 'Gear Ratio r₂/r₁', unit: '', min: 1.5, max: 4.0, step: 0.5, defaultVal: 2.5 },
            { key: 'd2', labelFa: 'قطر شفت خروجی d₂', labelEn: 'Output Shaft Dia d₂', unit: 'mm', min: 30, max: 80, step: 5, defaultVal: 50 },
          ]
        : [
            { key: 'T', labelFa: 'گشتاور پیچشی T', labelEn: 'Torque T', unit: 'N·m', min: 150, max: 2400, step: 50, defaultVal: 800 },
            { key: 'c', labelFa: 'شعاع شفت c', labelEn: 'Radius c', unit: 'mm', min: 15, max: 50, step: 1, defaultVal: 25 },
            { key: 'L', labelFa: 'طول شفت L', labelEn: 'Length L', unit: 'm', min: 0.5, max: 4.0, step: 0.5, defaultVal: 1.5 },
          ],
      fields: isGear
        ? [
            {
              id: 'T2',
              labelFa: 'گشتاور شفت خروجی T₂',
              labelEn: 'Output Torque T₂',
              unit: 'N·m',
              formulaStr: 'T₂ = T₁ · (r₂ / r₁)',
              compute: (p) => p.T1 * p.ratio,
            },
            {
              id: 'tau2',
              labelFa: 'بیشینه تنش برشی شفت ۲',
              labelEn: 'Shaft 2 Max Shear τ₂',
              unit: 'MPa',
              formulaStr: 'τ₂ = (16 · T₂ × 1000) / (π · d₂³)',
              compute: (p) => (16 * (p.T1 * p.ratio) * 1000) / (Math.PI * Math.pow(p.d2, 3)),
            },
          ]
        : [
            {
              id: 'tau_max',
              labelFa: 'بیشینه تنش برشی τ_max',
              labelEn: 'Max Shear Stress τ_max',
              unit: 'MPa',
              formulaStr: 'τ_max = (2 · T × 1000) / (π · c³)',
              compute: (p) => (2 * p.T * 1000) / (Math.PI * Math.pow(p.c, 3)),
            },
            {
              id: 'phi_deg',
              labelFa: 'زاویه پیچش (G=75 GPa)',
              labelEn: 'Angle of Twist φ',
              unit: 'deg',
              formulaStr: 'φ° = (TL / GJ) × (180/π)',
              compute: (p) => {
                const J = (Math.PI * Math.pow(p.c, 4)) / 2;
                return (((p.T * 1000 * p.L * 1000) / (75000 * J)) * 180) / Math.PI;
              },
            },
          ],
      checkpoints: [
        {
          qFa: 'در یک شفت دایره‌ای توپر تحت پیچش خالص، تنش برشی در مرکز مقطع چقدر است؟',
          qEn: 'At the center axis of a solid circular shaft under pure torsion, what is the shear stress?',
          options: [
            { fa: 'صفر (ρ = 0)', en: 'Zero (since ρ = 0)' },
            { fa: 'بیشینه مقدار', en: 'Maximum shear stress' },
            { fa: 'نصف تنش سطح بیرونی', en: 'Half the outer stress' },
          ],
          answerIdx: 0,
          explainFa: 'طبق رابطه τ = Tρ/J، تنش برشی متناسب با فاصله شعاعی ρ است و در مرکز صفر است.',
          explainEn: 'From τ = Tρ/J, shear stress vanishes at ρ = 0.',
        },
      ],
    };
  }

  if (chId === 'ch07') {
    const isGame = m.file.includes('m07_02');
    const is48 = m.file.includes('m07_03');
    return {
      key,
      diagram: 'beam_diagrams',
      gameType: isGame ? 'vm_rules' : undefined,
      problemFa: is48
        ? 'در بانک تعاملی ۴۸ تیر (شامل تیرهای دوسر ساده، طره چپ و راست، یک‌سر بالکنی، دوسر بالکنی و تیرهای مرکب گربر با مفصل داخلی)، هر یک از ۴۸ پیکربندی بارگذاری و تکیه‌گاه را انتخاب کنید تا نمودارهای دقیق V(x) و M(x) همراه با توضیح گام‌به‌گام نقاط کلیدی رسم و تحلیل شوند.'
        : 'برای تیر تحت بارگذاری‌های متمرکز و گسترده، با استفاده از شش قانون نمودارهای V و M، عکس‌العمل‌ها، نیروی برشی و بیشینه لنگر خمشی را تعیین کنید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: 'قوانین تغییر نیروی برشی V',
          titleEn: 'Shear Diagram Integration Laws',
          bodyFa: 'شیب نمودار برش برابر شدت بار گسترده است و در محل بار متمرکز، نمودار به اندازه همان بار جهش می‌کند.',
          bodyEn: 'dV/dx = w(x), and a concentrated force causes an abrupt jump ΔV.',
          eq: 'ΔV = -∫ w(x) dx',
        },
        {
          titleFa: 'قوانین تغییر لنگر خمشی M',
          titleEn: 'Moment Diagram Integration Laws',
          bodyFa: 'شیب نمودار لنگر در هر نقطه برابر مقدار برش V در آن نقطه است. محل V=0 نقطه اکسترمم لنگر است.',
          bodyEn: 'dM/dx = V(x), so local maxima of M occur where V crosses zero.',
          eq: 'ΔM = ∫ V(x) dx',
        },
      ],
      params: [
        { key: 'P', labelFa: 'بار متمرکز P', labelEn: 'Point Load P', unit: 'kN', min: 10, max: 120, step: 5, defaultVal: 45 },
        { key: 'L', labelFa: 'طول دهانه L', labelEn: 'Span L', unit: 'm', min: 3, max: 12, step: 1, defaultVal: 6 },
        { key: 'a', labelFa: 'فاصله بار از چپ a', labelEn: 'Distance a', unit: 'm', min: 1, max: 5, step: 0.5, defaultVal: 2 },
      ],
      fields: [
        {
          id: 'Ra',
          labelFa: 'عکس‌العمل تکیه‌گاه چپ R_A',
          labelEn: 'Left Reaction R_A',
          unit: 'kN',
          formulaStr: 'R_A = P · (L - a) / L',
          compute: (p) => (p.P * Math.max(0.5, p.L - Math.min(p.a, p.L - 0.5))) / p.L,
        },
        {
          id: 'Mmax',
          labelFa: 'بیشینه لنگر خمشی M_max',
          labelEn: 'Max Moment M_max',
          unit: 'kN·m',
          formulaStr: 'M_max = R_A · a',
          compute: (p) => {
            const aEff = Math.min(p.a, p.L - 0.5);
            return ((p.P * (p.L - aEff)) / p.L) * aEff;
          },
        },
      ],
      checkpoints: [
        {
          qFa: 'زیر یک بار گسترده یکنواخت رو به پایین (w ثابت)، شکل نمودار نیروی برشی V و لنگر خمشی M چگونه است؟',
          qEn: 'Under a uniform downward distributed load w, what are the shapes of V(x) and M(x)?',
          options: [
            { fa: 'V خطی با شیب منفی و M منحنی سهمی درجه دوم', en: 'V is linear (negative slope) and M is parabolic' },
            { fa: 'V ثابت و M خطی', en: 'V is constant and M is linear' },
            { fa: 'V سهمی و M درجه سوم', en: 'V is parabolic and M is cubic' },
          ],
          answerIdx: 0,
          explainFa: 'انتگرال عدد ثابت، خط با شیب ثابت (V) و انتگرال خط، سهمی درجه دوم (M) است.',
          explainEn: 'Integrating constant w yields linear V(x) and parabolic M(x).',
        },
      ],
    };
  }

  if (chId === 'ch08') {
    const isCentroidGame = m.file.includes('m08_01');
    const isInertiaGame = m.file.includes('m08_02');
    const isCentroidEx = /m08_0[567]|m08_15/.test(m.file);
    const isComposite = /m08_1[6-9]/.test(m.file);
    const isEccentric = /m08_2[0-3]/.test(m.file);

    return {
      key,
      diagram: isComposite ? 'composite_beam' : isEccentric ? 'eccentric_c_clamp' : isCentroidGame || isInertiaGame || isCentroidEx ? 'centroid_t_u' : 'beam_flexure',
      gameType: isCentroidGame ? 'centroid' : isInertiaGame ? 'inertia' : undefined,
      problemFa: isComposite
        ? 'در تیر مرکب ساخته‌شده از دو مصالح با مدول‌های یانگ E₁ و E₂، با استفاده از ضریب تبدیل مقطع n = E₂ / E₁ تنش خمشی در هر دو ماده را بیابید.'
        : isEccentric
        ? 'تحت ترکیب بار محوری P و لنگر خمشی M، تنش نرمال مرکب σ = P/A ± Mc/I را در تارهای بالایی و پایینی محاسبه کنید.'
        : isCentroidEx || isCentroidGame || isInertiaGame
        ? 'برای مقطع T-شکل مرکب (بال b_f × t_f و جان t_w × h_w)، ارتفاع مرکز سطح ȳ و ممان اینرسی حول محور مرکزسطحی I_x را محاسبه کنید.'
        : 'برای تیر تحت لنگر خمشی M با مقطع مستطیلی یا بال‌دار، ممان اینرسی و بیشینه تنش کششی و فشاری خمش را تعیین کنید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: isComposite ? 'روش مقطع معادل' : 'فرمول خمش الاستیک',
          titleEn: isComposite ? 'Transformed-Section Method' : 'Flexural Stress Formula',
          bodyFa: isComposite
            ? 'عرض ماده دوم را در n = E₂ / E₁ ضرب می‌کنیم تا مقطع معادل همگن به دست آید، سپس σ₂ = n · (-My/I_tr).'
            : 'تنش خمشی به صورت خطی از صفر روی تار خنثی تا بیشینه مقدار در دورترین تار مقطع تغییر می‌کند.',
          bodyEn: isComposite
            ? 'Scale the width of material 2 by modular ratio n = E₂/E₁ to form an equivalent homogeneous section, then σ₂ = n·(-My/I_tr).'
            : 'Bending normal stress varies linearly from zero at the Neutral Axis to maximum tension/compression at extreme fibers.',
          eq: isComposite ? 'n = E₂ / E₁  ,  σ₂ = n · (M·y / I_tr)' : 'σ = -(M · y) / I  ,  I = Σ(Ī + A·d²)',
        },
      ],
      params: isEccentric
        ? [
            { key: 'P', labelFa: 'نیروی محوری P', labelEn: 'Axial Load P', unit: 'kN', min: 10, max: 120, step: 5, defaultVal: 40 },
            { key: 'M', labelFa: 'لنگر خمشی M', labelEn: 'Bending Moment M', unit: 'kN·m', min: 2, max: 30, step: 1, defaultVal: 8 },
            { key: 'h', labelFa: 'ارتفاع مقطع مربع h', labelEn: 'Section Depth h', unit: 'mm', min: 80, max: 200, step: 10, defaultVal: 120 },
          ]
        : [
            { key: 'M', labelFa: 'لنگر خمشی M', labelEn: 'Bending Moment M', unit: 'kN·m', min: 5, max: 90, step: 5, defaultVal: 25 },
            { key: 'b', labelFa: 'عرض مقطع b', labelEn: 'Width b', unit: 'mm', min: 60, max: 200, step: 10, defaultVal: 100 },
            { key: 'h', labelFa: 'ارتفاع مقطع h', labelEn: 'Depth h', unit: 'mm', min: 120, max: 360, step: 10, defaultVal: 200 },
          ],
      fields: isEccentric
        ? [
            {
              id: 'sigma_axial',
              labelFa: 'تنش محوری P/A',
              labelEn: 'Axial Stress P/A',
              unit: 'MPa',
              formulaStr: 'σ_axial = (P × 1000) / h²',
              compute: (p) => (p.P * 1000) / (p.h * p.h),
            },
            {
              id: 'sigma_max_comb',
              labelFa: 'بیشینه تنش مرکب (P/A + Mc/I)',
              labelEn: 'Peak Combined Stress',
              unit: 'MPa',
              formulaStr: 'σ_max = P/A + (6M × 10⁶)/h³',
              compute: (p) => (p.P * 1000) / (p.h * p.h) + (6 * p.M * 1e6) / Math.pow(p.h, 3),
            },
          ]
        : [
            {
              id: 'Ix',
              labelFa: 'ممان اینرسی I_x',
              labelEn: 'Moment of Inertia I_x',
              unit: '×10⁶ mm⁴',
              formulaStr: 'I_x = b·h³ / 12',
              compute: (p) => (p.b * Math.pow(p.h, 3)) / 12 / 1e6,
            },
            {
              id: 'sigma_bend',
              labelFa: 'بیشینه تنش خمشی σ_max',
              labelEn: 'Max Bending Stress',
              unit: 'MPa',
              formulaStr: 'σ_max = (6M × 10⁶) / (b · h²)',
              compute: (p) => (6 * p.M * 1e6) / (p.b * p.h * p.h),
            },
          ],
      checkpoints: [
        {
          qFa: 'تار خنثی (Neutral Axis) در خمش خالص یک تیر همگن همیشه از کجا عبور می‌کند؟',
          qEn: 'Where does the Neutral Axis always pass in pure bending of a homogeneous beam?',
          options: [
            { fa: 'از مرکز سطح (Centroid) مقطع عرضی', en: 'Through the centroid of the cross-section' },
            { fa: 'از لبه بالایی مقطع', en: 'Along the top fiber' },
            { fa: 'از محل اعمال بار متمرکز', en: 'Through the applied load point' },
          ],
          answerIdx: 0,
          explainFa: 'شرط صفر بودن نیروی محوری برآیند ∫σdA = 0 ایجاب می‌کند محور خنثی از مرکز سطح بگذرد.',
          explainEn: 'Zero net axial force ∫(-My/I)dA = 0 requires ∫y dA = 0, i.e. the centroid.',
        },
      ],
    };
  }

  if (chId === 'ch09') {
    const isQTiles = m.file.includes('m09_03');
    const isFastener = /m09_(09|1[0-3])/.test(m.file);
    return {
      key,
      diagram: isFastener ? 'fastener_shear_flow' : 'transverse_shear',
      gameType: isQTiles ? 'qtile' : undefined,
      problemFa: isFastener
        ? 'در یک تیر جعبه‌ای یا ناودانی ساخته‌شده با میخ یا پیچ، جریان برشی q = VQ/I و بیشینه فاصله مجاز اتصال‌دهنده‌ها s_max را تعیین کنید.'
        : 'برای تیر تحت نیروی برشی V با عرض b و ارتفاع h، گشتاور اول سطح Q و بیشینه تنش برشی عرضی τ = VQ/(It) را در تار خنثی محاسبه کنید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: 'فرمول تنش برشی و جریان برشی در تیرهای مرکب',
          titleEn: 'Transverse Shear & Shear Flow Design',
          bodyFa: 'تنش برشی عرضی VQ/(It) و جریان برشی q = VQ/I (نیرو در واحد طول) تعیین می‌کند اگر n اتصال‌دهنده از سطح لغزش بگذرند، بیشینه فاصله مجاز s = n·F/q چقدر است.',
          bodyEn: 'Shear stress τ = VQ/(It) and shear flow q = VQ/I (force/length) size spacing s = (n·F_nail)/q when n fasteners pierce each cut interval.',
          eq: isFastener ? 'q = (V · Q) / I  ,  s_max = (n · F_nail) / q' : 'τ = (V · Q) / (I · t)  ,  τ_rect,max = 1.5 · (V / A)',
        },
      ],
      params: isFastener
        ? [
            { key: 'V', labelFa: 'نیروی برشی V', labelEn: 'Shear Force V', unit: 'kN', min: 10, max: 100, step: 5, defaultVal: 30 },
            { key: 'Q', labelFa: 'گشتاور اول سطح بال Q', labelEn: 'Flange Q', unit: '×10³ mm³', min: 100, max: 800, step: 50, defaultVal: 300 },
            { key: 'I', labelFa: 'ممان اینرسی مقطع I', labelEn: 'Inertia I', unit: '×10⁶ mm⁴', min: 20, max: 200, step: 10, defaultVal: 80 },
            { key: 'Fn', labelFa: 'ظرفیت یک ردیف میخ F', labelEn: 'Fastener Capacity F', unit: 'kN', min: 2, max: 25, step: 1, defaultVal: 8 },
          ]
        : [
            { key: 'V', labelFa: 'نیروی برشی V', labelEn: 'Shear Force V', unit: 'kN', min: 15, max: 180, step: 5, defaultVal: 60 },
            { key: 'b', labelFa: 'عرض مقطع مستطیلی b', labelEn: 'Width b', unit: 'mm', min: 60, max: 200, step: 10, defaultVal: 100 },
            { key: 'h', labelFa: 'ارتفاع مقطع h', labelEn: 'Depth h', unit: 'mm', min: 120, max: 360, step: 10, defaultVal: 200 },
          ],
      fields: isFastener
        ? [
            {
              id: 'q_flow',
              labelFa: 'جریان برشی q',
              labelEn: 'Shear Flow q',
              unit: 'N/mm',
              formulaStr: 'q = (V × 1000)(Q × 10³) / (I × 10⁶)',
              compute: (p) => (p.V * 1000 * (p.Q * 1e3)) / (p.I * 1e6),
            },
            {
              id: 'spacing',
              labelFa: 'فاصله مجاز اتصال‌دهنده‌ها s',
              labelEn: 'Max Spacing s',
              unit: 'mm',
              formulaStr: 's = (F × 1000) / q',
              compute: (p) => (p.Fn * 1000) / ((p.V * 1000 * (p.Q * 1e3)) / (p.I * 1e6)),
            },
          ]
        : [
            {
              id: 'tau_avg',
              labelFa: 'تنش برشی میانگین V/A',
              labelEn: 'Average Shear V/A',
              unit: 'MPa',
              formulaStr: 'τ_avg = (V × 1000) / (b · h)',
              compute: (p) => (p.V * 1000) / (p.b * p.h),
            },
            {
              id: 'tau_max',
              labelFa: 'بیشینه تنش برشی در تار خنثی',
              labelEn: 'Max Shear τ_max',
              unit: 'MPa',
              formulaStr: 'τ_max = 1.5 · V / (b · h)',
              compute: (p) => (1.5 * p.V * 1000) / (p.b * p.h),
            },
          ],
      checkpoints: [
        {
          qFa: 'تنش برشی عرضی در بالاترین و پایین‌ترین فیبر آزاد یک مقطع عرضی چقدر است؟',
          qEn: 'What is the transverse shear stress at the top and bottom outer surfaces of a beam?',
          options: [
            { fa: 'صفر (زیرا Q در لبه‌های آزاد صفر است)', en: 'Zero (because Q = 0 at the outer boundary)' },
            { fa: 'بیشینه مقدار', en: 'Maximum shear stress' },
            { fa: 'برابر تنش خمشی', en: 'Equal to bending stress' },
          ],
          answerIdx: 0,
          explainFa: 'در لبه‌های بالایی و پایینی مقطع، مساحت خارج از تراز برش صفر است پس Q=0 و τ=0 می‌شود.',
          explainEn: 'At the extreme top/bottom fibers there is zero area beyond the cut, so Q = 0 and τ = 0.',
        },
      ],
    };
  }

  if (chId === 'ch10') {
    const isBoundaryGame = m.file.includes('m10_01');
    return {
      key,
      diagram: 'beam_deflection',
      gameType: isBoundaryGame ? 'boundary' : undefined,
      problemFa: 'برای تیر با صلبیت خمشی EI و طول دهانه L تحت بارگذاری متمرکز یا گسترده، معادله خط الاستیک یا روش برهم‌نهی را برای یافتن شیب و خیز ماکزیمم به کار ببرید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: 'روش برهم‌نهی و شرایط مرزی',
          titleEn: 'Superposition & Boundary Conditions',
          bodyFa: 'در تکیه‌گاه مفصل و غلتک خیز صفر (v=0) و در تکیه‌گاه گیردار هم خیز و هم شیب صفر (v=0, θ=0) است.',
          bodyEn: 'Pins/rollers enforce v = 0; fixed supports enforce both v = 0 and dv/dx = 0.',
          eq: 'δ_SS(P) = PL³ / (48EI)  ,  δ_cant(P) = PL³ / (3EI)',
        },
      ],
      params: [
        { key: 'P', labelFa: 'بار متمرکز P', labelEn: 'Load P', unit: 'kN', min: 5, max: 90, step: 5, defaultVal: 30 },
        { key: 'L', labelFa: 'طول دهانه L', labelEn: 'Span L', unit: 'm', min: 2, max: 8, step: 0.5, defaultVal: 4 },
        { key: 'EI', labelFa: 'صلبیت خمشی EI', labelEn: 'Rigidity EI', unit: 'MN·m²', min: 2, max: 25, step: 1, defaultVal: 10 },
      ],
      fields: [
        {
          id: 'defl_ss',
          labelFa: 'خیز وسط تیر دوسرمفصل',
          labelEn: 'Simply Supported Midspan δ',
          unit: 'mm',
          formulaStr: 'δ = (PL³ / (48EI)) × 1000',
          compute: (p) => ((p.P * 1e3 * Math.pow(p.L, 3)) / (48 * p.EI * 1e6)) * 1000,
        },
        {
          id: 'defl_cant',
          labelFa: 'خیز نوک تیر طره‌ای',
          labelEn: 'Cantilever Tip Deflection δ',
          unit: 'mm',
          formulaStr: 'δ = (PL³ / (3EI)) × 1000',
          compute: (p) => ((p.P * 1e3 * Math.pow(p.L, 3)) / (3 * p.EI * 1e6)) * 1000,
        },
      ],
      checkpoints: [
        {
          qFa: 'اگر طول یک تیر دو برابر شود، خیز آن تحت همان بار متمرکز چند برابر می‌گردد؟',
          qEn: 'If a beam span L is doubled under the same load P and EI, how does deflection change?',
          options: [
            { fa: '۸ برابر می‌شود (متناسب با L³)', en: 'Increases by 8× (proportional to L³)' },
            { fa: '۲ برابر می‌شود', en: 'Doubles (2×)' },
            { fa: '۴ برابر می‌شود', en: 'Quadruples (4×)' },
          ],
          answerIdx: 0,
          explainFa: 'خیز تیرهای تحت بار متمرکز با توان سوم طول (L³) متناسب است.',
          explainEn: 'Deflection under point load scales with L³, so 2³ = 8 times larger.',
        },
      ],
    };
  }

  if (chId === 'ch11') {
    return {
      key,
      diagram: 'indeterminate_beam',
      problemFa: 'برای تیر نامعین استاتیکی (تیر طره‌ای با غلتک انتهایی یا تکیه‌گاه فنری)، با نوشتن شرط سازگاری خیز در تکیه‌گاه اضافی، عکس‌العمل‌ها را بیابید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: 'برداشتن تکیه‌گاه اضافی و اعمال سازگاری',
          titleEn: 'Redundant Release & Compatibility',
          bodyFa: 'خیز ناشی از بارگذاری خارجی باید دقیقاً با خیز رو به بالای عکس‌العمل تکیه‌گاه اضافی R_B خنثی شود.',
          bodyEn: 'Downward deflection from loads must equal upward deflection produced by redundant reaction R_B.',
          eq: 'w·L⁴ / (8EI) = R_B·L³ / (3EI)  ⇒  R_B = (3/8)·w·L',
        },
      ],
      params: [
        { key: 'w', labelFa: 'بار گسترده w', labelEn: 'Uniform Load w', unit: 'kN/m', min: 4, max: 40, step: 2, defaultVal: 16 },
        { key: 'L', labelFa: 'طول دهانه L', labelEn: 'Span L', unit: 'm', min: 2, max: 10, step: 0.5, defaultVal: 4 },
      ],
      fields: [
        {
          id: 'Rb',
          labelFa: 'عکس‌العمل غلتک انتهایی R_B',
          labelEn: 'Roller Reaction R_B',
          unit: 'kN',
          formulaStr: 'R_B = (3/8) · w · L',
          compute: (p) => (3 / 8) * p.w * p.L,
        },
        {
          id: 'Ra',
          labelFa: 'عکس‌العمل تکیه‌گاه گیردار R_A',
          labelEn: 'Fixed Support R_A',
          unit: 'kN',
          formulaStr: 'R_A = (5/8) · w · L',
          compute: (p) => (5 / 8) * p.w * p.L,
        },
        {
          id: 'Ma',
          labelFa: 'لنگر گیرداری M_A',
          labelEn: 'Fixed Moment M_A',
          unit: 'kN·m',
          formulaStr: 'M_A = w · L² / 8',
          compute: (p) => (p.w * p.L * p.L) / 8,
        },
      ],
      checkpoints: [
        {
          qFa: 'در یک تیر طره‌ای با بار گسترده یکنواخت w و غلتک در انتها، چه سهمی از بار کل توسط غلتک انتهایی تحمل می‌شود؟',
          qEn: 'For a uniformly loaded propped cantilever, what fraction of total load wL is carried by the end roller?',
          options: [
            { fa: '۳/۸ (معادل ۳۷.۵٪ بار کل)', en: '3/8 (37.5% of total load)' },
            { fa: '۱/۲ (نصف بار کل)', en: '1/2 (50% of total load)' },
            { fa: '۵/۸ (معادل ۶۲.۵٪ بار کل)', en: '5/8 (62.5% of total load)' },
          ],
          answerIdx: 0,
          explainFa: 'با حل wL⁴/(8EI) = R_B·L³/(3EI)، مقدار R_B = (3/8)wL حاصل می‌شود.',
          explainEn: 'Equating wL⁴/(8EI) = R_B·L³/(3EI) gives R_B = 3wL/8.',
        },
      ],
    };
  }

  if (chId === 'ch12') {
    const isSignGame = m.file.includes('m12_03');
    const isMohrGame = m.file.includes('m12_11') || m.file.includes('m12_12');
    const isCircle = /m12_(1[0-9])/.test(m.file) || key === 'ch12/m12_14_dup';
    return {
      key,
      diagram: isCircle || isMohrGame ? 'mohr_circle' : 'stress_element',
      gameType: isSignGame ? 'stress_sign' : isMohrGame ? 'mohr_circle' : undefined,
      problemFa: 'برای یک وضعیت تنش صفحه‌ای با مؤلفه‌های (σ_x, σ_y, τ_xy)، مرکز و شعاع دایره مور، تنش‌های اصلی σ₁, σ₂، بیشینه تنش برشی داخل صفحه و تنش روی صفحه با زاویه θ را محاسبه کنید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: 'مرکز و شعاع دایره مور تنش',
          titleEn: 'Mohr’s Circle Center & Radius',
          bodyFa: 'مختصات دو نقطه قطری المان (σ_x, -τ_xy) و (σ_y, +τ_xy) دایره مور را مشخص می‌کنند.',
          bodyEn: 'Center C equals the average normal stress and radius R gives maximum in-plane shear stress.',
          eq: 'C = (σ_x + σ_y)/2  ,  R = √[((σ_x - σ_y)/2)² + τ_xy²]',
        },
        {
          titleFa: 'تنش‌های اصلی و بیشینه برش',
          titleEn: 'Principal & Maximum Shear Stresses',
          bodyFa: 'نقاط تقاطع دایره با محور افقی تنش‌های اصلی σ₁ و σ₂ هستند.',
          bodyEn: 'Horizontal intercepts give principal stresses σ₁, σ₂ where shear stress vanishes.',
          eq: 'σ₁ = C + R  ,  σ₂ = C - R  ,  τ_max,in = R',
        },
      ],
      params: [
        { key: 'sx', labelFa: 'تنش نرمال σ_x', labelEn: 'Normal Stress σ_x', unit: 'MPa', min: -100, max: 140, step: 5, defaultVal: 80 },
        { key: 'sy', labelFa: 'تنش نرمال σ_y', labelEn: 'Normal Stress σ_y', unit: 'MPa', min: -100, max: 140, step: 5, defaultVal: -20 },
        { key: 'txy', labelFa: 'تنش برشی τ_xy', labelEn: 'Shear Stress τ_xy', unit: 'MPa', min: -80, max: 80, step: 5, defaultVal: 40 },
      ],
      fields: [
        {
          id: 'C',
          labelFa: 'مرکز دایره مور (σ_avg)',
          labelEn: 'Center σ_avg',
          unit: 'MPa',
          formulaStr: 'σ_avg = (σ_x + σ_y) / 2',
          compute: (p) => (p.sx + p.sy) / 2,
        },
        {
          id: 'R',
          labelFa: 'شعاع دایره / بیشینه برش τ_max',
          labelEn: 'Radius R = τ_max,in',
          unit: 'MPa',
          formulaStr: 'R = √[((σ_x - σ_y)/2)² + τ_xy²]',
          compute: (p) => Math.sqrt(((p.sx - p.sy) / 2) ** 2 + p.txy ** 2),
        },
        {
          id: 's1',
          labelFa: 'تنش اصلی ماکزیمم σ₁',
          labelEn: 'Principal Stress σ₁',
          unit: 'MPa',
          formulaStr: 'σ₁ = σ_avg + R',
          compute: (p) => (p.sx + p.sy) / 2 + Math.sqrt(((p.sx - p.sy) / 2) ** 2 + p.txy ** 2),
        },
        {
          id: 's2',
          labelFa: 'تنش اصلی مینیمم σ₂',
          labelEn: 'Principal Stress σ₂',
          unit: 'MPa',
          formulaStr: 'σ₂ = σ_avg - R',
          compute: (p) => (p.sx + p.sy) / 2 - Math.sqrt(((p.sx - p.sy) / 2) ** 2 + p.txy ** 2),
        },
      ],
      checkpoints: [
        {
          qFa: 'در صفحاتی که تنش‌های اصلی (σ₁ و σ₂) بر آن‌ها وارد می‌شوند، مقدار تنش برشی چقدر است؟',
          qEn: 'What is the shear stress acting on the principal stress planes?',
          options: [
            { fa: 'صفر (τ = 0)', en: 'Zero (τ = 0)' },
            { fa: 'برابر بیشینه تنش برشی', en: 'Equal to maximum shear stress' },
            { fa: 'نصف تنش نرمال میانگین', en: 'Half of average normal stress' },
          ],
          answerIdx: 0,
          explainFa: 'تنش‌های اصلی روی محور افقی دایره مور قرار دارند که در آن τ = 0 است.',
          explainEn: 'Principal stresses lie on the σ-axis of Mohr’s circle where τ = 0.',
        },
      ],
    };
  }

  if (chId === 'ch13') {
    return {
      key,
      diagram: 'strain_rosette',
      problemFa: 'با داشتن کرنش‌های (ε_x, ε_y, γ_xy) یا قرائت‌های کرنش‌سنج سه‌گانه (Rosette)، کرنش‌های اصلی ε₁, ε₂ و بیشینه کرنش برشی داخل صفحه را بیابید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: 'دایره مور کرنش و گل‌سنگ‌های ۴۵° مستطیلی و ۶۰° دلتا',
          titleEn: 'Mohr’s Circle of Strain & 45° / 60° Strain Rosettes',
          bodyFa: 'در دایره مور کرنش محور عمودی برابر γ_xy/2 است. در گل‌سنگ ۴۵°: γ_xy = 2ε_b − (ε_a+ε_c)؛ در گل‌سنگ ۶۰°: ε_y = (2ε_b+2ε_c−ε_a)/3 و γ_xy = (2/√3)(ε_b−ε_c).',
          bodyEn: 'Vertical axis plots γ/2. For 0°-45°-90° rosette: γ_xy = 2ε_b−(ε_a+ε_c). For 0°-60°-120° delta: ε_y = (2ε_b+2ε_c−ε_a)/3 and γ_xy = (2/√3)(ε_b−ε_c).',
          eq: 'ε₁,₂ = (ε_x + ε_y)/2 ± √[((ε_x - ε_y)/2)² + (γ_xy/2)²]',
        },
      ],
      params: [
        { key: 'ex', labelFa: 'کرنش ε_x', labelEn: 'Strain ε_x', unit: 'με', min: -600, max: 900, step: 20, defaultVal: 400 },
        { key: 'ey', labelFa: 'کرنش ε_y', labelEn: 'Strain ε_y', unit: 'με', min: -600, max: 900, step: 20, defaultVal: -100 },
        { key: 'gxy', labelFa: 'کرنش برشی γ_xy', labelEn: 'Shear Strain γ_xy', unit: 'με', min: -600, max: 600, step: 20, defaultVal: 300 },
      ],
      fields: [
        {
          id: 'e1',
          labelFa: 'کرنش اصلی اول ε₁',
          labelEn: 'Principal Strain ε₁',
          unit: 'με',
          formulaStr: 'ε₁ = (ε_x+ε_y)/2 + √[((ε_x-ε_y)/2)²+(γ_xy/2)²]',
          compute: (p) => (p.ex + p.ey) / 2 + Math.sqrt(((p.ex - p.ey) / 2) ** 2 + (p.gxy / 2) ** 2),
        },
        {
          id: 'e2',
          labelFa: 'کرنش اصلی دوم ε₂',
          labelEn: 'Principal Strain ε₂',
          unit: 'με',
          formulaStr: 'ε₂ = (ε_x+ε_y)/2 - √[((ε_x-ε_y)/2)²+(γ_xy/2)²]',
          compute: (p) => (p.ex + p.ey) / 2 - Math.sqrt(((p.ex - p.ey) / 2) ** 2 + (p.gxy / 2) ** 2),
        },
        {
          id: 'gmax',
          labelFa: 'بیشینه کرنش برشی داخل صفحه',
          labelEn: 'Max In-Plane Shear γ_max',
          unit: 'με',
          formulaStr: 'γ_max = 2 · R_strain',
          compute: (p) => 2 * Math.sqrt(((p.ex - p.ey) / 2) ** 2 + (p.gxy / 2) ** 2),
        },
      ],
      checkpoints: [
        {
          qFa: 'چرا در ترسیم دایره مور کرنش، محور قائم با نصف کرنش برشی (γ_xy / 2) مدرج می‌شود؟',
          qEn: 'Why is the vertical axis of Mohr’s circle for strain plotted as γ_xy / 2 instead of γ_xy?',
          options: [
            { fa: 'تا روابط تبدیل کرنش دقیقاً هم‌ساختار با روابط تبدیل تنش شوند', en: 'So strain transformation equations match the exact circle geometry of stress' },
            { fa: 'زیرا کرنش برشی همیشه دو برابر واقعی است', en: 'Because engineering shear strain is half of true shear' },
            { fa: 'فقط برای مصالح پلاستیک استفاده می‌شود', en: 'Only required for plastic materials' },
          ],
          answerIdx: 0,
          explainFa: 'در تانسور کرنش مؤلفه برشی ε_xy = γ_xy/2 است که معادل τ_xy عمل می‌کند.',
          explainEn: 'Tensor shear strain is ε_xy = γ_xy/2, matching τ_xy mathematically.',
        },
      ],
    };
  }

  if (chId === 'ch14') {
    const isSphere = elementModel(m.file) === 'spherical_vessel';
    return {
      key,
      diagram: 'pressure_vessel',
      problemFa: isSphere
        ? 'یک مخزن کروی جدارنازک با شعاع داخلی r و ضخامت دیواره t تحت فشار داخلی p قرار دارد. تنش نرمال غشایی و بیشینه برش در سطح بیرونی آزاد دیواره را محاسبه کنید.'
        : 'مخزنی استوانه‌ای به شعاع داخلی r و ضخامت t تحت فشار داخلی p است. تنش محیطی (حلقوی) σ_hoop، تنش محوری σ_axial و برش مطلق را تعیین کنید.',
      problemEn: isSphere ? 'Determine the membrane stress and maximum shear at the free outer surface of a thin spherical pressure vessel.' : m.comment,
      theorySteps: [
        {
          titleFa: 'شرط جدارنازک، تنش‌های اصلی و برش مطلق ۳بعدی',
          titleEn: 'Thin-Wall Criterion, Membrane Stresses & 3D Max Shear',
          bodyFa: isSphere ? 'در تقریب غشایی، تنش‌های دو راستای مماسی کره برابرند. روی سطح بیرونی آزاد تنش شعاعی صفر است و بیشینه برش سه‌بعدی نصف تنش غشایی است.' : 'برای r/t ≥ 10 توزیع تنش یکنواخت است. نکته مهم: در استوانه برش داخل صفحه pr/(4t) است اما با لحاظ سطح آزاد بیرونی (σ₃=0)، بیشینه برش مطلق برابر pr/(2t) می‌باشد!',
          bodyEn: isSphere ? 'The two tangential stresses are equal. At the free outer surface, radial stress is zero and maximum shear is half the membrane stress.' : 'For r/t ≥ 10, stresses are uniform across t. Crucial 3D check: in-plane cylinder shear is pr/(4t), whereas with outer σ₃ = 0, absolute max shear is τ_max,abs = σ₁/2 = pr/(2t).',
          eq: isSphere ? 'σ_sphere = (p · r) / (2t)  ,  τ_max,abs = (p · r) / (4t)' : 'σ_hoop = (p · r) / t  ,  σ_axial = (p · r) / (2t)  ,  τ_max,abs = (p · r) / (2t)',
        },
      ],
      params: [
        { key: 'p', labelFa: 'فشار داخلی p', labelEn: 'Internal Pressure p', unit: 'MPa', min: 0.5, max: 6.0, step: 0.25, defaultVal: 2.0 },
        { key: 'r', labelFa: 'شعاع داخلی r', labelEn: 'Inner Radius r', unit: 'mm', min: 150, max: 800, step: 25, defaultVal: 400 },
        { key: 't', labelFa: 'ضخامت دیواره t', labelEn: 'Wall Thickness t', unit: 'mm', min: 6, max: 32, step: 2, defaultVal: 12 },
      ],
      fields: isSphere
        ? [
            {
              id: 'sigma_sph',
              labelFa: 'تنش دیواره کروی σ',
              labelEn: 'Spherical Wall Stress σ',
              unit: 'MPa',
              formulaStr: 'σ = (p · r) / (2t)',
              compute: (p) => (p.p * p.r) / (2 * p.t),
            },
            {
              id: 'tau_abs_sph',
              labelFa: 'بیشینه برش مطلق ۳بعدی τ_max,abs',
              labelEn: 'Absolute Max Shear τ_max,abs',
              unit: 'MPa',
              formulaStr: 'τ_max,abs = (p · r) / (4t)',
              compute: (p) => (p.p * p.r) / (4 * p.t),
            },
          ]
        : [
            {
              id: 'hoop',
              labelFa: 'تنش محیطی (حلقوی) σ_hoop',
              labelEn: 'Hoop Stress σ₁',
              unit: 'MPa',
              formulaStr: 'σ_hoop = (p · r) / t',
              compute: (p) => (p.p * p.r) / p.t,
            },
            {
              id: 'axial',
              labelFa: 'تنش محوری σ_axial',
              labelEn: 'Longitudinal Stress σ₂',
              unit: 'MPa',
              formulaStr: 'σ_axial = (p · r) / (2t)',
              compute: (p) => (p.p * p.r) / (2 * p.t),
            },
            {
              id: 'tau_abs_cyl',
              labelFa: 'بیشینه برش مطلق ۳بعدی τ_max,abs',
              labelEn: 'Absolute Max Shear τ_max,abs',
              unit: 'MPa',
              formulaStr: 'τ_max,abs = σ₁ / 2 = (p · r) / (2t)',
              compute: (p) => (p.p * p.r) / (2 * p.t),
            },
          ],
      checkpoints: [
        {
          qFa: isSphere ? 'نسبت دو تنش اصلی مماسی در یک مخزن کروی جدارنازک تحت فشار یکنواخت چقدر است؟' : 'در مخزن استوانه‌ای جدارنازک، نسبت تنش محیطی (حلقوی) به تنش محوری چقدر است؟',
          qEn: isSphere ? 'What is the ratio of the two tangential principal stresses of a uniformly pressurized thin sphere?' : 'In a cylindrical thin-walled pressure vessel, what is the ratio of hoop stress to longitudinal stress?',
          options: [
            { fa: '۲ برابر (σ_hoop = 2 · σ_axial)', en: '2× (σ_hoop = 2 · σ_axial)' },
            { fa: 'برابر (۱ به ۱)', en: '1× (equal)' },
            { fa: 'نصف (۰.۵ برابر)', en: '0.5× (half)' },
          ],
          answerIdx: isSphere ? 1 : 0,
          explainFa: isSphere ? 'به دلیل تقارن کروی هر دو تنش مماسی برابر pr/(2t) هستند.' : 'چون pr/t دو برابر pr/(2t) است، تنش حلقوی دو برابر تنش طولی است.',
          explainEn: isSphere ? 'By symmetry both tangential stresses equal pr/(2t).' : 'Hoop stress pr/t is twice longitudinal stress pr/(2t).',
        },
      ],
    };
  }

  if (chId === 'ch15') {
    return {
      key,
      diagram: 'combined_3d',
      problemFa: 'برای یک عضو تحت ترکیب بارگذاری محوری P، لنگر خمشی M و گشتاور پیچشی T، ابتدا تنش نرمال و برشی نقطه بحرانی و سپس تنش‌های اصلی σ₁, σ₂ و τ_max را بیابید.',
      problemEn: m.comment,
      theorySteps: [
        {
          titleFa: 'گام ۱: محاسبه تنش‌های مؤلفه‌ای در نقطه K',
          titleEn: 'Step 1: Superpose Point Stresses at K',
          bodyFa: 'تنش نرمال از جمع P/A و My/I و تنش برشی از جمع Tr/J و VQ/(It) به دست می‌آید.',
          bodyEn: 'Sum normal stresses P/A ± My/I and shear stresses Tr/J + VQ/(It) at the target point.',
          eq: 'σ_x = (P/A) + (M·r / I)  ,  τ_xy = (T·r) / J',
        },
        {
          titleFa: 'گام ۲: تبدیل تنش برای یافتن σ₁ و τ_max',
          titleEn: 'Step 2: Principal Stresses via Mohr’s Circle',
          bodyFa: 'با داشتن σ_x و τ_xy در نقطه K، تنش‌های اصلی از دایره مور استخراج می‌شوند.',
          bodyEn: 'Apply plane stress transformation with σ_y = 0 to compute σ₁, σ₂, and τ_max.',
          eq: 'σ₁,₂ = (σ_x / 2) ± √[(σ_x / 2)² + τ_xy²]',
        },
      ],
      params: [
        { key: 'P', labelFa: 'نیروی محوری P', labelEn: 'Axial Load P', unit: 'kN', min: 0, max: 120, step: 10, defaultVal: 50 },
        { key: 'M', labelFa: 'لنگر خمشی M', labelEn: 'Bending Moment M', unit: 'kN·m', min: 0.5, max: 4.0, step: 0.5, defaultVal: 1.5 },
        { key: 'T', labelFa: 'گشتاور پیچشی T', labelEn: 'Torque T', unit: 'N·m', min: 200, max: 2000, step: 100, defaultVal: 800 },
        { key: 'd', labelFa: 'قطر شفت d', labelEn: 'Shaft Dia d', unit: 'mm', min: 40, max: 90, step: 5, defaultVal: 60 },
      ],
      fields: [
        {
          id: 'sx',
          labelFa: 'تنش نرمال مرکب σ_x',
          labelEn: 'Combined Normal σ_x',
          unit: 'MPa',
          formulaStr: 'σ_x = 4P/(πd²) + 32M/(πd³)',
          compute: (p) => (4 * p.P * 1000) / (Math.PI * p.d ** 2) + (32 * p.M * 1e6) / (Math.PI * p.d ** 3),
        },
        {
          id: 'txy',
          labelFa: 'تنش برشی پیچشی τ_xy',
          labelEn: 'Torsional Shear τ_xy',
          unit: 'MPa',
          formulaStr: 'τ_xy = 16T / (πd³)',
          compute: (p) => (16 * p.T * 1000) / (Math.PI * p.d ** 3),
        },
        {
          id: 's1',
          labelFa: 'تنش اصلی ماکزیمم σ₁',
          labelEn: 'Principal Stress σ₁',
          unit: 'MPa',
          formulaStr: 'σ₁ = σ_x/2 + √[(σ_x/2)² + τ_xy²]',
          compute: (p) => {
            const sx = (4 * p.P * 1000) / (Math.PI * p.d ** 2) + (32 * p.M * 1e6) / (Math.PI * p.d ** 3);
            const txy = (16 * p.T * 1000) / (Math.PI * p.d ** 3);
            return sx / 2 + Math.sqrt((sx / 2) ** 2 + txy ** 2);
          },
        },
      ],
      checkpoints: [
        {
          qFa: 'در یک نقطه از تیر تحت خمش و برش همزمان، اگر نقطه دقیقاً در دورترین فیبر بیرونی باشد تنش برشی عرضی VQ/(It) چقدر است؟',
          qEn: 'At the extreme outer fiber of a beam under combined bending and shear, what is the transverse shear stress VQ/(It)?',
          options: [
            { fa: 'صفر (بیشینه خمش در لبه و بیشینه برش عرضی در تار خنثی است)', en: 'Zero (bending peaks at outer fiber while VQ/It peaks at neutral axis)' },
            { fa: 'بیشینه مقدار', en: 'Maximum shear stress' },
            { fa: 'برابر تنش خمشی', en: 'Equal to bending stress' },
          ],
          answerIdx: 0,
          explainFa: 'در لبه بیرونی، تنش خمشی ماکزیمم است اما تنش برشی عرضی VQ/It صفر می‌باشد.',
          explainEn: 'At outer fibers σ = Mc/I is maximum while Q = 0 so transverse shear τ = 0.',
        },
      ],
    };
  }

  // Chapter 16 (Appendices: Centroids, Moments of Inertia, Mohr's Circle of Inertia)
  const isMohrInertia = m.file.includes('m16_06');
  const isCentroidGameA = m.file.includes('m16_01');
  const isInertiaGameA = m.file.includes('m16_04');
  return {
    key,
    diagram: isMohrInertia ? 'inertia_mohr' : 'centroid_t_u',
    gameType: isCentroidGameA ? 'centroid' : isInertiaGameA ? 'inertia' : undefined,
    problemFa: isMohrInertia
      ? 'با داشتن ممان‌های اینرسی I_x, I_y و حاصل‌ضرب اینرسی I_xy، ممان‌های اینرسی اصلی I₁, I₂ و زاویه محورهای اصلی θ_p را با دایره مور اینرسی تعیین کنید.'
      : 'برای مقطع سپری (T-شکل) متشکل از بال و جان، مختصات مرکز سطح ȳ از لبه پایینی و ممان اینرسی مرکب I_x را محاسبه کنید.',
    problemEn: m.comment,
    theorySteps: [
      {
        titleFa: isMohrInertia ? 'دایره مور ممان اینرسی' : 'قضیه محورهای موازی',
        titleEn: isMohrInertia ? 'Mohr’s Circle for Area Moments' : 'Parallel-Axis Theorem',
        bodyFa: isMohrInertia
          ? 'دایره مور اینرسی از نظر ریاضی کاملاً هم‌ارز با دایره مور تنش است، کافی است I_x و I_y و I_xy را جایگزین کنید.'
          : 'ممان اینرسی هر جزء نسبت به محور مرکزسطحی کل برابر جمع ممان ذاتی آن و حاصل‌ضرب مساحت در مربع فاصله است.',
        bodyEn: isMohrInertia
          ? 'Mohr’s circle for area moments is mathematically identical to plane stress transformation using I_x, I_y, and I_xy.'
          : 'Total centroidal moment of inertia sums each sub-shape’s intrinsic Ī_i plus A_i·d_i².',
        eq: isMohrInertia ? 'I₁,₂ = (I_x+I_y)/2 ± √[((I_x-I_y)/2)² + I_xy²]' : 'ȳ = Σ(ỹ_i·A_i)/ΣA_i  ,  I_x = Σ(Ī_i + A_i·d_i²)',
      },
    ],
    params: isMohrInertia
      ? [
          { key: 'Ix', labelFa: 'ممان اینرسی I_x', labelEn: 'Moment I_x', unit: '×10⁶ mm⁴', min: 10, max: 120, step: 5, defaultVal: 60 },
          { key: 'Iy', labelFa: 'ممان اینرسی I_y', labelEn: 'Moment I_y', unit: '×10⁶ mm⁴', min: 10, max: 120, step: 5, defaultVal: 20 },
          { key: 'Ixy', labelFa: 'حاصل‌ضرب اینرسی I_xy', labelEn: 'Product I_xy', unit: '×10⁶ mm⁴', min: -40, max: 40, step: 5, defaultVal: 15 },
        ]
      : [
          { key: 'bf', labelFa: 'عرض بال b_f', labelEn: 'Flange Width b_f', unit: 'mm', min: 80, max: 200, step: 10, defaultVal: 120 },
          { key: 'tf', labelFa: 'ضخامت بال t_f', labelEn: 'Flange Thick t_f', unit: 'mm', min: 10, max: 35, step: 5, defaultVal: 20 },
          { key: 'hw', labelFa: 'ارتفاع جان h_w', labelEn: 'Web Height h_w', unit: 'mm', min: 80, max: 200, step: 10, defaultVal: 120 },
        ],
    fields: isMohrInertia
      ? [
          {
            id: 'I1',
            labelFa: 'ممان اینرسی اصلی ماکزیمم I₁',
            labelEn: 'Max Principal I₁',
            unit: '×10⁶ mm⁴',
            formulaStr: 'I₁ = (Ix+Iy)/2 + √[((Ix-Iy)/2)² + Ixy²]',
            compute: (p) => (p.Ix + p.Iy) / 2 + Math.sqrt(((p.Ix - p.Iy) / 2) ** 2 + p.Ixy ** 2),
          },
          {
            id: 'I2',
            labelFa: 'ممان اینرسی اصلی مینیمم I₂',
            labelEn: 'Min Principal I₂',
            unit: '×10⁶ mm⁴',
            formulaStr: 'I₂ = (Ix+Iy)/2 - √[((Ix-Iy)/2)² + Ixy²]',
            compute: (p) => (p.Ix + p.Iy) / 2 - Math.sqrt(((p.Ix - p.Iy) / 2) ** 2 + p.Ixy ** 2),
          },
        ]
      : [
          {
            id: 'ybar',
            labelFa: 'مرکز سطح از پایین ȳ (t_w=20mm)',
            labelEn: 'Centroid ȳ from Bottom',
            unit: 'mm',
            formulaStr: 'ȳ = (A_f·y_f + A_w·y_w) / (A_f + A_w)',
            compute: (p) => {
              const tw = 20;
              const Af = p.bf * p.tf;
              const Aw = tw * p.hw;
              return (Af * (p.hw + p.tf / 2) + Aw * (p.hw / 2)) / (Af + Aw);
            },
          },
          {
            id: 'Ix',
            labelFa: 'ممان اینرسی کل I_x',
            labelEn: 'Centroidal I_x',
            unit: '×10⁶ mm⁴',
            formulaStr: 'I_x = Σ(bh³/12 + Ad²)',
            compute: (p) => {
              const tw = 20;
              const Af = p.bf * p.tf;
              const Aw = tw * p.hw;
              const yf = p.hw + p.tf / 2;
              const yw = p.hw / 2;
              const yb = (Af * yf + Aw * yw) / (Af + Aw);
              const If = (p.bf * p.tf ** 3) / 12 + Af * (yf - yb) ** 2;
              const Iw = (tw * p.hw ** 3) / 12 + Aw * (yw - yb) ** 2;
              return (If + Iw) / 1e6;
            },
          },
        ],
    checkpoints: [
      {
        qFa: 'اگر مقطعی حداقل یک محور تقارن داشته باشد، حاصل‌ضرب اینرسی (I_xy) حول محورهای مرکزسطحی متقارن چقدر است؟',
        qEn: 'If a cross-section has at least one axis of symmetry, what is its product of inertia I_xy?',
        options: [
          { fa: 'صفر (I_xy = 0)', en: 'Zero (I_xy = 0)' },
          { fa: 'برابر I_x + I_y', en: 'Equal to I_x + I_y' },
          { fa: 'همواره منفی است', en: 'Always negative' },
        ],
        answerIdx: 0,
        explainFa: 'در هر مقطع دارای محور تقارن، به ازای هر جزء +x جزء متقارن −x وجود دارد؛ لذا ∫xy dA = 0 می‌شود.',
        explainEn: 'Symmetric pairs (+x,y) and (−x,y) cancel in ∫xy dA = 0.',
      },
    ],
  };
}

function withSectionProfile(spec: NativeModuleSpec): NativeModuleSpec {
  const shape = profileFor(spec.key);
  if (shape === 'rect') return spec;
  const solve = (p: Record<string, number>) => sectionProfile(p, shape);
  const shear = spec.diagram === 'transverse_shear';
  return {
    ...spec,
    params: [
      ...spec.params.map(param => param.key === 'b' ? { ...param, labelFa: 'عرض بال b', labelEn: 'Flange width b' } : param),
      { key: 'tf', labelFa: 'ضخامت بال', labelEn: 'Flange thickness', unit: 'mm', min: 8, max: 24, step: 2, defaultVal: 16 },
      { key: 'tw', labelFa: 'ضخامت جان', labelEn: 'Web thickness', unit: 'mm', min: 6, max: 18, step: 2, defaultVal: 10 },
    ],
    fields: shear ? [
      { ...spec.fields[0], formulaStr: 'τ_avg = V / A', compute: p => p.V * 1000 / solve(p).area },
      { ...spec.fields[1], labelFa: 'بیشینه تنش برشی عرضی', formulaStr: 'τ_max = max(VQ / (I_x · t))', compute: p => p.V * 1000 * solve(p).peakShear },
    ] : [
      { ...spec.fields[0], formulaStr: 'I_x = Σ(I_i + A_i · d_i²)', compute: p => solve(p).I / 1e6 },
      { ...spec.fields[1], formulaStr: '|σ|max = M · c_max / I_x', compute: p => {
        const { c, I } = solve(p);
        return p.M * 1e6 * c / I;
      } },
    ],
  };
}

// Build complete map of all 164 modules once
export const MODULE_SPECS: Record<string, NativeModuleSpec> = {};
(mecmoviesRaw as { chapters: RawChapter[] }).chapters.forEach((ch) => {
  ch.movies.forEach((m, idx) => {
    const spec = buildSpecForModule(ch.id, m, idx);
    MODULE_SPECS[spec.key] = withSectionProfile(spec);
  });
});

export function getModuleSpec(key: string): NativeModuleSpec {
  return MODULE_SPECS[key] || Object.values(MODULE_SPECS)[0];
}
