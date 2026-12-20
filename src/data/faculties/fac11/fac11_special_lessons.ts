import type { StandardUniversityLesson } from '../../university_lessons_types';
import { F11_BRIDGES_LESSON } from './f11_bridges_lesson';
import { F11_BRIDGE_DESIGN_LESSON } from './f11_bridge_design_lesson';
import { F11_TUNNELS_LESSON } from './f11_tunnels_lesson';
import { F11_UNDERGROUND_LESSON } from './f11_underground_lesson';
import { F11_TALL_LESSON } from './f11_tall_lesson';
import { F11_INDUSTRIAL_LESSON } from './f11_industrial_lesson';
import { F11_OFFSHORE_LESSON } from './f11_offshore_lesson';
import { F11_COASTAL_LESSON } from './f11_coastal_lesson';

export const FAC11_SPECIAL_LESSONS: Record<string, StandardUniversityLesson> = {
  f11_bridges: F11_BRIDGES_LESSON,

  f11_bridge_design: F11_BRIDGE_DESIGN_LESSON,

  f11_tunnels: F11_TUNNELS_LESSON,

  f11_underground: F11_UNDERGROUND_LESSON,

  f11_tall: F11_TALL_LESSON,

  f11_industrial: F11_INDUSTRIAL_LESSON,

  f11_offshore: F11_OFFSHORE_LESSON,

  f11_coastal: F11_COASTAL_LESSON,

  f11_special: {
    subtopicId: 'f11_special',
    facultyId: 'fac11',
    code: 'CE-997',
    titleFa: 'سازه‌های خاص: پوسته‌های جدارنازک کروی، گنبدها، رینگ کششی و سازه‌های کابلی/غشایی',
    titleEn: 'Special Structures: Thin Shell Membranes, Spherical Domes, Ring Beams & Cable/Tensile Roofs',
    prerequisitesFa: ['مخازن جدارنازک (فصل ۱۴)', 'لمینت‌ها و مصالح پیشرفته'],
    prerequisitesEn: ['Thin-walled shells (Ch. 14)', 'Composite laminae (Adv.)'],
    learningObjectivesFa: [
      'درک برتری راندمان «رفتار غشایی خالص» در پوسته‌های دوحالتی (گنبد کروی و هذلولوی–سهموی Hypar) نسبت به خمش دال مسطح.',
      'محاسبه نیروهای نصف‌النهاری ($N_\\phi$)، حلقوی ($N_\\theta$)، کشش رینگ پیرامونی و تغییر علامت تنش حلقوی در زاویه بحرانی $51.82^\\circ$.',
      'کنترل پدیده حساس کمانش غیرخطی پوسته‌های نازک ($q_{\\text{cr}}$ با ضریب تقلیل نقص هندسی) در کنار تحلیل کابل سهموی.',
    ],
    learningObjectivesEn: [
      'Explain why doubly curved thin shells achieve extreme span-to-thickness efficiency via pure membrane forces.',
      'Compute dome meridional thrust $N_\\phi$, hoop force $N_\\theta$, transition angle $51.82^\\circ$, and base ring-beam tension.',
      'Assess imperfection-sensitive thin-shell buckling pressure $q_{\\text{cr}}$ alongside parabolic cable sag geometry.',
    ],
    introductionFa:
      'چگونه یک گنبد بتنی به ضخامت تنها ۸ تا ۱۲ سانتی‌متر (نسبت ضخامت به دهانه کمتر از پوسته تخم‌مرغ!) می‌تواند دهانه ۶۰ متری یک ورزشگاه یا سالن همایش را بدون حتی یک ستون میانی بپوشاند؟ راز آن در انتقال بار از طریق تنش‌های محوری درون‌صفحه (Membrane Action) نه خمش است.',
    introductionEn:
      'Doubly curved thin concrete domes and tensile cable-membrane roofs span vast arenas with paper-thin thickness ratios by converting gravity into in-plane membrane action.',
    conceptualExplanationFa: [
      'در یک **پوسته کروی جدارنازک** تحت بار ثقلی یکنواخت $q$ روی سطح، نیروی نصف‌النهاری $N_\\phi$ از تاج تا تکیه‌گاه همواره **فشاری** است؛ اما نیروی حلقوی $N_\\theta$ تا زاویه $\\phi = 51.82^\\circ$ فشاری بوده و در زوایای تندتر ($\\phi > 51.82^\\circ$) به **کشش محیطی** تبدیل می‌شود!',
      'در لبه پایینی گنبد، رانش مایل $N_\\phi$ باید توسط یک **تیر رینگ کششی محیطی** ($T_{\\text{ring}}$) مهار شود تا لبه‌های گنبد به بیرون باز نشوند.',
      'نکته حیاتی در طراحی پوسته‌های جدارنازک بتنی یا آلومینیومی آن است که تنش فشاری غشایی معمولاً بسیار پایین است ($1\\text{–}4\\;\\text{MPa}$)، اما **کمانش ناگهانی پوسته** به دلیل نقص‌های هندسی ساخت و خزش بتن، طراحی را کنترل می‌کند.',
    ],
    conceptualExplanationEn: [
      'Under uniform dead weight, spherical dome meridional thrust $N_\\phi$ remains purely compressive while hoop force $N_\\theta$ switches from compression to tension beyond $\\phi = 51.82^\\circ$.',
      'A peripheral ring beam absorbs the outward horizontal thrust component $N_\\phi\\cos\\phi$ across the dome base.',
      'Thin shells fail by imperfection-sensitive snap-through buckling rather than pure crushing, requiring strict empirical knockdown safety factors.',
    ],
    definitions: [
      { termFa: 'عملکرد غشایی ($Membrane\\;Action$)', termEn: 'Shell Membrane Action', defFa: 'تحمل بارهای عمود بر سطح پوسته صرفاً با نیروهای کششی/فشاری مماس بر سطح و بدون ایجاد لنگر خمشی قابل ملاحظه.', defEn: 'Carrying surface loads through pure in-plane axial and shear stress resultants without bending.' },
      { termFa: 'ضریب تقلیل نقص هندسی ($Knockdown$)', termEn: 'Buckling Knockdown Factor', defFa: 'ضریبی تجربی ($\\sim 0.15\\text{–}0.30$) برای کاهش فشار کمانش تئوری خطی اویلر پوسته‌ها ناشی از ناصافی قالب و خزش بتن.', defEn: 'Empirical reduction multiplier accounting for real-world imperfection sensitivity in shell buckling.' },
    ],
    formulas: [
      { nameFa: 'نیروهای غشایی گنبد کروی تحت وزن یکنواخت $q$', nameEn: 'Spherical Dome Membrane Forces', latex: 'N_\\phi = \\frac{-q\\,R}{1+\\cos\\phi},\\qquad N_\\theta = -q\\,R\\left(\\cos\\phi - \\frac{1}{1+\\cos\\phi}\\right),\\qquad T_{\\text{ring}} = |N_\\phi|R\\sin\\phi\\cos\\phi', symbolsFa: '$R$: شعاع انحنای گنبد ($\\text{m}$)، $\\phi$: زاویه از راس تاج تا لبه.', symbolsEn: '$R$: sphere radius (m); $\\phi$: half-opening angle from apex.' },
      { nameFa: 'فشار بحرانی کمانش پوسته‌های کروی جدارنازک', nameEn: 'Knockdown Thin-Shell Buckling Capacity', latex: 'q_{\\text{cr}} \\approx 0.25\\,E\\left(\\frac{t}{R}\\right)^2', symbolsFa: '$t$: ضخامت پوسته، $E$: مدول الاستیسیته کوتاه/بلندمدت پوسته.', symbolsEn: '$t$: shell thickness, $E$: effective shell modulus.' },
    ],
    units: [
      { quantityFa: 'نیروی غشایی ($N_\\phi, N_\\theta$)', quantityEn: 'Membrane Force Resultant', siUnit: 'kN/m', noteFa: 'تقسیم بر ضخامت بر حسب $\\text{mm}$ مستقیماً تنش به $\\text{MPa}$ می‌دهد', noteEn: 'Divide $\\text{kN/m}$ by thickness in mm directly for MPa' },
      { quantityFa: 'رینگ کششی پای گنبد ($T_{\\text{ring}}$)', quantityEn: 'Ring Tension', siUnit: 'kN', noteFa: 'در گنبدهای بتنی اغلب پس‌کشیده می‌شود تا ترک نخورد', noteEn: 'Often post-tensioned to keep concrete uncracked' },
    ],
    workedExample: {
      titleFa: 'تحلیل غشایی، نیروی رینگ محیطی و کمانش گنبد بتنی ۲۸ متری',
      titleEn: 'Membrane Forces, Ring Tension & Buckling of a 28 m Spherical Concrete Dome',
      givenFa: 'یک گنبد کروی بتنی با شعاع $R=28\\;\\text{m}$، نیم‌زاویه بازشدگی $\\phi=38^\\circ$، ضخامت $t=120\\;\\text{mm}$ و مدول $E=28\\;\\text{GPa}$ تحت بار سطحی کل $q=4.5\\;\\text{kPa}$ است. مقادیر $N_\\phi$، $T_{\\text{ring}}$ و ضریب اطمینان کمانش را محاسبه کنید.',
      givenEn: 'Given spherical dome $R=28\\;\\text{m}, \\phi=38^\\circ, t=120\\;\\text{mm}, E=28\\;\\text{GPa}, q=4.5\\;\\text{kPa}$, compute $N_\\phi$, $T_{\\text{ring}}$, and $FS_{\\text{buckling}}$.',
      steps: [
        { fa: 'نیروهای غشایی نصف‌النهاری و کشش رینگ پای گنبد:', en: 'Compute edge meridional thrust and base ring tension:', latex: 'N_\\phi = \\frac{-4.5(28)}{1+\\cos 38^\\circ} = -70.5\\;\\text{kN/m},\\qquad T_{\\text{ring}} = 70.5(28)\\sin 38^\\circ\\cos 38^\\circ = 957.9\\;\\text{kN}' },
        { fa: 'برآورد فشار بحرانی کمانش پوسته با ضریب نقص ۰.۲۵:', en: 'Evaluate knockdown shell buckling capacity:', latex: 'q_{\\text{cr}} = 0.25(28\\times 10^6)\\left(\\frac{0.12}{28}\\right)^2 = 128.6\\;\\text{kPa} \\implies FS_{\\text{buckling}} = \\frac{128.6}{4.5} = 28.6' },
      ],
      answerFa: 'فشار لبه گنبد تنها $70.5\\;\\text{kN/m}$ ($0.59\\;\\text{MPa}$)، کشش رینگ محیطی $957.9\\;\\text{kN}$ و ضریب اطمینان کمانش پوسته برابر $28.6$ است.',
      answerEn: 'Edge compression is just $0.59\\;\\text{MPa}$, base ring tension is $957.9\\;\\text{kN}$, and shell buckling safety factor is $28.6$.',
    },
    diagramType: 'spec_shell_cable',
    diagramCaptionFa: 'انتقال نیروهای غشایی گنبد کروی به رینگ کششی پیرامونی و مدل کابل سهموی معلق.',
    diagramCaptionEn: 'Spherical dome membrane thrust ring alongside parabolic suspended cable span.',
    commonMistakesFa: ['فراموش کردن خمش موضعی لبه (Edge Disturbance Bending) در محل اتصال پوسته بسیار نازک به رینگ صلب که نیازمند ضخیم‌شدگی تدریجی لبه پوسته است.', 'رها کردن گنبد با زاویه بیشتر از ۵۱.۸ درجه بدون میلگرد حلقوی کششی در یک‌سوم پایینی.'],
    commonMistakesEn: ['Neglecting edge-disturbance bending moments at stiff ring-beam junctions without gradual shell thickening.', 'Omitting circumferential tension steel below $\\phi = 51.82^\\circ$ in tall spherical domes.'],
    practicalNotesFa: ['برای تحلیل همزمان گنبدهای کروی و کابل‌های معلق می‌توانید از مد پنجم ابزار ۲۷ (`shell_cable_spatial`) و همچنین مبحث پیشرفته لمینت‌های کامپوزیت استفاده کنید.'],
    practicalNotesEn: ['Explore dome buckling and ring tension in Tool #27 Mode 5 (`shell_cable_spatial`) alongside the Advanced Composites lab.'],
    exercises: [
      {
        id: 'f11_ex_sp1',
        questionFa: 'در یک گنبد کروی دقیقاً در چه زاویه‌ای ($\\phi$) از راس گنبد، نیروی حلقوی $N_\\theta$ صفر می‌شود؟',
        questionEn: 'At what opening angle $\\phi$ measured from the apex does spherical dome hoop force $N_\\theta$ equal zero?',
        solutionFa: 'با صفر گذاشتن $\\cos\\phi - 1/(1+\\cos\\phi) = 0$ معادله $\\cos^2\\phi + \\cos\\phi - 1 = 0$ به دست می‌آید که ریشه مثبت آن $\\cos\\phi = (\\sqrt{5}-1)/2 = 0.618$ و $\\phi = 51.83^\\circ$ است.',
        solutionEn: 'Solving $\\cos^2\\phi + \\cos\\phi - 1 = 0$ gives the golden ratio $\\cos\\phi = 0.618$, or $\\phi = 51.83^\\circ$.',
        solutionLatex: '\\cos\\phi = \\frac{\\sqrt{5}-1}{2} \\approx 0.6180 \\implies \\phi \\approx 51.83^\\circ',
      },
    ],
    summaryFa: 'پوسته‌های دوحالتی و سازه‌های کششی–کابلی با جایگزینی خمش توسط نیروهای خالص درون‌صفحه و کششی، بیشترین دهانه را با کمترین مصالح پوشش می‌دهند.',
    summaryEn: 'Doubly curved shells and tensile cables replace inefficient bending with pure axial/membrane action for ultra-efficient long spans.',
    references: ['Billington, D.P. Thin Shell Concrete Structures; Zingoni, A. Shell Structures in Civil Engineering; Leonhardt, F. Bridges & Cable Roofs.'],
    recommendedCalcId: 'special_structures_lab',
    recommendedSpecialMode: 'shell_cable_spatial',
  },
};
