import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Box,
  Calculator,
  CheckCircle2,
  Compass,
  Layers,
  ListChecks,
  ShieldAlert,
  Sigma,
  SlidersHorizontal,
  Wrench,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { TextbookMath, RichMathText, SvgSymText } from '../lesson/TextbookMath';
import { ViewportSection } from '../ui/ViewportSection';
import { UniversityFilterStrip, UniversityPageHeader, UniversityTabBar } from '../ui/UniversityUiPrimitives';
import { UniversityGlassTabs } from '../university-glass';
import { ReaderModeToggleButton } from '../reader/ReaderModeToggleButton';
const Advanced3DViewer = lazy(() =>
  import('../animations/Advanced3DViewer').then((m) => ({ default: m.Advanced3DViewer }))
);
const Frame2DAnalyzer = lazy(() =>
  import('../structural/Frame2DAnalyzer').then((m) => ({ default: m.Frame2DAnalyzer }))
);
import {
  CastiglianoEnergyAnimator,
  CompositeAnisotropyAnimator,
  CurvedBeamExplorer,
  ElasticFoundationExplorer,
  FatigueSNExplorer,
  InelasticBucklingExplorer,
  PlateBucklingExplorer,
  ShearCenterTwistAnimator,
  StressConcentrationAnimator,
  ThickCylinderExplorer,
  TorsionContactExplorer,
  UnsymBendingAnimator,
} from '../animations/AdvancedTopicAnimations';
import { ADVANCED_TOPICS_GUIDES } from '../../data/chapters/advanced_topics_data';
import {
  computeEulerJohnsonStress,
  computeFailureCriteria,
  computeFractureLEFM,
  computeHoleKt,
  computeLTBMoment,
  computeSecantColumn,
  evaluateBucklingModeShape,
} from '../../lib/mechanics/advanced_mechanics_math';

export type AdvancedTopicCategory =
  | 'stability'
  | 'failure'
  | 'energy_bending'
  | 'elasticity_fem';

export interface AdvancedTopicSpec {
  id: string;
  num: string;
  category: AdvancedTopicCategory;
  titleFa: string;
  titleEn: string;
  prereqFa: string;
  prereqEn: string;
  summaryFa: string;
  summaryEn: string;
  assumptionsFa: string;
  assumptionsEn: string;
  equations: string[];
  refs: string;
  interactiveKind:
    | 'buckling'
    | 'energy'
    | 'failure_theories'
    | 'kt'
    | 'fatigue'
    | 'fracture'
    | 'composite'
    | 'shear_center'
    | 'fem'
    | 'unsym_bend'
    | 'curved_beam'
    | 'thick_cylinder'
    | 'elastic_foundation'
    | 'ltb_plate'
    | 'inelastic_buckling'
    | 'torsion_contact';
}

export const ADVANCED_TOPICS: AdvancedTopicSpec[] = [
  {
    id: 'buckling_columns',
    num: '01',
    category: 'stability',
    titleFa: 'کمانش ستون‌ها (تحلیل اویلر و نواحی لاغری)',
    titleEn: 'Buckling of Columns (Euler Instability & Slenderness Regimes)',
    prereqFa: 'فصل‌های ۱، ۵، ۸ و پیوست A (ممان اینرسی حداقل $I_{\\min}$)',
    prereqEn: 'Chapters 1, 5, 8 & Appendix A (Min Moment of Inertia $I_{\\min}$)',
    summaryFa:
      'در اعضای فشاری لاغر، پیش از رسیدن تنش محوری به تنش تسلیم، تعادل خنثی ناپایدار شده و ستون حول محور ضعیف (حداقل $I$) دچار خمیدگی جانبی ناگهانی می‌شود.',
    summaryEn:
      'Slender compression members lose lateral bending stability prior to material yielding, buckling abruptly about the weak principal axis (minimum $I$).',
    assumptionsFa: 'ستون کاملاً مستقیم، بار محوری بدون برون‌محوری، رفتار خطی الاستیک ($\\sigma_{\\text{cr}} \\le \\sigma_{\\text{PL}}$).',
    assumptionsEn: 'Perfectly straight column, concentric axial load, linear elastic response ($\\sigma_{\\text{cr}} \\le \\sigma_{\\text{PL}}$).',
    equations: [
      'P_{\\text{cr}} = \\dfrac{\\pi^2 E\\,I_{\\min}}{(K\\,L)^2}',
      '\\sigma_{\\text{cr}} = \\dfrac{\\pi^2 E}{(K\\,L / r_{\\min})^2} \\le \\sigma_{\\text{PL}}',
    ],
    refs: 'Beer & Johnston (Mechanics of Materials, Ch. 10) · Hibbeler (Ch. 13) · MIT OCW 2.001',
    interactiveKind: 'buckling',
  },
  {
    id: 'energy_methods',
    num: '02',
    category: 'energy_bending',
    titleFa: 'روش‌های انرژی (انرژی کرنشی و کار مجازی)',
    titleEn: 'Energy Methods (Elastic Strain Energy & Virtual Work)',
    prereqFa: 'فصل‌های ۳، ۵، ۶ و ۸',
    prereqEn: 'Chapters 3, 5, 6 & 8',
    summaryFa:
      'محاسبه تغییرشکل‌ها از طریق برابر نهادن کار نیروهای خارجی ($W_e$) با انرژی کرنشی ذخیره‌شده داخلی ($U$) در کشش محوری، پیچش، خمش و برش.',
    summaryEn:
      'Determine structural deflections by equating external work ($W_e$) to total internal elastic strain energy ($U$) integrated across axial, torsional, bending, and shear modes.',
    assumptionsFa: 'رفتار خطی الاستیک بدون تلفات حرارتی یا پلاستیک؛ بارگذاری شبه‌استاتیکی.',
    assumptionsEn: 'Linearly elastic conservative system with quasi-static loading.',
    equations: [
      'U = \\int_0^L \\dfrac{N^2}{2 E A}\\,dx + \\int_0^L \\dfrac{T^2}{2 G J}\\,dx + \\int_0^L \\dfrac{M^2}{2 E I}\\,dx',
      'W_e = \\dfrac{1}{2} P\\,\\Delta = U',
    ],
    refs: 'Hibbeler (Ch. 14) · Philpot Mechanics of Materials · MIT OCW 2.002',
    interactiveKind: 'energy',
  },
  {
    id: 'castigliano',
    num: '03',
    category: 'energy_bending',
    titleFa: 'قضیه کاستیلیانو (دومین قضیه انرژی)',
    titleEn: "Castigliano's Second Theorem",
    prereqFa: 'روش‌های انرژی + دیاگرام لنگر $M(x)$ (فصل ۷ و ۱۰)',
    prereqEn: 'Energy Methods + Internal Force/Moment Equations $M(x)$',
    summaryFa:
      'مشتق جزئی انرژی کرنشی کل $U$ نسبت به یک بار متمرکز $P_i$ برابر تغییرمکان نقطه اثر در راستای همان بار است (و نسبت به لنگر متمرکز $M_j$ برابر چرخش همان نقطه).',
    summaryEn:
      'The partial derivative of total strain energy $U$ with respect to a point load $P_i$ yields the deflection at that load point along its line of action.',
    assumptionsFa: 'ماده باید از قانون هوک پیروی کند (انرژی کرنشی مساوی انرژی مکمل $U = U^*$) و تکیه‌گاه‌ها صلب باشند.',
    assumptionsEn: 'Linear elastic material ($U = U^*$) with rigid supports and small displacements.',
    equations: [
      '\\delta_i = \\dfrac{\\partial U}{\\partial P_i} = \\int_0^L \\dfrac{M(x)}{E I}\\dfrac{\\partial M(x)}{\\partial P_i}\\,dx + \\sum \\dfrac{N_k L_k}{E_k A_k}\\dfrac{\\partial N_k}{\\partial P_i}',
      '\\theta_j = \\dfrac{\\partial U}{\\partial M_j}',
    ],
    refs: 'Hibbeler (Ch. 14) · Beer & Johnston (Energy Methods)',
    interactiveKind: 'energy',
  },
  {
    id: 'stress_concentration',
    num: '04',
    category: 'failure',
    titleFa: 'ضریب تمرکز تنش هندسی ($K_t$)',
    titleEn: 'Stress Concentration Factors ($K_t$)',
    prereqFa: 'فصل ۱، ۶ و ۸',
    prereqEn: 'Chapters 1, 6 & 8',
    summaryFa:
      'ناپیوستگی‌های هندسی مانند سوراخ دایره‌ای، پله شفت و شیار باعث جهش موضعی تنش ماکزیمم نسبت به تنش اسمی مقطع خالص می‌شوند: $\\sigma_{\\max} = K_t \\cdot \\sigma_{\\text{nom}}$.',
    summaryEn:
      'Geometric discontinuities (holes, fillets, grooves) amplify peak local stress above nominal net-section stress via $\\sigma_{\\max} = K_t \\cdot \\sigma_{\\text{nom}}$.',
    assumptionsFa: 'ضرایب $K_t$ خطی الاستیک هستند؛ در مواد شکل‌پذیر تحت بار استاتیکی تسلیم موضعی اثر آن را تعدیل می‌کند، اما در بارگذاری خستگی یا مواد ترد حیاتی است.',
    assumptionsEn: 'Elastic $K_t$ applies directly to brittle materials and fatigue; ductile static yielding redistributes local peaks.',
    equations: [
      '\\sigma_{\\max} = K_t\\,\\sigma_{\\text{nom}} \\;,\\quad \\sigma_{\\text{nom}} = \\dfrac{P}{(w - d)\\,t}',
      'K_t \\approx 3.0 - 3.13\\left(\\dfrac{d}{w}\\right) + 3.66\\left(\\dfrac{d}{w}\\right)^2 - 1.53\\left(\\dfrac{d}{w}\\right)^3 \\;(\\text{Finite Strip Hole})',
    ],
    refs: "Peterson's Stress Concentration Factors · Beer & Johnston (Ch. 2/4/5) · Hibbeler",
    interactiveKind: 'kt',
  },
  {
    id: 'fatigue_sn',
    num: '05',
    category: 'failure',
    titleFa: 'خستگی و حد دوام (منحنی $S\\text{–}N$ و گودمن)',
    titleEn: 'Fatigue Loading, $S\\text{–}N$ Life & Goodman Criteria',
    prereqFa: 'فصل ۳، ۴ و تمرکز تنش $K_t$',
    prereqEn: 'Chapters 3, 4 & Stress Concentration $K_t$',
    summaryFa:
      'تنش‌های متناوب چرخه‌ای بسیار پایین‌تر از تنش تسلیم می‌توانند پس از میلیون‌ها چرخه با جوانه‌زنی و رشد ترک موجب شکست ناگهانی شوند.',
    summaryEn:
      'Cyclic stresses well below yield strength can nucleate and propagate microcracks to sudden fatigue failure over $N$ load cycles.',
    assumptionsFa: 'دمای محیط، بدون خوردگی شدید؛ برای فولادها معمولاً زانو در $N \\approx 10^6$ چرخه (حد دوام $S_e$) مشاهده می‌شود ولی آلومینیوم حد دوام افقی ندارد.',
    assumptionsEn: 'Ferrous alloys often show an endurance knee near $10^6$ cycles; aluminum alloys lack a horizontal endurance asymptote.',
    equations: [
      'S_f(N) = a\\,N^b \\;,\\quad \\sigma_a = \\dfrac{\\sigma_{\\max}-\\sigma_{\\min}}{2} \\;,\\quad \\sigma_m = \\dfrac{\\sigma_{\\max}+\\sigma_{\\min}}{2}',
      '\\dfrac{\\sigma_a}{S_e} + \\dfrac{\\sigma_m}{S_u} = \\dfrac{1}{n} \\;(\\text{Modified Goodman})',
    ],
    refs: "Shigley's Mechanical Engineering Design · Beer & Johnston · MIT OCW 2.002",
    interactiveKind: 'fatigue',
  },
  {
    id: 'fracture_mechanics',
    num: '06',
    category: 'failure',
    titleFa: 'مکانیک شکست خطی الاستیک (ضریب شدت تنش $K_I$)',
    titleEn: 'Linear Elastic Fracture Mechanics (Stress Intensity $K_I$)',
    prereqFa: 'فصل ۱، ۳ و ۱۲',
    prereqEn: 'Chapters 1, 3 & 12',
    summaryFa:
      'پیش‌بینی رشد ناپایدار ترک موجود با مقایسه ضریب شدت تنش مد $I$ (بازشدگی ترک) با چقرمگی شکست ذاتی ماده ($K_{Ic}$).',
    summaryEn:
      'Predicts sudden crack propagation when Mode-$I$ stress intensity factor $K_I$ reaches critical fracture toughness $K_{Ic}$.',
    assumptionsFa: 'پلاستیسیته نوک ترک کوچک در برابر طول ترک و ابعاد قطعه (شرایط کرنش صفحه‌ای LEFM).',
    assumptionsEn: 'Small-scale yielding near crack tip under plane-strain LEFM conditions.',
    equations: [
      'K_I = Y\\,\\sigma\\,\\sqrt{\\pi\\,a} \\le K_{Ic}',
      'a_c = \\dfrac{1}{\\pi}\\left(\\dfrac{K_{Ic}}{Y\\,\\sigma}\\right)^2',
    ],
    refs: 'Anderson Fracture Mechanics · MIT OCW 2.002 · Hibbeler',
    interactiveKind: 'fracture',
  },
  {
    id: 'failure_theories',
    num: '07',
    category: 'failure',
    titleFa: 'تئوری‌های گسیختگی و تسلیم (فون‌میسز، ترسکا، رانکین و موهر–کولمب)',
    titleEn: 'Yield & Failure Theories (von Mises, Tresca, Rankine & Mohr–Coulomb)',
    prereqFa: 'فصل ۴، ۱۲ و ۱۵ (تنش‌های اصلی $\\sigma_1, \\sigma_2$)',
    prereqEn: 'Chapters 4, 12 & 15 (Principal Stresses $\\sigma_1, \\sigma_2$)',
    summaryFa:
      'برای حالت‌های تنش دوبعدی و سه‌بعدی، معیارهای تسلیم (ترسکا و فون‌میسز برای مواد شکل‌پذیر؛ رانکین و موهر–کولمب برای مواد ترد با مقاومت فشاری بالاتر) ایمنی قطعه را تعیین می‌کنند.',
    summaryEn:
      'Combines principal stresses into equivalent failure envelopes: Tresca & von Mises for ductile metals; Rankine & asymmetric Mohr–Coulomb for brittle solids.',
    assumptionsFa: 'مواد همسانگرد؛ در ترسکا و فون‌میسز استحکام کششی و فشاری یکسان است اما موهر–کولمب نامتقارن ($\\sigma_{uc} > \\sigma_{ut}$) است.',
    assumptionsEn: 'Isotropic solids; ductile criteria assume symmetric yield while Brittle Mohr–Coulomb accounts for $\\sigma_{uc} > \\sigma_{ut}$.',
    equations: [
      '\\sigma_{\\text{vM}} = \\sqrt{\\sigma_1^2 - \\sigma_1\\sigma_2 + \\sigma_2^2} \\le \\frac{\\sigma_Y}{FS} \\;,\\quad \\max(|\\sigma_1|,|\\sigma_2|,|\\sigma_1-\\sigma_2|) \\le \\frac{\\sigma_Y}{FS}',
      '\\dfrac{\\sigma_1}{\\sigma_{ut}} - \\dfrac{\\sigma_2}{\\sigma_{uc}} \\le \\dfrac{1}{FS} \\;(\\text{Brittle Mohr–Coulomb, Q-IV})',
    ],
    refs: 'Beer & Johnston (Ch. 7) · Philpot Mechanics of Materials · Hibbeler (Ch. 10)',
    interactiveKind: 'failure_theories',
  },
  {
    id: 'composite_materials',
    num: '08',
    category: 'elasticity_fem',
    titleFa: 'مکانیک مواد کامپوزیت و لمینت‌های الیاف‌تقویت‌شده',
    titleEn: 'Mechanics of Composite Materials & Anisotropic Laminae',
    prereqFa: 'فصل ۳، ۵ و ۸ (تیر مرکب)',
    prereqEn: 'Chapters 3, 5 & 8 (Composite Beams)',
    summaryFa:
      'مدل‌سازی مدول طولی و عرضی لایه‌های ارتوتروپیک (قانون مخلوط‌ها) و تبدیل سختی لایه‌های زاویه‌دار در لمینت‌ها.',
    summaryEn:
      'Models longitudinal/transverse stiffness of fiber-reinforced orthotropic laminae (Rule of Mixtures) and off-axis stiffness transformations.',
    assumptionsFa: 'چسبندگی کامل بین الیاف و ماتریس، کرنش یکسان ایزو-استرین در بارگذاری طولی.',
    assumptionsEn: 'Perfect fiber-matrix bonding; iso-strain assumption along fiber direction.',
    equations: [
      'E_1 = E_f V_f + E_m V_m \\;,\\quad \\dfrac{1}{E_2} = \\dfrac{V_f}{E_f} + \\dfrac{V_m}{E_m}',
    ],
    refs: 'Jones Mechanics of Composite Materials · MIT OCW',
    interactiveKind: 'composite',
  },
  {
    id: 'shear_center',
    num: '09',
    category: 'energy_bending',
    titleFa: 'مرکز برش در مقاطع جدارنازک باز (Shear Center)',
    titleEn: 'Shear Center of Thin-Walled Open Sections',
    prereqFa: 'فصل ۹ (شار برشی $q = VQ/I$)',
    prereqEn: 'Chapter 9 (Shear Flow $q = VQ/I$)',
    summaryFa:
      'در مقاطع غیرمتقارن باز مانند ناودانی C یا نبشی، اعمال برش از مرکز سطح باعث پیچش هم‌زمان می‌شود؛ خط عمل بار باید از نقطه «مرکز برش $e$» عبور کند تا خمش بدون پیچش رخ دهد.',
    summaryEn:
      'In open sections lacking dual symmetry (e.g., C-channels), transverse shear must pass through the shear center $e$ to produce pure bending without twisting.',
    assumptionsFa: 'ضخامت جداره بسیار کوچک‌تر از ابعاد مقطع (تغییرات ضخامتی شار برشی ناچیز).',
    assumptionsEn: 'Thin-walled open profile where shear flow integrates along wall midlines.',
    equations: [
      'q(s) = \\dfrac{V\\,Q(s)}{I_x} \\;,\\quad e = \\dfrac{b^2 h^2 t}{4 I_x} \\approx \\dfrac{3 b^2}{6 b + h} \\;(\\text{Channel})',
    ],
    refs: 'Beer & Johnston (Ch. 6) · Hibbeler (Ch. 7)',
    interactiveKind: 'shear_center',
  },
  {
    id: 'fem_basics',
    num: '10',
    category: 'elasticity_fem',
    titleFa: 'مبانی روش اجزای محدود (المان خرپایی $1\\text{D}$ و ماتریس سختی)',
    titleEn: 'Finite Element Method (FEM) Basics — $1\\text{D}$ Bar & Beam Elements',
    prereqFa: 'فصل ۵ و ۱۱ (مجهولات نامعین)',
    prereqEn: 'Chapters 5 & 11',
    summaryFa:
      'گسسته‌سازی سازه‌های پیوسته به گره‌ها و المان‌ها، مونتاژ ماتریس سختی سراسری $[K]\\{u\\}=\\{F\\}$ و اعمال شرایط مرزی برای حل سازه‌های نامعین پیچیده.',
    summaryEn:
      'Discretizes continuous bodies into elements, assembles global stiffness $[K]\\{u\\}=\\{F\\}$, and enforces boundary conditions to solve indeterminate structures.',
    assumptionsFa: 'جابجایی‌های کوچک خطی، تابع شکل خطی برای المان خرپا و هرمیتی درجه‌سه برای المان تیر.',
    assumptionsEn: 'Small linear displacements with piecewise polynomial interpolation.',
    equations: [
      '[k]^{(e)} = \\dfrac{E A}{L}\\begin{bmatrix} 1 & -1 \\\\ -1 & 1 \\end{bmatrix} \\;,\\quad [K]\\{u\\} = \\{F\\}',
    ],
    refs: 'Logan A First Course in Finite Element Method · MIT OCW 2.002',
    interactiveKind: 'fem',
  },
  {
    id: 'unsymmetrical_bending',
    num: '11',
    category: 'energy_bending',
    titleFa: 'خمش نامتقارن و خمش دو محوره ($M_y, M_z$ با $I_{yz} \\neq 0$)',
    titleEn: 'Unsymmetrical & Biaxial Bending ($M_y, M_z$)',
    prereqFa: 'فصل ۸ و پیوست A (ممان‌های اینرسی اصلی)',
    prereqEn: 'Chapter 8 & Appendix A (Principal Moments of Inertia)',
    summaryFa:
      'وقتی صفحه بارگذاری با محورهای اصلی اینرسی منطبق نیست، محور خنثی نسبت به بردار لنگر کج می‌شود و باید لنگر به دو محور اصلی تجزیه شود.',
    summaryEn:
      'When bending moments do not align with principal centroidal axes, decompose $M$ along principal axes $(u, v)$ where $I_{uv} = 0$; the neutral axis tilts relative to $M$.',
    assumptionsFa: 'مقطع صلب، فرض باقی‌ماندن صفحات مقطع به‌صورت تخت (برنولی-اویلر)، بدون کمانش جانبی-پیچشی.',
    assumptionsEn: 'Plane sections remain plane; lateral-torsional buckling excluded.',
    equations: [
      '\\sigma(y, z) = -\\dfrac{M_z\\,y}{I_z} + \\dfrac{M_y\\,z}{I_y} \\;\\;(\\text{Principal Axes}) \\;,\\quad \\tan\\beta = \\dfrac{I_z}{I_y}\\tan\\theta',
    ],
    refs: 'Beer & Johnston (Ch. 4) · Hibbeler (Ch. 6)',
    interactiveKind: 'unsym_bend',
  },
  {
    id: 'elastic_stability',
    num: '12',
    category: 'stability',
    titleFa: 'پایداری الاستیک، فرمول سکانت و کمانش برون‌محور',
    titleEn: 'Elastic Stability, Eccentric Loading & Secant Formula',
    prereqFa: 'کمانش اویلر + بارگذاری ترکیبی (فصل ۱۵)',
    prereqEn: 'Column Buckling + Combined Loading',
    summaryFa:
      'بررسی تأثیر برون‌محوری اولیه $e$ یا انحنای اولیه در ستون‌ها؛ با افزایش بار $P$، خیز میانی به‌صورت غیرخطی رشد کرده و پیش از رسیدن به بار اویلر ممکن است تسلیم رخ دهد.',
    summaryEn:
      'Accounts for load eccentricity $e$ or initial imperfection using non-linear second-order equilibrium, yielding the Secant Formula for peak compressive stress.',
    assumptionsFa: 'برون‌محوری شناخته‌شده $e$، خیز غیرخطی اما مصالح خطی الاستیک تا رسیدن به $\\sigma_Y$.',
    assumptionsEn: 'Second-order $P\\text{–}\\delta$ geometry with linear material up to yield onset.',
    equations: [
      '\\sigma_{\\max} = \\dfrac{P}{A}\\left[1 + \\dfrac{e\\,c}{r^2}\\sec\\left(\\dfrac{L_e}{2r}\\sqrt{\\dfrac{P}{E A}}\\right)\\right]',
      '\\delta_{\\max} = e\\left[\\sec\\left(\\dfrac{L_e}{2r}\\sqrt{\\dfrac{P}{E A}}\\right) - 1\\right]',
    ],
    refs: 'Hibbeler (Ch. 13) · Timoshenko Theory of Elastic Stability',
    interactiveKind: 'buckling',
  },
  {
    id: 'curved_beams',
    num: '13',
    category: 'energy_bending',
    titleFa: 'تیرهای منحنی (تئوری وینکلر–باخ و توزیع هذلولوی تنش)',
    titleEn: 'Curved Beams (Winkler–Bach Hyperbolic Flexure Theory)',
    prereqFa: 'خمش خالص (فصل ۸) و انتگرال‌گیری هندسی',
    prereqEn: 'Pure Bending (Ch. 8) & Section Integration',
    summaryFa:
      'در تیرهای با انحنای زیاد مانند قلاب جرثقیل، قاب C-شکل و قوس‌های عمیق، محور خنثی به سمت مرکز انحنا جابه‌جا شده و تنش در الیاف داخلی به‌شدت بیشتر از فرمول تیر مستقیم ($My/I$) می‌شود.',
    summaryEn:
      'In strongly curved members (crane hooks, C-frames, deep arches), the neutral axis shifts inward toward the center of curvature, causing a hyperbolic stress peak on the inner fiber.',
    assumptionsFa: 'مقاطع تخت پیش از خمش همچنان تخت می‌مانند، ماده خطی الاستیک و بار در صفحه تقارن است.',
    assumptionsEn: 'Plane radial sections remain plane; linear elastic material with symmetric plane loading.',
    equations: [
      'R = \\dfrac{A}{\\int_A \\frac{dA}{r}} \\;,\\quad e = \\bar{r} - R \\;,\\quad \\sigma_\\theta = \\dfrac{M\\,(R - r)}{A\\,e\\,r}',
    ],
    refs: 'Boresi & Schmidt (Advanced Mechanics of Materials, Ch. 9) · Ugural & Fenster',
    interactiveKind: 'curved_beam',
  },
  {
    id: 'thick_walled_cylinders',
    num: '14',
    category: 'elasticity_fem',
    titleFa: 'استوانه‌های جدارضخیم و اتصالات پرسی (معادلات لامه)',
    titleEn: 'Thick-Walled Cylinders & Shrink Fits (Lamé Equations)',
    prereqFa: 'مخازن جدارنازک، قانون هوک سه‌بعدی و معادلات تعادل قطبی',
    prereqEn: 'Thin Pressure Vessels, 3D Hooke Law & Polar Equilibrium',
    summaryFa:
      'هنگامی که نسبت شعاع به ضخامت $r_i/t < 10$ است، تنش شعاعی دیگر ناچیز نبوده و تنش محیطی در طول ضخامت غیریکنواخت می‌شود؛ معادلات لامه توزیع دقیق $\\sigma_\\theta(r)$ و $\\sigma_r(r)$ را می‌دهند.',
    summaryEn:
      'When $r_i/t < 10$, radial stress is non-negligible and hoop stress varies strongly through the wall; Lamé equations give exact axisymmetric stresses for pressure vessels and shrink fits.',
    assumptionsFa: 'تقارن محوری، طول بلند (کرنش صفحه‌ای یا تنش محوری ثابت)، ماده همسانگرد خطی الاستیک.',
    assumptionsEn: 'Axisymmetric geometry, isotropic linear elastic response away from end caps.',
    equations: [
      '\\sigma_r(r) = A - \\dfrac{B}{r^2} \\;,\\quad \\sigma_\\theta(r) = A + \\dfrac{B}{r^2}',
      'A = \\dfrac{p_i r_i^2 - p_o r_o^2}{r_o^2 - r_i^2} \\;,\\quad B = \\dfrac{(p_i - p_o) r_i^2 r_o^2}{r_o^2 - r_i^2}',
    ],
    refs: 'Boresi & Schmidt (Ch. 11) · Timoshenko & Goodier · Ugural & Fenster',
    interactiveKind: 'thick_cylinder',
  },
  {
    id: 'elastic_foundation',
    num: '15',
    category: 'elasticity_fem',
    titleFa: 'تیرها روی بستر الاستیک وینکلر (پی‌های نواری و خطوط ریلی)',
    titleEn: 'Beams on Winkler Elastic Foundations (Strip Footings & Rails)',
    prereqFa: 'معادله دیفرانسیل خط الاستیک تیر (فصل ۱۰) و ODE مرتبه چهارم',
    prereqEn: 'Euler–Bernoulli Beam Equation (Ch. 10) & 4th-Order ODEs',
    summaryFa:
      'تحلیل تیرها و پی‌های پیوسته‌ای که بر روی بستر خاک فنری با عکس‌العمل موضعی $q(x)=k\\,w(x)$ تکیه دارند؛ پاسخ به‌صورت موج میراشونده با طول مشخصه $1/\\beta$ است.',
    summaryEn:
      'Models continuous beams and strip foundations supported on Winkler soil springs $q(x)=k\\,w(x)$, yielding exponentially damped harmonic deflection and moment waves.',
    assumptionsFa: 'مدل بستر وینکلر (فنرهای مستقل بدون برش بین‌لایه‌ای در خاک) و تماس دائمی تیر با بستر.',
    assumptionsEn: 'Independent linear Winkler springs without soil shear coupling; continuous contact.',
    equations: [
      'E I \\dfrac{d^4 w}{dx^4} + k\\,w = p(x) \\;,\\quad \\beta = \\sqrt[4]{\\dfrac{k}{4 E I}}',
      'w_{\\max} = \\dfrac{P\\,\\beta}{2 k} \\;,\\quad M_{\\max} = \\dfrac{P}{4\\beta} \\;(\\text{Infinite Beam})',
    ],
    refs: 'Hetényi (Beams on Elastic Foundation) · Boresi & Schmidt (Ch. 10)',
    interactiveKind: 'elastic_foundation',
  },
  {
    id: 'ltb_plate_buckling',
    num: '16',
    category: 'stability',
    titleFa: 'کمانش جانبی–پیچشی تیرها (LTB) و کمانش موضعی ورق‌ها',
    titleEn: 'Lateral-Torsional Buckling (LTB) & Timoshenko Plate Buckling',
    prereqFa: 'کمانش اویلر، پیچش مقاطع باز (سنت‌ونان و تابیدگی $C_w$) و خمش',
    prereqEn: 'Euler Buckling, Open-Section Torsion ($J, C_w$) & Bending',
    summaryFa:
      'در تیرهای I-شکل مهارنشده، بال فشاری تمایل به کمانش جانبی داشته و کل مقطع هم‌زمان دچار خیز جانبی و پیچش می‌شود؛ در جداره‌های نازک نیز کمانش موضعی ورق با ضریب تیموشنکو $k_c$ رخ می‌دهد.',
    summaryEn:
      'Unbraced I-beams fail by coupled lateral sway and twist (LTB) before plastic yielding; slender webs and flanges buckle locally into sinusoidal half-waves governed by Timoshenko $k_c$.',
    assumptionsFa: 'تکیه‌گاه‌های چنگالی در دو انتها (ممانعت از پیچش و جابه‌جایی جانبی با آزادی تابیدگی)؛ ورق الاستیک همسانگرد.',
    assumptionsEn: 'Forked end supports preventing twist/sway while allowing warping; elastic isotropic plate.',
    equations: [
      'M_{\\text{cr}} = C_b \\dfrac{\\pi}{L_b}\\sqrt{E I_y G J + \\left(\\dfrac{\\pi E}{L_b}\\right)^2 I_y C_w}',
      '\\sigma_{\\text{cr,plate}} = \\dfrac{k_c \\pi^2 E}{12(1-\\nu^2)(b/t)^2} \\;,\\quad k_c = \\left(\\dfrac{m b}{a} + \\dfrac{a}{m b}\\right)^2',
    ],
    refs: 'Timoshenko & Gere (Theory of Elastic Stability) · AISC 360 Ch. F · Bazant & Cedolin',
    interactiveKind: 'ltb_plate',
  },
  {
    id: 'inelastic_buckling_shanley',
    num: '17',
    category: 'stability',
    titleFa: 'کمانش غیرالاستیک: مدول مماسی انگسر، پارادوکس شنلی و منحنی AISC',
    titleEn: 'Inelastic Buckling: Engesser Tangent Modulus, Shanley & AISC Curves',
    prereqFa: 'کمانش ستون‌ها (مبحث ۰۱) و نمودار تنش–کرنش غیرخطی (فصل ۳)',
    prereqEn: 'Column Buckling (Topic 01) & Nonlinear Stress–Strain Curve (Ch. 3)',
    summaryFa:
      'برای ستون‌های با لاغری متوسط، کمانش پس از عبور از حد تناسب رخ می‌دهد؛ تئوری شنلی نشان داد انشعاب تعادل دقیقاً از بار مدول مماسی $P_t$ آغاز و با افزایش بار به سمت بار مدول کاهشی $P_r$ بالا می‌رود.',
    summaryEn:
      'Intermediate columns buckle beyond the proportional limit; Shanley resolved the inelastic buckling paradox by showing bifurcation begins at Engesser tangent-modulus load $P_t$ with rising post-buckling load.',
    assumptionsFa: 'رابطه یک‌بعدی تنش–کرنش غیرخطی، تنش‌های پسماند نورد و نقص هندسی اولیه در منحنی‌های آیین‌نامه‌ای (AISC/EC3).',
    assumptionsEn: 'Nonlinear stress–strain tangent stiffness $E_t$; residual stresses & initial crookedness captured in AISC/EC3.',
    equations: [
      '\\sigma_t = \\dfrac{\\pi^2 E_t}{(KL/r)^2} \\;,\\quad E_r = \\dfrac{4 E E_t}{(\\sqrt{E}+\\sqrt{E_t})^2}',
      'F_{\\text{cr,AISC}} = \\left(0.658^{F_y / F_e}\\right) F_y \\;\\;\\left(F_e \\ge 0.44 F_y\\right)',
    ],
    refs: 'Shanley (1947) · Timoshenko & Gere · Galambos · AISC 360-22 Ch. E',
    interactiveKind: 'inelastic_buckling',
  },
  {
    id: 'noncircular_torsion_contact',
    num: '18',
    category: 'elasticity_fem',
    titleFa: 'پیچش مقاطع غیرمدور (برِدت–باتو) و تنش‌های تماسی هرتز',
    titleEn: 'Noncircular / Bredt–Batho Torsion & Hertzian Contact Stress',
    prereqFa: 'پیچش دایره‌ای (فصل ۶)، شار برشی و تنش‌های سه‌بعدی',
    prereqEn: 'Circular Torsion (Ch. 6), Shear Flow & 3D Stress States',
    summaryFa:
      'مقایسه عظیم سختی پیچشی مقاطع جدارنازک بسته (فرمول برِدت–باتو) در برابر مقاطع باز شکاف‌دار، همراه با تحلیل تماس الاستیک غلتک‌ها و چرخ‌دنده‌ها (هرتز) و اوج تنش برشی زیرسطحی در عمق $z = 0.78b$.',
    summaryEn:
      'Contrasts closed thin-walled Bredt–Batho torsion against slit open tubes, paired with Hertzian line/point contact mechanics where maximum shear stress peaks below the surface at $z = 0.78b$.',
    assumptionsFa: 'پیچش آزاد بدون مهار تابیدگی (سنت‌ونان)؛ تماس بدون اصطکاک اجسام الاستیک با ناحیه تماس کوچک نسبت به شعاع انحنا.',
    assumptionsEn: 'Unrestrained Saint-Venant torsion; frictionless non-conforming elastic contact with $b \\ll R$.',
    equations: [
      'q = \\dfrac{T}{2 A_m} \\;,\\quad J_{\\text{closed}} = \\dfrac{4 A_m^2}{\\oint ds/t} \\;\\gg\\; J_{\\text{open}} = \\sum \\dfrac{1}{3} b_i t_i^3',
      'b = \\sqrt{\\dfrac{4 F' + "'" + ' R^*}{\\pi E^*}} \\;,\\quad p_{\\max} = \\dfrac{2 F' + "'" + '}{\\pi b} \\;,\\quad \\tau_{\\max} \\approx 0.30\\,p_{\\max} \\;\\text{at } z = 0.78 b',
    ],
    refs: 'Boresi & Schmidt (Ch. 6 & 14) · Johnson (Contact Mechanics) · Shigley',
    interactiveKind: 'torsion_contact',
  },
];

const CATEGORY_TABS: {
  id: 'all' | AdvancedTopicCategory;
  fa: string;
  en: string;
}[] = [
  { id: 'all', fa: 'همه (۱۸)', en: 'All (18)' },
  { id: 'stability', fa: 'پایداری و کمانش', en: 'Stability' },
  { id: 'failure', fa: 'گسیختگی و شکست', en: 'Failure & Fatigue' },
  { id: 'energy_bending', fa: 'انرژی و خمش', en: 'Energy & Bending' },
  { id: 'elasticity_fem', fa: 'الاستیسیته و FEM', en: 'Elasticity & FEM' },
];

export const AdvancedTopicsView: React.FC<{
  langMode: LangMode;
  theme?: 'light' | 'dark';
  initialTopicId?: string;
  initialStudyTab?: 'lesson' | 'example' | 'pitfalls';
}> = ({ langMode, theme = 'light', initialTopicId = 'buckling_columns', initialStudyTab = 'lesson' }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [selectedId, setSelectedId] = useState<string>(initialTopicId);
  const [studyTab, setStudyTab] = useState<'lesson' | 'example' | 'pitfalls'>(initialStudyTab);
  const [activeCategory, setActiveCategory] = useState<'all' | AdvancedTopicCategory>('all');
  const [bucklingView, setBucklingView] = useState<'2d' | '3d'>('3d');
  const [fractureView, setFractureView] = useState<'2d' | '3d'>('3d');

  // Sync internal state when parent changes initialTopicId or initialStudyTab
  useEffect(() => {
    setSelectedId(initialTopicId);
    const matched = ADVANCED_TOPICS.find((t) => t.id === initialTopicId);
    if (matched && activeCategory !== 'all' && matched.category !== activeCategory) {
      setActiveCategory('all');
    }
  }, [initialTopicId]);

  useEffect(() => {
    setStudyTab(initialStudyTab);
  }, [initialStudyTab]);

  // Interactive explorers state
  const [colK, setColK] = useState<number>(1.0);
  const [colE, setColE] = useState<number>(200); // GPa
  const [colSigY, setColSigY] = useState<number>(250); // MPa
  const [colSlenderness, setColSlenderness] = useState<number>(95); // KL/r
  const [secantEcc_mm, setSecantEcc_mm] = useState<number>(25); // eccentricity e
  const [secantP_kN, setSecantP_kN] = useState<number>(140); // axial load P for Topic 12

  const [testSig1, setTestSig1] = useState<number>(180);
  const [testSig2, setTestSig2] = useState<number>(-90);
  const [mcRatio, setMcRatio] = useState<number>(2.0); // sigma_uc / sigma_ut for Brittle Mohr-Coulomb

  const [holeDw, setHoleDw] = useState<number>(0.25);
  const [nomStress, setNomStress] = useState<number>(100);

  // Dedicated Fracture Mechanics sliders (Topic 06 — includes remote tensile stress!)
  const [crackA_mm, setCrackA_mm] = useState<number>(14);
  const [fracStress, setFracStress] = useState<number>(160);
  const [KIc, setKIc] = useState<number>(55);

  // Energy & Castigliano sliders (Topics 02 & 03)
  const [energyP_kN, setEnergyP_kN] = useState<number>(15);
  const [energyL_m, setEnergyL_m] = useState<number>(3.0);
  const [energyEI, setEnergyEI] = useState<number>(12); // MN·m^2

  // Topics 08-11 interactive state
  const [compVf, setCompVf] = useState<number>(0.55);
  const [compEf_GPa, setCompEf_GPa] = useState<number>(230);
  const [compEm_GPa, setCompEm_GPa] = useState<number>(3.5);
  const [chanB_mm, setChanB_mm] = useState<number>(80);
  const [chanH_mm, setChanH_mm] = useState<number>(160);
  const [femK1, setFemK1] = useState<number>(60); // kN/mm
  const [femK2, setFemK2] = useState<number>(40); // kN/mm
  const [femP_kN, setFemP_kN] = useState<number>(120);
  const [femMode, setFemMode] = useState<'2d_frame' | '1d_bar'>('2d_frame');
  const [unsymB_mm, setUnsymB_mm] = useState<number>(60);
  const [unsymH_mm, setUnsymH_mm] = useState<number>(120);
  const [unsymThetaDeg, setUnsymThetaDeg] = useState<number>(30);

  // Topic 16 LTB state
  const [ltbLb_m, setLtbLb_m] = useState<number>(5.0);
  const [ltbCb, setLtbCb] = useState<number>(1.0);

  const visibleTopics = useMemo(
    () =>
      activeCategory === 'all'
        ? ADVANCED_TOPICS
        : ADVANCED_TOPICS.filter((t) => t.category === activeCategory),
    [activeCategory]
  );

  const topic = useMemo(
    () => ADVANCED_TOPICS.find((t) => t.id === selectedId) || ADVANCED_TOPICS[0],
    [selectedId]
  );
  const richGuide = ADVANCED_TOPICS_GUIDES[topic.id];

  // Derived physics calculations via pure math helpers
  const eulerJohnson = useMemo(
    () => computeEulerJohnsonStress(colSlenderness, colE, colSigY),
    [colSlenderness, colE, colSigY]
  );

  const secantCalc = useMemo(
    () =>
      computeSecantColumn({
        P_kN: secantP_kN,
        A_mm2: 2500,
        cOverR2_invMm: 0.04,
        ecc_mm: secantEcc_mm,
        slenderness: colSlenderness,
        E_GPa: colE,
      }),
    [secantP_kN, secantEcc_mm, colSlenderness, colE]
  );

  const failureCalc = useMemo(
    () => computeFailureCriteria(testSig1, testSig2, colSigY, mcRatio),
    [testSig1, testSig2, colSigY, mcRatio]
  );

  const { kt: ktVal, sigmaMax: sigMaxHole } = useMemo(
    () => computeHoleKt(holeDw, nomStress),
    [holeDw, nomStress]
  );

  const fractureCalc = useMemo(
    () => computeFractureLEFM(crackA_mm, fracStress, KIc, 1.12),
    [crackA_mm, fracStress, KIc]
  );

  const ltbCalc = useMemo(
    () => computeLTBMoment({ Lb_m: ltbLb_m, Cb: ltbCb }),
    [ltbLb_m, ltbCb]
  );

  return (
    <div className="space-y-6">
      {/* Unified Header & Category Filter Strip */}
      <UniversityPageHeader
        kicker={
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="uni-kicker-code" dir="ltr">M.SC. · {topic.num}/18</span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
              {uiLang === 'fa'
                ? 'مباحث تکمیلی و پیشرفته (۱۸ مبحث دانشگاهی)'
                : 'Advanced Graduate Curriculum Track (18 University Topics)'}
            </span>
          </span>
        }
        title={
          langMode === 'en'
            ? 'Advanced Mechanics of Materials, Structural Stability & Failure Criteria'
            : 'مباحث پیشرفته مقاومت مصالح، پایداری سازه و معیارهای شکست'
        }
        description={
          langMode === 'en'
            ? 'Eighteen comprehensive graduate & senior undergraduate topics spanning stability, inelastic/LTB/plate buckling, fracture, fatigue, failure envelopes, curved beams, Lamé cylinders, Winkler foundations, torsion/Hertz contact, and FEM — each paired with dedicated live animations and textbook guides.'
            : 'هجده مبحث جامع دانشگاهی در مقاومت مصالح پیشرفته، پایداری سازه و معیارهای شکست؛ شامل کمانش اویلر و غیرالاستیک، کمانش جانبی–پیچشی و ورق، خستگی و مکانیک شکست، تیر منحنی، استوانه جدارضخیم، بستر الاستیک، پیچش برِدت–باتو، تماس هرتز و المان محدود — همراه با درسنامه کامل و شبیه‌ساز اختصاصی هر مبحث.'
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <UniversityFilterStrip
            options={CATEGORY_TABS.map((cat) => ({
              id: cat.id,
              label: uiLang === 'fa' ? cat.fa : cat.en,
            }))}
            activeId={activeCategory}
            onChange={setActiveCategory}
            ariaLabel={uiLang === 'fa' ? 'دسته‌بندی مباحث پیشرفته' : 'Advanced topic categories'}
          />
          <ReaderModeToggleButton
            doc={{
              id: `advanced:${topic.id}`,
              titleFa: topic.titleFa,
              titleEn: topic.titleEn,
              langMode,
            }}
          />
        </div>
      </UniversityPageHeader>

      <div data-reader-single-col="true" className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Sticky Scrollable Topic Index */}
        <aside
          data-reader-chrome="hide"
          aria-label={uiLang === 'fa' ? 'فهرست مباحث پیشرفته' : 'Advanced topics list'}
          className="xl:col-span-4 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto overscroll-contain sidebar-scroll uni-panel p-3 space-y-1"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-bold text-[#647783] dark:text-[#94A8B6] flex items-center justify-between border-b uni-divider mb-1">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#007AFF]" />
              <span>{uiLang === 'fa' ? 'فهرست مباحث پیشرفته' : 'Topics Directory'}</span>
            </span>
            <span className="font-mono-tabular">{visibleTopics.length}</span>
          </div>
          {visibleTopics.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
 key={item.id}
 type="button"
 onClick={() => setSelectedId(item.id)}
 className={`ios-tab-press w-full min-h-[42px] text-start px-3 py-2 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer ${
 active
 ? 'bg-[#173B59] text-white font-semibold dark:bg-[#1F4E75]'
 : 'text-[#1A242D] dark:text-[#CBD6DF] hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F]'
 }`}
 >
                <span
                  className={`font-mono-tabular text-[11px] shrink-0 ${
                    active ? 'text-[#7CC4FF]' : 'text-[#173B59] dark:text-[#64B5FF] font-bold'
                  }`}
                >
                  {item.num}.
                </span>
                <span className="truncate">
                  <RichMathText text={langMode === 'en' ? item.titleEn : item.titleFa} />
                </span>
              </button>
            );
          })}
        </aside>

        {/* Main Topic Content + Interactive Lab */}
        <div className="xl:col-span-8 space-y-5 min-w-0">
          <div className="uni-panel p-4 sm:p-6 space-y-5">
            <div className="space-y-1.5 border-b uni-divider pb-4">
              <div className="uni-kicker font-semibold">
                <RichMathText text={uiLang === 'fa' ? `پیش‌نیاز: ${topic.prereqFa}` : `Prerequisites: ${topic.prereqEn}`} />
              </div>
              <h2 className="uni-h2">
                <RichMathText text={langMode === 'en' ? topic.titleEn : topic.titleFa} />
              </h2>
              {langMode === 'bi' && (
                <div className="uni-kicker font-medium" dir="ltr">
                  <RichMathText text={topic.titleEn} />
                </div>
              )}
            </div>

            <p className="uni-body">
              <RichMathText text={langMode === 'en' ? topic.summaryEn : topic.summaryFa} />
            </p>
            {langMode === 'bi' && (
              <p className="uni-muted" dir="ltr">
                <RichMathText text={topic.summaryEn} />
              </p>
            )}

            {/* Assumptions Box */}
            <div className="uni-callout-gold space-y-1">
              <div className="text-xs font-bold text-[#0066D6] dark:text-[#64B5FF] flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'محدوده اعتبار و فرضیات مدل' : 'Model Assumptions & Boundaries'}</span>
              </div>
              <p className="text-xs text-[#1A242D] dark:text-[#E6EDF3] leading-relaxed">
                <RichMathText text={langMode === 'en' ? topic.assumptionsEn : topic.assumptionsFa} />
              </p>
            </div>

            {/* Governing Equations */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#173B59] dark:text-[#E6EDF3] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#007AFF]" />
                <span>{uiLang === 'fa' ? 'روابط و معادلات حاکم' : 'Governing Equations'}</span>
              </div>
              <div className="space-y-2">
                {topic.equations.map((eq, idx) => (
                  <div
                    key={idx}
                    dir="ltr"
                    className="uni-inset px-4 py-3 formula-scroll-box text-[#173B59] dark:text-[#64B5FF]"
                  >
                    <TextbookMath expr={eq} displayMode size="sm" />
                  </div>
                ))}
              </div>
            </div>

            {/* Comprehensive 3-Tab Textbook Lesson & Worked Examples */}
            {richGuide && (
              <div className="pt-4 border-t uni-divider space-y-4">
                <div className="space-y-3">
                  <span className="uni-h3 block">
                    {uiLang === 'fa'
                      ? 'درسنامه جامع، تشریح پارامترها و مثال حل‌شده'
                      : 'Comprehensive Textbook Guide, Parameters & Worked Example'}
                  </span>
                  <UniversityTabBar
                    tabs={[
                      {
                        id: 'lesson' as const,
                        label: uiLang === 'fa' ? '۱. پارامترها و درسنامه جامع' : '1. Parameters & Deep Lesson',
                        icon: <Sigma className="w-3.5 h-3.5 shrink-0" />,
                      },
                      {
                        id: 'example' as const,
                        label: uiLang === 'fa' ? '۲. روش حل و مثال عددی' : '2. Solving & Worked Example',
                        icon: <Calculator className="w-3.5 h-3.5 shrink-0" />,
                      },
                      {
                        id: 'pitfalls' as const,
                        label: uiLang === 'fa' ? '۳. تله‌ها و کاربردها' : '3. Pitfalls & Applications',
                        icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" />,
                      },
                    ]}
                    activeId={studyTab}
                    onChange={setStudyTab}
                    ariaLabel={uiLang === 'fa' ? 'بخش‌های درسنامه مبحث پیشرفته' : 'Advanced topic guide tabs'}
                    isRtl={langMode !== 'en'}
                    idPrefix="adv-study-tab"
                  />
                </div>

                {studyTab === 'lesson' && (
                  <div className="space-y-5">
                    {/* Parameters Glossary */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {richGuide.parameters.map((param, pIdx) => (
                        <div
                          key={pIdx}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] p-3.5 space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                dir="ltr"
                                className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#122333] border border-teal-200 dark:border-teal-800/70 text-teal-800 dark:text-teal-300 font-semibold shrink-0"
                              >
                                <TextbookMath expr={param.symbol} displayMode={false} size="sm" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                                  <RichMathText text={langMode === 'en' ? param.nameEn : param.nameFa} />
                                </div>
                                {langMode === 'bi' && (
                                  <div className="text-[10px] text-teal-700 dark:text-teal-400" dir="ltr">
                                    <RichMathText text={param.nameEn} />
                                  </div>
                                )}
                              </div>
                            </div>
                            <span
                              dir="ltr"
                              className="text-[10px] font-mono-tabular px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 shrink-0"
                            >
                              {param.unit === 'بدون بعد' ? (
                                uiLang === 'fa' ? 'بدون بعد' : 'Dimensionless'
                              ) : param.unit.startsWith('\\') || param.unit.startsWith('^') ? (
                                <TextbookMath expr={param.unit} displayMode={false} size="sm" />
                              ) : (
                                param.unit
                              )}
                            </span>
                          </div>
                          {langMode !== 'en' && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              <RichMathText text={param.meaningFa} />
                            </p>
                          )}
                          {langMode !== 'fa' && (
                            <p
                              className={`leading-relaxed ${
                                langMode === 'bi'
                                  ? 'text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-800'
                                  : 'text-xs text-slate-600 dark:text-slate-300'
                              }`}
                              dir="ltr"
                            >
                              <RichMathText text={param.meaningEn} />
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Multi-section Deep Textbook Explanations */}
                    <ViewportSection resetKey={`${topic.id}:deep-lesson`} minHeight={300}>
                    <div className="space-y-3">
                      {richGuide.lessonSections.map((sec, sIdx) => (
                        <div
                          key={sIdx}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E181D] p-4 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="text-xs sm:text-sm font-bold text-teal-800 dark:text-teal-300">
                              <RichMathText text={langMode === 'en' ? sec.titleEn : sec.titleFa} />
                            </h3>
                            {langMode === 'bi' && (
                              <span className="text-[11px] text-slate-400 font-medium" dir="ltr">
                                <RichMathText text={sec.titleEn} />
                              </span>
                            )}
                          </div>
                          {langMode !== 'en' && (
                            <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
                              <RichMathText text={sec.bodyFa} />
                            </p>
                          )}
                          {langMode !== 'fa' && (
                            <p
                              className={`leading-relaxed ${
                                langMode === 'bi'
                                  ? 'text-[11px] text-slate-500 dark:text-slate-400 pt-1.5 border-t border-slate-100 dark:border-slate-800'
                                  : 'text-xs sm:text-[13px] text-slate-700 dark:text-slate-200'
                              }`}
                              dir="ltr"
                            >
                              <RichMathText text={sec.bodyEn} />
                            </p>
                          )}
                          {sec.formula && (
                            <div
                              dir="ltr"
                              className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 formula-scroll-box text-teal-800 dark:text-teal-300"
                            >
                              <TextbookMath expr={sec.formula} displayMode size="sm" defer />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    </ViewportSection>
                  </div>
                )}

                {studyTab === 'example' && (
                  <div className="space-y-4">
                    {/* Solving Workflow */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
                        <ListChecks className="w-4 h-4 shrink-0" />
                        <span>{uiLang === 'fa' ? 'الگوریتم گام‌به‌گام تحلیل و حل مسائل' : 'Step-by-Step Analysis Procedure'}</span>
                      </div>
                      <ol className="space-y-1.5">
                        {(langMode === 'en' ? richGuide.solvingStepsEn : richGuide.solvingStepsFa).map((step, stIdx) => (
                          <li key={stIdx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                            <span className="w-5 h-5 rounded-full bg-teal-700 text-white font-mono-tabular text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {stIdx + 1}
                            </span>
                            <span>
                              <RichMathText text={step} />
                            </span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Worked Numerical Example */}
                    <div className="rounded-xl border border-teal-200 dark:border-teal-800/60 bg-teal-50/40 dark:bg-teal-950/20 p-4 space-y-3">
                      <div className="space-y-1">
                        <div className="text-xs sm:text-sm font-bold text-teal-900 dark:text-teal-200">
                          <RichMathText text={langMode === 'en' ? richGuide.workedExample.titleEn : richGuide.workedExample.titleFa} />
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                          <RichMathText text={langMode === 'en' ? richGuide.workedExample.problemEn : richGuide.workedExample.problemFa} />
                        </p>
                      </div>
                      <div className="space-y-2">
                        {richGuide.workedExample.steps.map((exStep, exIdx) => (
                          <div key={exIdx} className="bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-1.5">
                            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                              <RichMathText text={langMode === 'en' ? exStep.labelEn : exStep.labelFa} />
                            </div>
                            <div dir="ltr" className="formula-scroll-box text-teal-800 dark:text-teal-300">
                              <TextbookMath expr={exStep.latex} displayMode size="sm" defer />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-start gap-2 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-3 text-xs text-emerald-950 dark:text-emerald-200 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                        <span>
                          <RichMathText text={langMode === 'en' ? richGuide.workedExample.conclusionEn : richGuide.workedExample.conclusionFa} />
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {studyTab === 'pitfalls' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/50 dark:bg-rose-950/20 p-4 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-300">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{uiLang === 'fa' ? 'اشتباهات رایج و تله‌های طراحی' : 'Common Design & Exam Pitfalls'}</span>
                      </div>
                      <ul className="space-y-2">
                        {(langMode === 'en' ? richGuide.pitfallsEn : richGuide.pitfallsFa).map((pit, pIdx) => (
                          <li key={pIdx} className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed flex items-start gap-2">
                            <span className="text-rose-500 font-bold">•</span>
                            <span>
                              <RichMathText text={pit} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-teal-200 dark:border-teal-800/60 bg-teal-50/40 dark:bg-teal-950/20 p-4 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
                        <Wrench className="w-4 h-4 shrink-0" />
                        <span>{uiLang === 'fa' ? 'کاربردهای واقعی در مهندسی' : 'Real-World Engineering Applications'}</span>
                      </div>
                      <ul className="space-y-2">
                        {(langMode === 'en' ? richGuide.applicationsEn : richGuide.applicationsFa).map((app, aIdx) => (
                          <li key={aIdx} className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed flex items-start gap-2">
                            <span className="text-teal-600 dark:text-teal-400 font-bold">•</span>
                            <span>
                              <RichMathText text={app} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ============================================================== */}
            {/* INTERACTIVE PHYSICS LABS & TOPIC-MATCHED ANIMATIONS            */}
            {/* ============================================================== */}
            <ViewportSection resetKey={`${topic.id}:interactive-lab`} minHeight={420}>

            {/* TOPICS 01 & 12: EULER–JOHNSON BUCKLING & ECCENTRIC SECANT LAB */}
            {topic.interactiveKind === 'buckling' && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-white">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span>
                      {selectedId === 'elastic_stability'
                        ? uiLang === 'fa'
                          ? 'پایداری الاستیک سه‌بعدی و شبیه‌ساز فرمول سکانت برون‌محور'
                          : '3D Elastic Stability & Eccentric Secant Buckling Lab'
                        : uiLang === 'fa'
                        ? 'منحنی اویلر–جانسون و شبیه‌ساز سه‌بعدی کمانش ستون'
                        : 'Euler–Johnson Critical Stress Curve & 3D Buckling Simulator'}
                    </span>
                  </div>
                  <UniversityGlassTabs<'3d' | '2d'>
                    size="sm"
                    value={bucklingView}
                    onValueChange={setBucklingView}
                    aria-label={uiLang === 'fa' ? 'نمای مدل کمانش' : 'Buckling View Mode'}
                    options={[
                      {
                        value: '3d',
                        label: uiLang === 'fa' ? '۳D سه‌بعدی' : '3D Model',
                        icon: <Box className="w-3.5 h-3.5" />,
                      },
                      {
                        value: '2d',
                        label: uiLang === 'fa' ? '۲D نمودار اویلر–جانسون' : '2D Euler–Johnson',
                      },
                    ]}
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  <div className="lg:col-span-7 space-y-3">
                    {bucklingView === '3d' ? (
                      <Suspense fallback={<div className="h-[260px] rounded-xl bg-slate-100/80 dark:bg-slate-900/60 animate-pulse" />}>
                        <Advanced3DViewer
                          mode="buckling"
                          langMode={langMode}
                          colK={colK}
                          eccRatio={selectedId === 'elastic_stability' ? secantEcc_mm / 60 : 0}
                          theme={theme}
                        />
                      </Suspense>
                    ) : (
                      <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        <svg viewBox="0 0 320 205" className="sm:col-span-8 w-full h-auto select-none">
                          <line x1="42" y1="168" x2="300" y2="168" className="stroke-slate-500" strokeWidth="1.6" />
                          <line x1="42" y1="168" x2="42" y2="20" className="stroke-slate-500" strokeWidth="1.6" />
                          {(() => {
                            const maxSig = 480;
                            const mapX = (sr: number) => 42 + (Math.min(210, sr) / 210) * 248;
                            const mapY = (s: number) => 168 - (Math.min(maxSig, Math.max(0, s)) / maxSig) * 138;
                            const yY = mapY(colSigY);
                            const cc = eulerJohnson.Cc;

                            // Smooth Johnson inelastic parabola (0 -> Cc) + Euler hyperbola (Cc -> 205)
                            const johnsonPts: string[] = [];
                            const eulerPts: string[] = [];
                            const eulerDashedPts: string[] = [];
                            for (let sr = 10; sr <= 205; sr += 5) {
                              const ej = computeEulerJohnsonStress(sr, colE, colSigY);
                              const px = mapX(sr);
                              const py = mapY(ej.sigmaCr);
                              if (sr <= cc) {
                                johnsonPts.push(`${johnsonPts.length === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py.toFixed(1)}`);
                                const eSig = (Math.PI ** 2 * colE * 1000) / (sr * sr);
                                if (eSig <= maxSig) {
                                  eulerDashedPts.push(`${eulerDashedPts.length === 0 ? 'M' : 'L'} ${px.toFixed(1)},${mapY(eSig).toFixed(1)}`);
                                }
                              }
                              if (sr >= Math.floor(cc / 5) * 5) {
                                eulerPts.push(`${eulerPts.length === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py.toFixed(1)}`);
                              }
                            }

                            // Secant locus when in Topic 12 (P_avg causing first yield for current eccentricity)
                            const opX = mapX(colSlenderness);
                            const opY = mapY(eulerJohnson.sigmaCr);
                            const xCc = mapX(Math.min(205, cc));

                            return (
                              <>
                                {/* Yield reference line */}
                                <line x1="42" y1={yY} x2="292" y2={yY} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" strokeDasharray="3 3" />
                                {/* Transition Cc marker */}
                                <line x1={xCc} y1="24" x2={xCc} y2="168" className="stroke-amber-500/60" strokeWidth="1.2" strokeDasharray="3 3" />
                                {/* Pure Euler extension above Cc */}
                                {eulerDashedPts.length > 1 && (
                                  <path d={eulerDashedPts.join(' ')} fill="none" className="stroke-slate-400/60" strokeWidth="1.3" strokeDasharray="4 3" />
                                )}
                                {/* Johnson parabola */}
                                <path d={johnsonPts.join(' ')} fill="none" className="stroke-amber-500" strokeWidth="2.8" />
                                {/* Euler elastic curve */}
                                <path d={eulerPts.join(' ')} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.8" />
                                {/* Live operating point */}
                                <line x1={opX} y1="168" x2={opX} y2={opY} className="stroke-rose-500/50" strokeWidth="1.2" strokeDasharray="2 2" />
                                <circle cx={opX} cy={opY} r="5" className="fill-rose-600 stroke-white" strokeWidth="1.6" />
                                <text x="48" y={Math.max(30, yY - 6)} className="fill-amber-600 dark:fill-amber-300 font-mono-tabular text-[9.5px] font-bold">
                                  σ_Y = {colSigY} MPa · Johnson (KL/r &lt; {cc.toFixed(0)})
                                </text>
                                <text x="296" y="186" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[9.5px]">
                                  KL/r = {colSlenderness} · σ_cr = {eulerJohnson.sigmaCr.toFixed(1)} MPa
                                </text>
                              </>
                            );
                          })()}
                        </svg>

                        {/* Exact 2D Buckling Eigenmode Shape */}
                        <svg viewBox="0 0 115 205" className="sm:col-span-4 w-full h-44 select-none">
                          <line x1="56" y1="30" x2="56" y2="176" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1.2" />
                          {(() => {
                            const modePts: string[] = [];
                            const ampPx = colK === 2.0 ? 24 : 20;
                            for (let i = 0; i <= 28; i++) {
                              const s = i / 28;
                              const yy = 176 - s * 142;
                              const sway = ampPx * evaluateBucklingModeShape(s, colK);
                              modePts.push(`${modePts.length === 0 ? 'M' : 'L'} ${(56 + sway).toFixed(1)},${yy.toFixed(1)}`);
                            }
                            return (
                              <path d={modePts.join(' ')} fill="none" className="stroke-rose-500" strokeWidth="3.2" strokeLinecap="round" />
                            );
                          })()}
                          {/* Support symbols matching K */}
                          {colK !== 1.0 ? (
                            <rect x="36" y="176" width="40" height="6" className="fill-slate-600 dark:fill-slate-300" />
                          ) : (
                            <polygon points="56,176 46,186 66,186" className="fill-slate-500" />
                          )}
                          {colK === 0.5 && <rect x="36" y="28" width="40" height="6" className="fill-slate-600 dark:fill-slate-300" />}
                          {(colK === 1.0 || colK === 0.7) && <circle cx="56" cy="34" r="4" className="fill-rose-500 stroke-white" strokeWidth="1.2" />}
                          <text x="56" y="17" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
                            K = {colK}
                          </text>
                          <text x="56" y="198" textAnchor="middle" className="fill-slate-500 font-mono-tabular text-[9px]">
                            P_cr ratio = {(1 / (colK * colK)).toFixed(2)}×
                          </text>
                        </svg>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 space-y-2.5 text-xs">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>{uiLang === 'fa' ? 'نسبت لاغری مؤثر KL/r' : 'Slenderness Ratio KL/r'}</span>
                        <span dir="ltr" className="font-mono-tabular font-bold">{colSlenderness}</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={200}
                        step={5}
                        value={colSlenderness}
                        onChange={(e) => setColSlenderness(Number(e.target.value))}
                        className="w-full accent-rose-600 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>E</span>
                        <span dir="ltr" className="font-mono-tabular font-bold">{colE} GPa</span>
                      </div>
                      <input type="range" min={60} max={220} step={10} value={colE} onChange={(e) => setColE(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span><RichMathText text={"$\\sigma_Y$"} /></span>
                        <span dir="ltr" className="font-mono-tabular font-bold">{colSigY} MPa</span>
                      </div>
                      <input type="range" min={150} max={450} step={25} value={colSigY} onChange={(e) => setColSigY(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                    </div>

                    {selectedId === 'elastic_stability' ? (
                      <div className="space-y-2 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span>{uiLang === 'fa' ? 'بار محوری فشاری P' : 'Axial Load P'}</span>
                            <span dir="ltr" className="font-mono-tabular font-bold">{secantP_kN} kN</span>
                          </div>
                          <input type="range" min={40} max={320} step={10} value={secantP_kN} onChange={(e) => setSecantP_kN(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span>{uiLang === 'fa' ? 'برون‌محوری e' : 'Eccentricity e'}</span>
                            <span dir="ltr" className="font-mono-tabular font-bold">{secantEcc_mm} mm</span>
                          </div>
                          <input type="range" min={0} max={60} step={5} value={secantEcc_mm} onChange={(e) => setSecantEcc_mm(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
                        </div>
                        <div dir="ltr" className="font-mono-tabular text-[11px] space-y-0.5 pt-0.5">
                          <div className={`font-bold ${secantCalc.buckled || secantCalc.sigmaMax > colSigY ? 'text-rose-600 dark:text-rose-400' : 'text-teal-700 dark:text-teal-300'}`}>
                            {secantCalc.buckled
                              ? 'P ≥ P_cr (Elastic Buckling!)'
                              : `σ_max (Secant) = ${secantCalc.sigmaMax.toFixed(1)} MPa ${secantCalc.sigmaMax > colSigY ? '> σ_Y!' : '≤ σ_Y'}`}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400">
                            δ_max = {secantCalc.buckled ? '∞' : `${secantCalc.deltaMax_mm.toFixed(2)} mm`} · σ_E = {secantCalc.sigmaEuler.toFixed(0)} MPa
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-2.5 font-mono-tabular text-[11px] flex justify-between items-center">
                        <span>
                          {eulerJohnson.regime === 'inelastic'
                            ? uiLang === 'fa'
                              ? 'ناحیه غیرالاستیک (جانسون)'
                              : 'Inelastic (Johnson)'
                            : uiLang === 'fa'
                            ? 'ناحیه الاستیک (اویلر)'
                            : 'Elastic (Euler)'}
                        </span>
                        <strong dir="ltr" className="text-teal-700 dark:text-teal-300">
                          σ<sub>cr</sub> = {eulerJohnson.sigmaCr.toFixed(1)} MPa
                        </strong>
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>{uiLang === 'fa' ? 'ضریب طول مؤثر تکیه‌گاه K' : 'Effective Length Factor K'}</span>
                        <span dir="ltr" className="font-mono-tabular font-bold">{colK}</span>
                      </div>
                      <div className="flex gap-1">
                        {[0.5, 0.7, 1.0, 2.0].map((kVal) => (
                          <button
 key={kVal}
 type="button"
 onClick={() => setColK(kVal)}
 className={`flex-1 py-1.5 rounded text-[11px] font-mono-tabular cursor-pointer ${
 colK === kVal ? 'bg-teal-700 text-white font-bold' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                            K={kVal}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TOPICS 02 & 03: STRAIN ENERGY & CASTIGLIANO ANIMATED LAB */}
            {topic.interactiveKind === 'energy' && (() => {
              const tipDefMm = ((energyP_kN * 1e3) * (energyL_m * 1000) ** 3) / (3 * energyEI * 1e12);
              const tipSlopeMrad = (((energyP_kN * 1e3) * (energyL_m * 1000) ** 2) / (2 * energyEI * 1e12)) * 1000;
              const uStrainJ = 0.5 * (energyP_kN * 1e3) * (tipDefMm / 1000);
              return (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span>
                      {selectedId === 'castigliano'
                        ? uiLang === 'fa'
                          ? 'آزمایشگاه زنده قضیه کاستیلیانو (خیز و شیب انتهایی از مشتق انرژی کرنشی)'
                          : "Interactive Castigliano's Second Theorem Lab (Tip Deflection & Rotation)"
                        : uiLang === 'fa'
                        ? 'آزمایشگاه زنده انرژی کرنشی خمشی و کار خارجی (W_e = U)'
                        : 'Interactive Elastic Strain Energy & External Work Lab (W_e = U)'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    <div className="lg:col-span-7">
                      <CastiglianoEnergyAnimator
                        mode={selectedId === 'castigliano' ? 'castigliano' : 'energy_methods'}
                        P_kN={energyP_kN}
                        L_m={energyL_m}
                        EI_MNm2={energyEI}
                        langMode={langMode}
                      />
                    </div>
                    <div className="lg:col-span-5 space-y-2.5 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>P</span><span dir="ltr" className="font-mono-tabular font-bold">{energyP_kN} kN</span></div>
                        <input type="range" min={5} max={45} step={2.5} value={energyP_kN} onChange={(e) => setEnergyP_kN(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>L</span><span dir="ltr" className="font-mono-tabular font-bold">{energyL_m.toFixed(1)} m</span></div>
                        <input type="range" min={1.5} max={5.0} step={0.5} value={energyL_m} onChange={(e) => setEnergyL_m(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>EI</span><span dir="ltr" className="font-mono-tabular font-bold">{energyEI} MN·m²</span></div>
                        <input type="range" min={4} max={24} step={2} value={energyEI} onChange={(e) => setEnergyEI(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                      </div>
                      <div className="grid grid-cols-2 gap-2 font-mono-tabular pt-1">
                        <div className="rounded-lg bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-2">
                          <div className="text-[10px] text-slate-500">δ = PL³/(3EI)</div>
                          <div className="text-xs font-bold text-teal-700 dark:text-teal-300">{tipDefMm.toFixed(2)} mm</div>
                        </div>
                        <div className="rounded-lg bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-2">
                          <div className="text-[10px] text-slate-500">{selectedId === 'castigliano' ? 'θ = PL²/(2EI)' : 'U = ½Pδ'}</div>
                          <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                            {selectedId === 'castigliano' ? `${tipSlopeMrad.toFixed(2)} mrad` : `${uStrainJ.toFixed(1)} J`}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* TOPIC 04: STRESS CONCENTRATION (DEDICATED KIRSCH STREAMLINES) */}
            {topic.interactiveKind === 'kt' && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                  <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  <span>
                    {uiLang === 'fa'
                      ? 'آزمایشگاه ضریب تمرکز تنش K_t در ورق دارای سوراخ مرکزی'
                      : 'Interactive Stress Concentration Lab (Finite Plate with Central Hole)'}
                  </span>
                </div>
                <StressConcentrationAnimator
                  holeDw={holeDw}
                  nomStress={nomStress}
                  ktVal={ktVal}
                  langMode={langMode}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs items-center">
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>d / w</span>
                      <span dir="ltr" className="font-mono-tabular font-bold">{holeDw.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={0.65}
                      step={0.05}
                      value={holeDw}
                      onChange={(e) => setHoleDw(Number(e.target.value))}
                      className="w-full accent-teal-700 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span><RichMathText text={"$\\sigma_{\\text{nom}}$"} /></span>
                      <span dir="ltr" className="font-mono-tabular font-bold">{nomStress} MPa</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={250}
                      step={10}
                      value={nomStress}
                      onChange={(e) => setNomStress(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 font-mono-tabular">
                    <div className="text-[11px] text-slate-500">K<sub>t</sub> = {ktVal.toFixed(2)}</div>
                    <div className="text-base font-bold text-rose-600 dark:text-rose-400">
                      σ<sub>max</sub> = {sigMaxHole.toFixed(1)} MPa
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TOPIC 05: DEDICATED FATIGUE S-N & GOODMAN/GERBER EXPLORER */}
            {topic.interactiveKind === 'fatigue' && <FatigueSNExplorer langMode={langMode} />}

            {/* TOPIC 06: FRACTURE MECHANICS (WITH REMOTE STRESS SLIDER) */}
            {topic.interactiveKind === 'fracture' && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-white">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span>
                      {uiLang === 'fa'
                        ? 'شبیه‌ساز بازشدگی ترک مد I و آستانه شکست بحرانی'
                        : 'Mode-I Crack Opening & Fracture Toughness Threshold'}
                    </span>
                  </div>
                  <UniversityGlassTabs<'3d' | '2d'>
                    size="sm"
                    value={fractureView}
                    onValueChange={setFractureView}
                    aria-label={uiLang === 'fa' ? 'نمای مکانیک شکست' : 'Fracture View Mode'}
                    options={[
                      {
                        value: '3d',
                        label: uiLang === 'fa' ? '۳D بازشدگی ترک' : '3D Crack Tip',
                        icon: <Box className="w-3.5 h-3.5" />,
                      },
                      {
                        value: '2d',
                        label: uiLang === 'fa' ? '۲D مقطع ورق' : '2D Edge Crack',
                      },
                    ]}
                  />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  <div className="lg:col-span-6">
                    {fractureView === '3d' ? (
                      <Suspense fallback={<div className="h-[240px] rounded-xl bg-slate-100/80 dark:bg-slate-900/60 animate-pulse" />}>
                        <Advanced3DViewer
                          mode="fracture"
                          langMode={langMode}
                          crackRatio={Math.min(1.5, Math.max(0.15, fractureCalc.ratio))}
                          theme={theme}
                        />
                      </Suspense>
                    ) : (
                      <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                        <svg viewBox="0 0 280 140" className="w-full h-40 select-none">
                          {/* Remote tensile arrows top & bottom */}
                          {[100, 140, 180].map((ax) => (
                            <g key={ax}>
                              <line x1={ax} y1="22" x2={ax} y2="6" className="stroke-amber-600" strokeWidth="1.8" />
                              <polygon points={`${ax - 3},10 ${ax + 3},10 ${ax},4`} className="fill-amber-600" />
                              <line x1={ax} y1="112" x2={ax} y2="128" className="stroke-amber-600" strokeWidth="1.8" />
                              <polygon points={`${ax - 3},124 ${ax + 3},124 ${ax},130`} className="fill-amber-600" />
                            </g>
                          ))}
                          <rect x="76" y="24" width="128" height="86" rx="4" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                          <polygon
                            points={`76,63 ${76 + Math.min(86, crackA_mm * 2.1)},67 76,71`}
                            className="fill-rose-600"
                          />
                          <circle
                            cx={76 + Math.min(86, crackA_mm * 2.1)}
                            cy="67"
                            r={fractureCalc.unstable ? 11 : 7}
                            className={fractureCalc.unstable ? 'fill-rose-500/40 stroke-rose-600' : 'fill-amber-400/30 stroke-amber-500'}
                            strokeWidth="1.6"
                          />
                          <text x="140" y="138" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[9.5px]">
                            <SvgSymText text={`σ = ${fracStress} MPa · a = ${crackA_mm} mm · a_c = ${fractureCalc.aCrit_mm.toFixed(1)} mm`} />
                          </text>
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="lg:col-span-6 space-y-2.5 text-xs">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>{uiLang === 'fa' ? 'تنش کششی دوردست σ' : 'Remote Tensile Stress σ'}</span>
                        <span dir="ltr" className="font-mono-tabular font-bold">{fracStress} MPa</span>
                      </div>
                      <input
                        type="range"
                        min={40}
                        max={360}
                        step={10}
                        value={fracStress}
                        onChange={(e) => setFracStress(Number(e.target.value))}
                        className="w-full accent-rose-600 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>{uiLang === 'fa' ? 'طول ترک لبه‌ای a' : 'Edge Crack Length a'}</span>
                        <span dir="ltr" className="font-mono-tabular font-bold">{crackA_mm} mm</span>
                      </div>
                      <input
                        type="range"
                        min={2}
                        max={40}
                        step={1}
                        value={crackA_mm}
                        onChange={(e) => setCrackA_mm(Number(e.target.value))}
                        className="w-full accent-teal-700 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span><RichMathText text={"$K_{Ic}$"} /></span>
                        <span dir="ltr" className="font-mono-tabular font-bold">{KIc} MPa√m</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={110}
                        step={5}
                        value={KIc}
                        onChange={(e) => setKIc(Number(e.target.value))}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 font-mono-tabular space-y-1">
                      <div dir="ltr" className="text-[11px] text-slate-500">
                        K<sub>I</sub> = {fractureCalc.KI.toFixed(1)} MPa√m · a<sub>c</sub> = {fractureCalc.aCrit_mm.toFixed(1)} mm · FS = {fractureCalc.fs.toFixed(2)}
                      </div>
                      <div className={`text-sm font-bold ${fractureCalc.unstable ? 'text-rose-600' : 'text-teal-700 dark:text-teal-400'}`}>
                        {fractureCalc.unstable
                          ? uiLang === 'fa'
                            ? <>رشد ناپایدار ترک! (K<sub>I</sub> ≥ K<sub>Ic</sub>)</>
                            : <>Unstable Fracture! (K<sub>I</sub> ≥ K<sub>Ic</sub>)</>
                          : uiLang === 'fa'
                          ? <>ایمن (K<sub>I</sub> &lt; K<sub>Ic</sub>)</>
                          : <>Safe (K<sub>I</sub> &lt; K<sub>Ic</sub>)</>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TOPIC 07: FAILURE THEORIES (VON MISES + TRESCA + RANKINE + MOHR-COULOMB) */}
            {topic.interactiveKind === 'failure_theories' && (() => {
              const rT = 76; // sigma_Y = sigma_ut radius in SVG units
              const rC = Math.min(132, rT * mcRatio); // sigma_uc for Brittle Mohr-Coulomb
              const scale = rT / colSigY;
              const px = Math.max(-138, Math.min(138, testSig1 * scale));
              const py = Math.max(-138, Math.min(138, -testSig2 * scale));
              const vmRx = rT * Math.SQRT2;
              const vmRy = rT * Math.sqrt(2 / 3);
              return (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <Compass className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span>
                      {uiLang === 'fa'
                        ? 'مقایسه سطوح گسیختگی: فون‌میسز (بیضی)، ترسکا (شش‌ضلعی)، رانکین (مربع) و موهر–کولمب نامتقارن'
                        : 'Failure Envelopes: von Mises, Tresca, Rankine Square & Brittle Mohr–Coulomb'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    <div className="lg:col-span-6 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
                      <svg viewBox="-150 -150 300 300" className="w-full max-w-[280px] mx-auto h-auto select-none">
                        <line x1="-142" y1="0" x2="142" y2="0" className="stroke-slate-400" strokeWidth="1" />
                        <line x1="0" y1="-142" x2="0" y2="142" className="stroke-slate-400" strokeWidth="1" />

                        {/* Brittle Mohr-Coulomb asymmetric hexagon (sigma_ut = rT, sigma_uc = rC) */}
                        <polygon
                          points={`${rT},0 ${rT},${-rT} 0,${-rT} ${-rC},0 ${-rC},${rC} 0,${rC}`}
                          fill="rgba(225,29,72,0.06)"
                          className="stroke-rose-500/80"
                          strokeWidth="1.8"
                          strokeDasharray="6 3"
                        />
                        {/* Rankine Maximum Normal Stress Square */}
                        <rect
                          x={-rT}
                          y={-rT}
                          width={2 * rT}
                          height={2 * rT}
                          fill="none"
                          className="stroke-sky-500/80"
                          strokeWidth="1.6"
                          strokeDasharray="2 3"
                        />
                        {/* Tresca Hexagon */}
                        <polygon
                          points={`${rT},0 ${rT},${-rT} 0,${-rT} ${-rT},0 ${-rT},${rT} 0,${rT}`}
                          fill="none"
                          className="stroke-amber-500"
                          strokeWidth="2.1"
                          strokeDasharray="5 3"
                        />
                        {/* von Mises Ellipse */}
                        <ellipse
                          cx="0"
                          cy="0"
                          rx={vmRx}
                          ry={vmRy}
                          transform="rotate(-45)"
                          fill="rgba(15,118,110,0.08)"
                          className="stroke-teal-700 dark:stroke-teal-400"
                          strokeWidth="2.5"
                        />

                        {/* Radial loading ray from origin to current stress state */}
                        <line x1="0" y1="0" x2={px} y2={py} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" strokeDasharray="3 2" />
                        <circle
                          cx={px}
                          cy={py}
                          r="6"
                          className={failureCalc.fsVM < 1 ? 'fill-rose-600 stroke-white' : 'fill-amber-500 stroke-white'}
                          strokeWidth="2"
                        />
                        <text x="122" y="-6" className="fill-slate-500 text-[10px] font-mono">σ₁</text>
                        <text x="6" y="-128" className="fill-slate-500 text-[10px] font-mono">σ₂</text>
                      </svg>
                      {/* Compact Legend */}
                      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[10px] font-mono-tabular text-slate-600 dark:text-slate-300">
                        <span className="text-teal-700 dark:text-teal-400 font-bold">― von Mises</span>
                        <span className="text-amber-600 dark:text-amber-400 font-bold">╌ Tresca</span>
                        <span className="text-sky-600 dark:text-sky-400 font-bold">┈ Rankine</span>
                        <span className="text-rose-600 dark:text-rose-400 font-bold">╌ Mohr–Coulomb</span>
                      </div>
                    </div>

                    <div className="lg:col-span-6 space-y-2.5 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>σ₁</span><span dir="ltr" className="font-mono-tabular font-bold">{testSig1} MPa</span></div>
                        <input type="range" min={-350} max={350} step={10} value={testSig1} onChange={(e) => setTestSig1(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>σ₂</span><span dir="ltr" className="font-mono-tabular font-bold">{testSig2} MPa</span></div>
                        <input type="range" min={-350} max={350} step={10} value={testSig2} onChange={(e) => setTestSig2(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <div className="flex justify-between"><span><RichMathText text={"$\\sigma_Y / \\sigma_{ut}$"} /></span><span dir="ltr" className="font-mono-tabular font-bold">{colSigY}</span></div>
                          <input type="range" min={150} max={450} step={25} value={colSigY} onChange={(e) => setColSigY(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between"><span>σ<sub>uc</sub>/σ<sub>ut</sub></span><span dir="ltr" className="font-mono-tabular font-bold">{mcRatio.toFixed(1)}×</span></div>
                          <input type="range" min={1.0} max={3.0} step={0.2} value={mcRatio} onChange={(e) => setMcRatio(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
                        </div>
                      </div>

                      <div dir="ltr" className="grid grid-cols-2 gap-2 pt-1 font-mono-tabular text-left">
                        <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-2">
                          <div className="text-[10px] text-slate-500">von Mises FS</div>
                          <div className={`text-xs font-bold ${failureCalc.fsVM < 1 ? 'text-rose-600' : 'text-teal-700 dark:text-teal-400'}`}>
                            {failureCalc.fsVM.toFixed(2)} (σ<sub>vM</sub>={failureCalc.vm.toFixed(0)})
                          </div>
                        </div>
                        <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-2">
                          <div className="text-[10px] text-slate-500">Tresca FS</div>
                          <div className={`text-xs font-bold ${failureCalc.fsTresca < 1 ? 'text-rose-600' : 'text-amber-600 dark:text-amber-400'}`}>
                            {failureCalc.fsTresca.toFixed(2)} (max={failureCalc.tresca.toFixed(0)})
                          </div>
                        </div>
                        <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-2">
                          <div className="text-[10px] text-slate-500">Rankine FS</div>
                          <div className={`text-xs font-bold ${failureCalc.fsRankine < 1 ? 'text-rose-600' : 'text-sky-600 dark:text-sky-400'}`}>
                            {failureCalc.fsRankine.toFixed(2)} (|σ|={failureCalc.rankine.toFixed(0)})
                          </div>
                        </div>
                        <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-2">
                          <div className="text-[10px] text-slate-500">Mohr–Coulomb FS</div>
                          <div className={`text-xs font-bold ${failureCalc.fsMC < 1 ? 'text-rose-600' : 'text-emerald-600 dark:text-emerald-400'}`}>
                            {failureCalc.fsMC.toFixed(2)} (σ<sub>uc</sub>={(colSigY * mcRatio).toFixed(0)})
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* TOPIC 08: COMPOSITE MATERIALS + OFF-AXIS ANISOTROPY ANIMATOR */}
            {topic.interactiveKind === 'composite' && (() => {
              const E1 = compEf_GPa * compVf + compEm_GPa * (1 - compVf);
              const E2 = 1 / (compVf / compEf_GPa + (1 - compVf) / compEm_GPa);
              const e1Pts: string[] = [];
              const e2Pts: string[] = [];
              for (let i = 0; i <= 20; i++) {
                const vf = i / 20;
                const val1 = compEf_GPa * vf + compEm_GPa * (1 - vf);
                const val2 = 1 / (vf / compEf_GPa + (1 - vf) / compEm_GPa);
                const px = 42 + vf * 240;
                const py1 = 165 - Math.min(130, (val1 / Math.max(250, compEf_GPa)) * 130);
                const py2 = 165 - Math.min(130, (val2 / Math.max(250, compEf_GPa)) * 130);
                e1Pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py1.toFixed(1)}`);
                e2Pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py2.toFixed(1)}`);
              }
              const mx = 42 + compVf * 240;
              const my1 = 165 - Math.min(130, (E1 / Math.max(250, compEf_GPa)) * 130);
              return (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span>
                      {uiLang === 'fa'
                        ? 'آزمایشگاه قانون مخلوط‌های کامپوزیت (سختی طولی E₁ و عرضی E₂)'
                        : 'Composite Rule of Mixtures Explorer (E₁ Longitudinal vs E₂ Transverse)'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    <div className="lg:col-span-7 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                      <svg viewBox="0 0 310 195" className="w-full h-44 select-none">
                        <line x1="42" y1="165" x2="290" y2="165" className="stroke-slate-500" strokeWidth="1.6" />
                        <line x1="42" y1="165" x2="42" y2="24" className="stroke-slate-500" strokeWidth="1.6" />
                        <path d={e1Pts.join(' ')} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.8" />
                        <path d={e2Pts.join(' ')} fill="none" className="stroke-amber-500" strokeWidth="2.4" strokeDasharray="5 3" />
                        <circle cx={mx} cy={my1} r="5" className="fill-rose-600 stroke-white" strokeWidth="1.5" />
                        <text x="52" y="34" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[10px] font-bold">
                          E₁ = {E1.toFixed(1)} GPa · E₂ = {E2.toFixed(2)} GPa
                        </text>
                        <text x="285" y="182" textAnchor="end" className="fill-slate-500 font-mono-tabular text-[10px]">
                          <SvgSymText text={`V_f = ${(compVf * 100).toFixed(0)}%`} />
                        </text>
                      </svg>
                    </div>
                    <div className="lg:col-span-5 space-y-2.5 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between"><span><RichMathText text={"$V_f$"} /></span><span dir="ltr" className="font-mono-tabular font-bold">{(compVf * 100).toFixed(0)}%</span></div>
                        <input type="range" min={0.1} max={0.8} step={0.05} value={compVf} onChange={(e) => setCompVf(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span><RichMathText text={"$E_f$ (Fiber)"} /></span><span dir="ltr" className="font-mono-tabular font-bold">{compEf_GPa} GPa</span></div>
                        <input type="range" min={70} max={380} step={10} value={compEf_GPa} onChange={(e) => setCompEf_GPa(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span><RichMathText text={"$E_m$ (Matrix)"} /></span><span dir="ltr" className="font-mono-tabular font-bold">{compEm_GPa.toFixed(1)} GPa</span></div>
                        <input type="range" min={2.0} max={8.0} step={0.5} value={compEm_GPa} onChange={(e) => setCompEm_GPa(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                      </div>
                    </div>
                  </div>
                  <CompositeAnisotropyAnimator E1={E1} E2={E2} langMode={langMode} />
                </div>
              );
            })()}

            {/* TOPIC 09: SHEAR CENTER + DEDICATED SHEAR FLOW TWIST ANIMATOR */}
            {topic.interactiveKind === 'shear_center' && (() => {
              const e_mm = (3 * chanB_mm * chanB_mm) / (6 * chanB_mm + chanH_mm);
              return (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <Compass className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span>
                      {uiLang === 'fa'
                        ? 'تعیین موقعیت مرکز برش ناودانی (e = 3b² / (6b + h)) و انیمیشن شار برشی'
                        : 'C-Channel Shear Center Offset & Animated Shear Flow Explorer'}
                    </span>
                  </div>
                  <ShearCenterTwistAnimator
                    chanB_mm={chanB_mm}
                    chanH_mm={chanH_mm}
                    e_mm={e_mm}
                    langMode={langMode}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs items-center">
                    <div className="space-y-1">
                      <div className="flex justify-between"><span>{uiLang === 'fa' ? 'عرض بال b' : 'Flange Width b'}</span><span dir="ltr" className="font-mono-tabular font-bold">{chanB_mm} mm</span></div>
                      <input type="range" min={35} max={120} step={5} value={chanB_mm} onChange={(e) => setChanB_mm(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between"><span>{uiLang === 'fa' ? 'ارتفاع جان h' : 'Web Height h'}</span><span dir="ltr" className="font-mono-tabular font-bold">{chanH_mm} mm</span></div>
                      <input type="range" min={80} max={240} step={10} value={chanH_mm} onChange={(e) => setChanH_mm(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                    </div>
                    <div dir="ltr" className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 font-mono-tabular text-xs font-bold text-teal-700 dark:text-teal-300">
                      e = 3b²/(6b + h) = {e_mm.toFixed(2)} mm
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* TOPIC 10: FINITE ELEMENT METHOD (2D FRAME + 1D BAR) */}
            {topic.interactiveKind === 'fem' && (() => {
              const u2_mm = femP_kN / femK1;
              const u3_mm = femP_kN * (1 / femK1 + 1 / femK2);
              const shift2 = Math.min(24, u2_mm * 4.5);
              const shift3 = Math.min(54, u3_mm * 4.5);
              return (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                      <span>
                        {femMode === '2d_frame'
                          ? uiLang === 'fa'
                            ? 'شبیه‌ساز المان محدود قاب و خرپای دوبعدی (Direct Stiffness)'
                            : 'Interactive 2D Frame & Truss Direct Stiffness FEA Lab'
                          : uiLang === 'fa'
                          ? 'حل‌گر زنده المان محدود دوالمانه ۱D ([K]{u}={F})'
                          : 'Live 2-Element 1D Bar FEM Solver ([K]{u}={F})'}
                      </span>
                    </div>
                    <UniversityGlassTabs<'2d_frame' | '1d_bar'>
                      size="sm"
                      value={femMode}
                      onValueChange={setFemMode}
                      aria-label={uiLang === 'fa' ? 'حالت حل‌گر المان محدود' : 'FEM Solver Mode'}
                      options={[
                        {
                          value: '2d_frame',
                          label: uiLang === 'fa' ? 'قاب و خرپای ۲D' : '2D Frame & Truss',
                        },
                        {
                          value: '1d_bar',
                          label: uiLang === 'fa' ? 'میله دوالمانه ۱D' : '1D 2-Element Bar',
                        },
                      ]}
                    />
                  </div>
                  {femMode === '2d_frame' ? (
                    <Suspense fallback={<div className="h-64 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 animate-pulse" />}>
                      <Frame2DAnalyzer langMode={langMode} compact />
                    </Suspense>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                      <div className="lg:col-span-6 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
                        <svg viewBox="0 0 280 110" className="w-full h-28 select-none">
                          <rect x="20" y="25" width="12" height="60" className="fill-slate-400 dark:fill-slate-600" />
                          <rect x="32" y="42" width={85 + shift2} height="26" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                          <rect x={117 + shift2} y="47" width={85 + (shift3 - shift2)} height="16" className="fill-amber-500/25 stroke-amber-500" strokeWidth="2" />
                          <circle cx="32" cy="55" r="4" className="fill-slate-700 dark:fill-white" />
                          <circle cx={117 + shift2} cy="55" r="4.5" className="fill-teal-700 dark:fill-teal-300" />
                          <circle cx={202 + shift3} cy="55" r="4.5" className="fill-rose-600" />
                          <line x1={202 + shift3} y1="55" x2={252 + shift3 * 0.3} y2="55" className="stroke-rose-600" strokeWidth="2.4" />
                          <text x="140" y="96" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 font-mono-tabular text-[10px] font-bold">
                            u₂ = {u2_mm.toFixed(2)} mm · u₃ = {u3_mm.toFixed(2)} mm
                          </text>
                        </svg>
                      </div>
                      <div className="lg:col-span-6 space-y-2.5 text-xs">
                        <div className="space-y-1">
                          <div className="flex justify-between"><span>k₁ = (EA/L)₁</span><span dir="ltr" className="font-mono-tabular font-bold">{femK1} kN/mm</span></div>
                          <input type="range" min={20} max={120} step={5} value={femK1} onChange={(e) => setFemK1(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between"><span>k₂ = (EA/L)₂</span><span dir="ltr" className="font-mono-tabular font-bold">{femK2} kN/mm</span></div>
                          <input type="range" min={20} max={120} step={5} value={femK2} onChange={(e) => setFemK2(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between"><span>F₃ = P</span><span dir="ltr" className="font-mono-tabular font-bold">{femP_kN} kN</span></div>
                          <input type="range" min={20} max={240} step={10} value={femP_kN} onChange={(e) => setFemP_kN(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* TOPIC 11: UNSYMMETRICAL BENDING + DEDICATED 4-CORNER ANIMATOR */}
            {topic.interactiveKind === 'unsym_bend' && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                  <Compass className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  <span>
                    <RichMathText
                      text={
                        uiLang === 'fa'
                          ? 'انحراف محور خنثی و تنش گوشه‌های مقطع در خمش نامتقارن ($\\tan\\beta = (I_z/I_y)\\tan\\theta$)'
                          : 'Unsymmetrical Bending Neutral-Axis Rotation & Corner Stress Lab'
                      }
                    />
                  </span>
                </div>
                <UnsymBendingAnimator
                  b_mm={unsymB_mm}
                  h_mm={unsymH_mm}
                  thetaDeg={unsymThetaDeg}
                  langMode={langMode}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>{uiLang === 'fa' ? 'زاویه لنگر θ' : 'Moment Angle θ'}</span><span dir="ltr" className="font-mono-tabular font-bold">{unsymThetaDeg}°</span></div>
                    <input type="range" min={5} max={80} step={5} value={unsymThetaDeg} onChange={(e) => setUnsymThetaDeg(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>{uiLang === 'fa' ? 'عرض b' : 'Width b'}</span><span dir="ltr" className="font-mono-tabular font-bold">{unsymB_mm} mm</span></div>
                    <input type="range" min={30} max={120} step={10} value={unsymB_mm} onChange={(e) => setUnsymB_mm(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between"><span>{uiLang === 'fa' ? 'ارتفاع h' : 'Height h'}</span><span dir="ltr" className="font-mono-tabular font-bold">{unsymH_mm} mm</span></div>
                    <input type="range" min={40} max={160} step={10} value={unsymH_mm} onChange={(e) => setUnsymH_mm(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                  </div>
                </div>
              </div>
            )}

            {/* TOPIC 13: CURVED BEAMS (WINKLER–BACH) */}
            {topic.interactiveKind === 'curved_beam' && <CurvedBeamExplorer langMode={langMode} />}

            {/* TOPIC 14: LAMÉ THICK-WALLED CYLINDERS */}
            {topic.interactiveKind === 'thick_cylinder' && <ThickCylinderExplorer langMode={langMode} />}

            {/* TOPIC 15: BEAMS ON WINKLER ELASTIC FOUNDATIONS */}
            {topic.interactiveKind === 'elastic_foundation' && <ElasticFoundationExplorer langMode={langMode} />}

            {/* TOPIC 16: 3D LATERAL-TORSIONAL BUCKLING (LTB) + PLATE BUCKLING */}
            {topic.interactiveKind === 'ltb_plate' && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <Box className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span>
                      {uiLang === 'fa' ? (
                        <>شبیه‌ساز سه‌بعدی کمانش جانبی–پیچشی تیر I-شکل (W310×74) و لنگر بحرانی M<sub>cr</sub></>
                      ) : (
                        <>3D Lateral-Torsional Buckling (LTB) Simulator & Critical Moment M<sub>cr</sub> (W310×74)</>
                      )}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                    <div className="lg:col-span-7">
                      <Suspense fallback={<div className="h-[260px] rounded-xl bg-slate-100/80 dark:bg-slate-900/60 animate-pulse" />}>
                        <Advanced3DViewer
                          mode="ltb"
                          langMode={langMode}
                          ltbSlenderness={ltbCalc.ltbSlenderness}
                          theme={theme}
                        />
                      </Suspense>
                    </div>
                    <div className="lg:col-span-5 space-y-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>{uiLang === 'fa' ? <>طول مهارنشده جانبی L<sub>b</sub></> : <>Unbraced Length L<sub>b</sub></>}</span>
                          <span dir="ltr" className="font-mono-tabular font-bold">{ltbLb_m.toFixed(1)} m</span>
                        </div>
                        <input
                          type="range"
                          min={2.0}
                          max={10.0}
                          step={0.5}
                          value={ltbLb_m}
                          onChange={(e) => setLtbLb_m(Number(e.target.value))}
                          className="w-full accent-teal-700 cursor-pointer"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>{uiLang === 'fa' ? <>ضریب گرادیان لنگر C<sub>b</sub></> : <>Moment Gradient Factor C<sub>b</sub></>}</span>
                          <span dir="ltr" className="font-mono-tabular font-bold">{ltbCb.toFixed(2)}</span>
                        </div>
                        <input
                          type="range"
                          min={1.0}
                          max={2.2}
                          step={0.1}
                          value={ltbCb}
                          onChange={(e) => setLtbCb(Number(e.target.value))}
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                      </div>
                      <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 font-mono-tabular space-y-1">
                        <div className="text-[10px] text-slate-500">
                          {uiLang === 'fa' ? 'لنگر بحرانی الاستیک LTB' : 'Elastic LTB Critical Moment'}
                        </div>
                        <div dir="ltr" className="text-base font-bold text-teal-700 dark:text-teal-300">
                          M<sub>cr</sub> = {ltbCalc.Mcr_kNm.toFixed(1)} kN·m
                        </div>
                        <div className="text-[10px] text-slate-500 font-sans">
                          {uiLang === 'fa' ? (
                            <>کاهش L<sub>b</sub> با مهار جانبی بال فشاری، ظرفیت M<sub>cr</sub> را به‌شدت افزایش می‌دهد.</>
                          ) : (
                            <>Bracing the compression flange cuts L<sub>b</sub> and sharply boosts M<sub>cr</sub>.</>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <PlateBucklingExplorer langMode={langMode} />
              </div>
            )}

            {/* TOPIC 17: INELASTIC BUCKLING (ENGESSER, SHANLEY, AISC) */}
            {topic.interactiveKind === 'inelastic_buckling' && <InelasticBucklingExplorer langMode={langMode} />}

            {/* TOPIC 18: NONCIRCULAR BREDT-BATHO TORSION & HERTZIAN CONTACT */}
            {topic.interactiveKind === 'torsion_contact' && <TorsionContactExplorer langMode={langMode} />}
            </ViewportSection>

            {/* References Footer */}
            <div className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3 font-mono-tabular" dir="ltr">
              Sources: {topic.refs}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
