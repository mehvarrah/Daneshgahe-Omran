import React, { Suspense, lazy, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  ImageOff,
  Layers,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Table2,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import { UniversityGlassButton } from '../university-glass';
const StructuralAnimationStudio = lazy(() =>
  import('../structural/StructuralAnimationStudio').then((m) => ({ default: m.StructuralAnimationStudio }))
);
const Fac01LessonPodcastPlayer = lazy(() =>
  import('../lesson/Fac01PodcastPlayer').then((m) => ({ default: m.Fac01LessonPodcastPlayer }))
);

interface MechanicsIntroViewProps {
  langMode: LangMode;
  onOpenChapter: (chId: string) => void;
  onOpenChapters: () => void;
  onOpenFaculty1?: () => void;
  onBackHome: () => void;
}

interface MaterialSpec {
  id: 'steel' | 'aluminum' | 'timber';
  nameFa: string;
  nameEn: string;
  E_GPa: number;
  sigmaY_MPa: number;
  color: string;
  descFa: string;
  descEn: string;
}

const MATERIALS: MaterialSpec[] = [
  {
    id: 'steel',
    nameFa: 'فولاد ساختمانی (A36)',
    nameEn: 'Structural Steel (A36)',
    E_GPa: 200,
    sigmaY_MPa: 250,
    color: '#0F766E',
    descFa: 'سختی و استحکام بالا — رایج‌ترین مصالح سازه‌های فلزی و پل‌ها',
    descEn: 'High stiffness and yield strength — standard for bridges and frames',
  },
  {
    id: 'aluminum',
    nameFa: 'آلومینیوم مهندسی (6061-T6)',
    nameEn: 'Aluminum (6061-T6)',
    E_GPa: 69,
    sigmaY_MPa: 275,
    color: '#0284C7',
    descFa: 'استحکام بالا ولی مدول الاستیسیته حدود یک‌سوم فولاد (کشش بیشتر زیر بار یکسان)',
    descEn: 'High strength with ~1/3 steel stiffness (stretches ~3× more under equal load)',
  },
  {
    id: 'timber',
    nameFa: 'چوب مهندسی (کاج سازه‌ای)',
    nameEn: 'Structural Timber (Pine)',
    E_GPa: 11,
    sigmaY_MPa: 40,
    color: '#0066D6',
    descFa: 'سبک و در دسترس، ولی با تنش تسلیم و سختی بسیار پایین‌تر از فلزات',
    descEn: 'Lightweight natural material with lower strength and stiffness',
  },
];

export const MechanicsIntroView: React.FC<MechanicsIntroViewProps> = ({
  langMode,
  onOpenChapter,
  onOpenChapters,
  onOpenFaculty1,
  onBackHome,
}) => {
  const isFa = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  // Interactive Statics vs Mechanics of Materials Bar Lab
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [loadKN, setLoadKN] = useState<number>(45);
  const [diameterMM, setDiameterMM] = useState<number>(18);
  const [materialId, setMaterialId] = useState<MaterialSpec['id']>('steel');
  const rodLengthMM = 2000; // 2.0 m

  const material = useMemo(
    () => MATERIALS.find((m) => m.id === materialId) || MATERIALS[0],
    [materialId]
  );

  const lab = useMemo(() => {
    const areaMM2 = (Math.PI * diameterMM * diameterMM) / 4;
    const loadN = loadKN * 1000;
    const stressMPa = loadN / areaMM2; // N/mm^2 = MPa
    const E_MPa = material.E_GPa * 1000;
    const strain = stressMPa / E_MPa;
    const deltaMM = (loadN * rodLengthMM) / (E_MPa * areaMM2);
    const fs = material.sigmaY_MPa / Math.max(stressMPa, 0.001);

    let status: 'safe' | 'caution' | 'yielded' = 'safe';
    if (fs < 1.0) status = 'yielded';
    else if (fs < 1.5) status = 'caution';

    // Exaggerated visual stretch in SVG (0 to 46px) so user clearly perceives stiffness differences
    const visualStretchPx = Math.min(46, Math.max(1.5, deltaMM * 3.8));
    const visualWidthPx = Math.max(12, Math.min(34, diameterMM * 0.95));

    return {
      areaMM2,
      stressMPa,
      strainMicro: strain * 1e6,
      deltaMM,
      fs,
      status,
      visualStretchPx,
      visualWidthPx,
    };
  }, [loadKN, diameterMM, material]);

  const statusColors =
    lab.status === 'yielded'
      ? {
          rodFill: '#F43F5E',
          rodStroke: '#BE123C',
          badgeClass:
            'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
          labelFa: 'تسلیم یا گسیختگی! (تنش از حد مجاز فراتر رفت)',
          labelEn: 'Yielded / Unsafe! Stress exceeds material limit',
        }
      : lab.status === 'caution'
      ? {
          rodFill: '#007AFF',
          rodStroke: '#0066D6',
          badgeClass:
            'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
          labelFa: 'نزدیک مرز تسلیم (ضریب اطمینان کمتر از ۱.۵)',
          labelEn: 'Near Yield Margin (Factor of Safety < 1.5)',
        }
      : {
          rodFill: '#0D9488',
          rodStroke: '#0F766E',
          badgeClass:
            'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
          labelFa: 'طراحی ایمن و الاستیک (میله پس از برداشتن بار برمی‌گردد)',
          labelEn: 'Safe & Elastic Design (Returns to original length)',
        };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="uni-panel px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="uni-kicker flex flex-wrap items-center gap-2">
          <button type="button" onClick={onBackHome} className="hover:text-[#173B59] dark:hover:text-[#64B5FF] cursor-pointer">
            {isFa ? 'خانه' : 'Home'}
          </button>
          {onOpenFaculty1 && (
            <>
              <span aria-hidden="true">/</span>
              <button type="button" onClick={onOpenFaculty1} className="hover:text-[#173B59] dark:hover:text-[#64B5FF] cursor-pointer">
                {isFa ? 'دانشکده ۱ (استاتیک و مصالح)' : 'Faculty 1 (Statics & Mechanics)'}
              </button>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-[#173B59] dark:text-[#E6EDF3] font-semibold">
            {t('فصل ۰: اصلاً مقاومت مصالح چیست؟', 'Chapter 0: What Is Mechanics of Materials?')}
          </span>
        </div>

        <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenChapter('ch01')}
 className="bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]"
 >
          <span>{t('ورود به فصل ۱ (تنش)', 'Start Chapter 1 (Stress)')}</span>
          {isFa ? <ArrowLeft className="w-3.5 h-3.5 text-white" /> : <ArrowRight className="w-3.5 h-3.5 text-white" />}
        </UniversityGlassButton>
      </div>

      <Suspense fallback={<div className="h-72 rounded-3xl lg-card animate-pulse" />}>
        <Fac01LessonPodcastPlayer lessonId="f1_stress_strain" isFa={isFa} />
      </Suspense>

      {/* Hero: Clear Definition & Real-World Intuition + Laboratory Photo */}
      <section className="uni-panel p-5 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="uni-kicker inline-flex items-center gap-2 font-bold text-[#173B59] dark:text-[#64B5FF]">
              <BookOpen className="w-4 h-4 text-[#007AFF]" />
              <span>{t('فصل صفر · پیش‌نیاز و شهود مهندسی', 'Chapter 0 · Engineering Intuition & Foundations')}</span>
            </div>

            <h1 className="uni-h1 sm:text-3xl">
              {langMode === 'en'
                ? 'What Is Mechanics of Materials — And Why Do Engineers Need It?'
                : 'مقاومت مصالح دقیقاً چیست و چرا پایه تمام طراحی‌های مهندسی است؟'}
            </h1>

            {langMode === 'bi' && (
              <p className="text-sm font-semibold text-[#173B59] dark:text-[#64B5FF]" dir="ltr">
                What Is Mechanics of Materials? Understanding Internal Forces, Stress, Strain & Safe Design
              </p>
            )}

            <p className="uni-body">
              {langMode === 'en'
                ? 'In Statics, we pretend objects are perfectly rigid—they never stretch, bend, twist, or break. In the real world, every beam, cable, shaft, and bone deforms under load. Mechanics of Materials (Strength of Materials) bridges forces and geometry with real material behavior to tell us two vital things: (1) Will it break? and (2) How much will it deform?'
                : 'در درس استاتیک فرض می‌کردیم اجسام کاملاً صلب هستند؛ یعنی هر چقدر نیرو به یک تیر یا میله وارد شود، نه کش می‌آید، نه خم می‌شود و نه می‌شکند! اما در دنیای واقعی هر جسمی زیر بار تغییر شکل می‌دهد و ظرفیت مشخصی دارد. علم «مقاومت مصالح» (Mechanics of Materials) رفتار درونی اجسام واقعی را بررسی می‌کند تا پیش از ساخت پل، ساختمان، خودرو یا هواپیما به دو سؤال حیاتی پاسخ دهد: ۱) آیا قطعه زیر بار می‌شکند؟ ۲) چقدر کش می‌آید، خم می‌شود یا می‌پیچد؟'}
            </p>
          </div>

          <figure className="lg:col-span-5 study-figure">
            <div className="study-plate aspect-[4/3]">
              {!heroImgFailed ? (
                <img
                  src="/images/mechanics/mech_tensile_utm_specimen.webp"
                  alt={
                    langMode === 'en'
                      ? 'Universal Testing Machine pulling a ductile steel specimen'
                      : 'آزمایش کشش نمونه فولادی در دستگاه یونیورسال مقاومت مصالح'
                  }
                  width={1200}
                  height={896}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center text-slate-500 dark:text-slate-400">
                  <ImageOff className="w-6 h-6 text-slate-400" />
                  <span className="text-xs font-semibold">
                    {t('آزمایش کشش در دستگاه UTM', 'UTM Tensile Test Specimen')}
                  </span>
                </div>
              )}
            </div>
            <figcaption className="p-3 text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/80 dark:border-slate-800">
              {t(
                'آزمایش واقعی مقاومت مصالح: کشش نمونه فولادی در دستگاه UTM تا مرحله گلویی‌شدن برای سنجش هم‌زمان استحکام (σ) و تغییرطول (δ).',
                'Real laboratory mechanics test: pulling a steel coupon with an extensometer to capture both strength (σ) and deformation (δ).'
              )}
            </figcaption>
          </figure>
        </div>

        {/* Comparison Table: Statics vs. Mechanics of Materials */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-800 dark:text-teal-300">
            <Table2 className="w-4 h-4 shrink-0" />
            <span>{t('جدول مقایسه سریع: استاتیک در برابر مقاومت مصالح', 'Quick Comparison: Statics vs. Mechanics of Materials')}</span>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto bg-white dark:bg-[#0B1722]">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="bg-slate-100/90 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100">
                  <th className="px-3.5 py-2.5 font-bold whitespace-nowrap">{isFa ? 'معیار مقایسه' : 'Comparison Criterion'}</th>
                  <th className="px-3.5 py-2.5 font-bold whitespace-nowrap">{isFa ? 'استاتیک (Statics)' : 'Statics'}</th>
                  <th className="px-3.5 py-2.5 font-bold whitespace-nowrap">{isFa ? 'مقاومت مصالح (Strength of Materials)' : 'Mechanics of Materials'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 font-mono-tabular">
                <tr>
                  <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">{isFa ? 'فرض مدل جسم' : 'Body Idealization'}</td>
                  <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                    <RichMathText text={isFa ? 'جسم کاملاً صلب (بدون تغییرشکل)' : 'Perfectly rigid body ($\\delta = 0$)'} />
                  </td>
                  <td className="px-3.5 py-2.5 text-teal-800 dark:text-teal-300 font-semibold">
                    <RichMathText text={isFa ? 'جسم تغییرشکل‌پذیر واقعی ($E, G, \\nu$)' : 'Deformable real body ($E, G, \\nu$)'} />
                  </td>
                </tr>
                <tr className="bg-teal-50/40 dark:bg-teal-950/15">
                  <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">{isFa ? 'خروجی اصلی تحلیل' : 'Primary Outputs'}</td>
                  <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">{isFa ? 'عکس‌العمل تکیه‌گاه و نیروهای خارجی' : 'Support reactions & external resultants'}</td>
                  <td className="px-3.5 py-2.5 text-teal-800 dark:text-teal-300 font-semibold">
                    <RichMathText text={isFa ? 'تنش ($\\sigma, \\tau$)، کرنش ($\\varepsilon, \\gamma$) و خیز/تغییرطول' : 'Internal stress ($\\sigma,\\tau$), strain ($\\varepsilon,\\gamma$) & deflection'} />
                  </td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">{isFa ? 'توانایی حل سازه نامعین' : 'Indeterminate Systems'}</td>
                  <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                    <RichMathText text={isFa ? 'فقط سازه‌های معین استاتیکی ($\\sum F=0, \\sum M=0$)' : 'Determinate only ($\\sum F=0, \\sum M=0$)'} />
                  </td>
                  <td className="px-3.5 py-2.5 text-teal-800 dark:text-teal-300 font-semibold">{isFa ? 'حل سازه‌های نامعین با معادلات سازگاری هندسی' : 'Solves indeterminate beams/bars via compatibility'}</td>
                </tr>
                <tr className="bg-teal-50/40 dark:bg-teal-950/15">
                  <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">{isFa ? 'نقش در طراحی ایمن' : 'Design Decision'}</td>
                  <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">{isFa ? 'فقط مقدار بار روی قطعه را می‌دهد' : 'Determines force carried by member'}</td>
                  <td className="px-3.5 py-2.5 text-teal-800 dark:text-teal-300 font-semibold">
                    <RichMathText text={isFa ? 'انتخاب مقطع ایمن، ابعاد، جنس و ضریب اطمینان ($FS$)' : 'Sizes cross-section, material & Factor of Safety ($FS$)'} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 4 Everyday Examples */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {[
            {
              titleFa: 'پل و تیرهای ساختمان',
              titleEn: 'Bridges & Floor Beams',
              descFa: 'وقتی کامیونی از روی پل رد می‌شود، عرشه پل چند میلی‌متر خم می‌شود. مقاومت مصالح ضخامت تیر را طوری تعیین می‌کند که نه بشکند و نه لرزش آزاردهنده داشته باشد.',
              descEn: 'Determines beam depth so bridges carry traffic without cracking or sagging excessively.',
              tagFa: 'خمش و برش',
              tagEn: 'Bending & Shear',
            },
            {
              titleFa: 'کابل جرثقیل و آسانسور',
              titleEn: 'Crane & Elevator Cables',
              descFa: 'کابل فولادی تحت کشش بار قرار می‌گیرد. اگر سطح مقطع کابل خیلی کم باشد، کش می‌آید و پاره می‌شود؛ اگر زیادی ضخیم باشد، هزینه‌بر و سنگین می‌شود.',
              descEn: 'Balances cable diameter between safety against snapping and weight/cost efficiency.',
              tagFa: 'کشش محوری',
              tagEn: 'Axial Tension',
            },
            {
              titleFa: 'میل‌لنگ و شفت موتور',
              titleEn: 'Drive Shafts & Axles',
              descFa: 'موتور گشتاور پیچشی به محور منتقل می‌کند. مقاومت مصالح قطر شفت را طوری طراحی می‌کند که دچار پیچ‌خوردگی بیش‌ازحد یا بریدگی نشود.',
              descEn: 'Sizes rotating shafts to transmit engine torque without excessive twist or shear failure.',
              tagFa: 'پیچش',
              tagEn: 'Torsion',
            },
            {
              titleFa: 'ستون‌ها و قوطی نوشابه',
              titleEn: 'Columns & Thin Shells',
              descFa: 'یک خط‌کش پلاستیکی را از دو سر فشار دهید؛ قبل از له شدن، ناگهان به پهلو کمانش می‌کند! ستون‌های لاغر نیز همین رفتار ناپایداری را دارند.',
              descEn: 'Predicts sudden sideways buckling of slender columns well before the material crushes.',
              tagFa: 'کمانش و فشار',
              tagEn: 'Buckling',
            },
          ].map((ex, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] p-4 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1.5">
                <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60">
                  {langMode === 'en' ? ex.tagEn : ex.tagFa}
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t(ex.titleFa, ex.titleEn)}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {langMode === 'en' ? ex.descEn : ex.descFa}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Comparison Lab: Statics (Rigid) vs Mechanics of Materials (Deformable) */}
      <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
              <SlidersHorizontal className="w-4 h-4" />
              <span>{t('آزمایشگاه مقایسه زنده', 'Interactive Visual Comparison')}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {t(
                'تفاوت استاتیک (جسم صلب) با مقاومت مصالح (جسم واقعی)',
                'Statics (Rigid Body) vs. Mechanics of Materials (Real Deformable Body)'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {langMode === 'en'
                ? 'Adjust the pulling load, rod diameter, and material below to see what Statics ignores and what Mechanics of Materials predicts.'
                : 'نیروی کششی، قطر میله و جنس مصالح را تغییر دهید تا ببینید استاتیک چه چیزی را نادیده می‌گیرد و مقاومت مصالح چگونه تغییر طول و ایمنی قطعه را محاسبه می‌کند.'}
            </p>
          </div>

          <div className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${statusColors.badgeClass}`}>
            {lab.status === 'safe' ? (
              <ShieldCheck className="w-4 h-4 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            )}
            <span>{langMode === 'en' ? statusColors.labelEn : statusColors.labelFa}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          {/* Load Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>{t('نیروی کششی (P)', 'Pulling Load (P)')}</span>
              <span dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-300">
                {loadKN} kN
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={140}
              step={1}
              value={loadKN}
              onChange={(e) => setLoadKN(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono-tabular" dir="ltr">
              <span>5 kN</span>
              <span>70 kN</span>
              <span>140 kN</span>
            </div>
          </div>

          {/* Diameter Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>{t('قطر میله (d) · طول ۲ متر', 'Rod Diameter (d) · L = 2 m')}</span>
              <span dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-300">
                {diameterMM} mm (A = {lab.areaMM2.toFixed(0)} mm²)
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={36}
              step={1}
              value={diameterMM}
              onChange={(e) => setDiameterMM(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono-tabular" dir="ltr">
              <span>10 mm</span>
              <span>22 mm</span>
              <span>36 mm</span>
            </div>
          </div>

          {/* Material Selector */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t('جنس میله (خواص ماده)', 'Material Selection')}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {MATERIALS.map((m) => {
                const active = m.id === materialId;
                return (
                  <button
 key={m.id}
 type="button"
 onClick={() => setMaterialId(m.id)}
 className={`px-2 py-2 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
 active
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-500'
 }`}
 >
                    {m.id === 'steel'
                      ? isFa
                        ? 'فولاد'
                        : 'Steel'
                      : m.id === 'aluminum'
                      ? isFa
                        ? 'آلومینیوم'
                        : 'Aluminum'
                      : isFa
                      ? 'چوب'
                      : 'Timber'}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              {langMode === 'en' ? material.descEn : material.descFa}
            </p>
          </div>
        </div>

        {/* Side-by-Side SVG Visual Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left Panel: Statics */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0C161A] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {t('۱. دیدگاه استاتیک (فرض صلب)', '1. Statics View (Rigid Body)')}
              </span>
              <span dir="ltr" className="font-mono-tabular text-xs font-semibold text-slate-500 dark:text-slate-400">
                δ = 0.00 mm
              </span>
            </div>

            <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 overflow-hidden">
              <svg viewBox="0 0 320 220" className="w-full h-56 select-none">
                {/* Support ceiling */}
                <rect x="65" y="16" width="190" height="10" fill="#64748B" rx="2" />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <line
                    key={i}
                    x1={76 + i * 24}
                    y1="16"
                    x2={86 + i * 24}
                    y2="8"
                    stroke="#94A3B8"
                    strokeWidth="2"
                  />
                ))}

                {/* Upward Reaction Force R */}
                <line x1="160" y1="26" x2="160" y2="6" stroke="#0F766E" strokeWidth="2.5" />
                <polygon points="160,2 155,10 165,10" fill="#0F766E" />
                <text x="172" y="13" fontSize="11" fontWeight="700" fill="#0F766E">
                  R = {loadKN} kN
                </text>

                {/* Rigid Rod (fixed length = 116px always) */}
                <rect
                  x={160 - lab.visualWidthPx / 2}
                  y="26"
                  width={lab.visualWidthPx}
                  height="116"
                  rx="2"
                  fill="#94A3B8"
                  stroke="#475569"
                  strokeWidth="2"
                />
                <text x="160" y="88" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                  RIGID
                </text>

                {/* Downward Load Arrow P */}
                <line x1="160" y1="142" x2="160" y2="188" stroke="#007AFF" strokeWidth="3" />
                <polygon points="160,196 154,184 166,184" fill="#007AFF" />
                <text x="160" y="211" textAnchor="middle" fontSize="12" fontWeight="700" fill="#007AFF">
                  P = {loadKN} kN
                </text>

                {/* Fixed L dimension */}
                <line x1="92" y1="26" x2="92" y2="142" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3 3" />
                <text x="84" y="88" textAnchor="end" fontSize="11" fill="#64748B">
                  L = 2.00 m
                </text>
              </svg>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {langMode === 'en'
                ? 'Statics computes the support reaction R = P accurately, but ignores material, stress, stretch, and failure!'
                : 'استاتیک فقط نیروی تکیه‌گاه (R = P) را درست به دست می‌آورد؛ فرقی ندارد میله از فولاد باشد یا چوب نازک، در استاتیک نه کش می‌آید و نه می‌شکند!'}
            </p>
          </div>

          {/* Right Panel: Mechanics of Materials */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0C161A] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-teal-700 dark:text-teal-300">
                {t('۲. دیدگاه مقاومت مصالح (جسم واقعی)', '2. Mechanics of Materials (Real Body)')}
              </span>
              <span dir="ltr" className="font-mono-tabular text-xs font-bold text-teal-700 dark:text-teal-300">
                δ = {lab.deltaMM.toFixed(2)} mm
              </span>
            </div>

            <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 overflow-hidden">
              <svg viewBox="0 0 320 220" className="w-full h-56 select-none">
                {/* Support ceiling */}
                <rect x="65" y="16" width="190" height="10" fill="#64748B" rx="2" />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <line
                    key={i}
                    x1={76 + i * 24}
                    y1="16"
                    x2={86 + i * 24}
                    y2="8"
                    stroke="#94A3B8"
                    strokeWidth="2"
                  />
                ))}

                {/* Original unstretched reference marker */}
                <line
                  x1="108"
                  y1="142"
                  x2="212"
                  y2="142"
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
                <text x="104" y="145" textAnchor="end" fontSize="10" fill="#64748B">
                  L₀
                </text>

                {/* Deformable Rod */}
                <rect
                  x={160 - lab.visualWidthPx / 2}
                  y="26"
                  width={lab.visualWidthPx}
                  height={116 + lab.visualStretchPx}
                  rx="2"
                  fill={statusColors.rodFill}
                  fillOpacity="0.86"
                  stroke={statusColors.rodStroke}
                  strokeWidth="2"
                />

                {/* Section Cut Line showing Internal Stress */}
                <line
                  x1={160 - lab.visualWidthPx / 2 - 12}
                  y1="82"
                  x2={160 + lab.visualWidthPx / 2 + 12}
                  y2="82"
                  stroke="#0F172A"
                  strokeWidth="1.5"
                  strokeDasharray="3 2"
                />
                <text x={160 + lab.visualWidthPx / 2 + 16} y="85" fontSize="10" fontWeight="700" fill={statusColors.rodStroke}>
                  σ = {lab.stressMPa.toFixed(1)} MPa
                </text>

                {/* Elongation δ bracket */}
                <line
                  x1="214"
                  y1="142"
                  x2="214"
                  y2={142 + lab.visualStretchPx}
                  stroke="#007AFF"
                  strokeWidth="2"
                />
                <line x1="208" y1="142" x2="220" y2="142" stroke="#007AFF" strokeWidth="1.5" />
                <line
                  x1="208"
                  y1={142 + lab.visualStretchPx}
                  x2="220"
                  y2={142 + lab.visualStretchPx}
                  stroke="#007AFF"
                  strokeWidth="1.5"
                />
                <text
                  x="226"
                  y={142 + lab.visualStretchPx / 2 + 4}
                  fontSize="11"
                  fontWeight="700"
                  fill="#007AFF"
                >
                  δ = {lab.deltaMM.toFixed(2)} mm
                </text>

                {/* Downward Load Arrow P */}
                <line
                  x1="160"
                  y1={142 + lab.visualStretchPx}
                  x2="160"
                  y2={172 + lab.visualStretchPx}
                  stroke="#007AFF"
                  strokeWidth="3"
                />
                <polygon
                  points={`160,${180 + lab.visualStretchPx} 154,${168 + lab.visualStretchPx} 166,${168 + lab.visualStretchPx}`}
                  fill="#007AFF"
                />
                <text
                  x="160"
                  y={195 + lab.visualStretchPx}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#007AFF"
                >
                  P = {loadKN} kN
                </text>
              </svg>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {langMode === 'en'
                ? 'Mechanics of Materials tracks internal stress (P/A), elongation (PL/EA), and compares stress against material yield limit!'
                : 'مقاومت مصالح شدت نیروی درونی (تنش σ = P/A)، مقدار کشیدگی واقعی (δ) و ضریب ایمنی قطعه را نسبت به مقاومت مصالح انتخابی می‌سنجد.'}
            </p>
          </div>
        </div>

        {/* Live Textbook Formula Readout Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('تنش عمودی درونی', 'Internal Normal Stress')}
            </div>
            <div dir="ltr" className="text-teal-800 dark:text-teal-300">
              <TextbookMath expr={`\\sigma = \\dfrac{P}{A} = ${lab.stressMPa.toFixed(1)}\\text{ MPa}`} displayMode={false} size="sm" />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              <RichMathText text={isFa ? `حد تسلیم ماده: $\\sigma_Y = ${material.sigmaY_MPa}\\text{ MPa}$` : `Material yield: $\\sigma_Y = ${material.sigmaY_MPa}\\text{ MPa}$`} />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('کرنش (تغییر طول نسبی)', 'Axial Strain')}
            </div>
            <div dir="ltr" className="text-teal-800 dark:text-teal-300">
              <TextbookMath expr={`\\varepsilon = \\dfrac{\\sigma}{E} = ${lab.strainMicro.toFixed(0)}\\,\\mu\\varepsilon`} displayMode={false} size="sm" />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              <RichMathText text={isFa ? `مدول الاستیسیته: $E = ${material.E_GPa}\\text{ GPa}$` : `Young's modulus: $E = ${material.E_GPa}\\text{ GPa}$`} />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('افزایش طول میله', 'Total Elongation')}
            </div>
            <div dir="ltr" className="text-teal-800 dark:text-teal-300">
              <TextbookMath expr={`\\delta = \\dfrac{PL}{EA} = ${lab.deltaMM.toFixed(2)}\\text{ mm}`} displayMode={false} size="sm" />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {t('به ازای طول اولیه ۲ متر', 'For initial length L = 2.0 m')}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('ضریب اطمینان طراحی', 'Factor of Safety')}
            </div>
            <div dir="ltr" className="text-teal-800 dark:text-teal-300">
              <TextbookMath expr={`FS = \\dfrac{\\sigma_Y}{\\sigma} = ${lab.fs.toFixed(2)}`} displayMode={false} size="sm" />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {lab.status === 'safe'
                ? t('ایمن (بیش از ۱.۵ برابر حاشیه)', 'Safe (> 1.5 margin)')
                : lab.status === 'caution'
                ? t('مرزی (ضریب ایمنی پایین)', 'Marginal safety factor')
                : t('ناایمن! قطعه تسلیم شده است', 'Failed! Stress > Yield')}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Three Fundamental Pillars of Engineering Design */}
      <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t('سه سؤال طلایی در هر طراحی مهندسی', 'The 3 Core Questions of Structural Design')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t(
              'هر مهندس مکانیک، عمران یا هوافضا هنگام بررسی یک قطعه باید این سه شرط را کنترل کند:',
              'Every mechanical, civil, or aerospace design must satisfy these three fundamental checks:'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              num: '01',
              titleFa: 'استحکام (Strength)',
              titleEn: 'Strength — Will It Break?',
              eq: '\\sigma_{\\max} \\le \\sigma_{\\text{allow}} = \\dfrac{\\sigma_Y}{FS}',
              descFa: 'مطمئن می‌شویم شدت نیروی درونی (تنش) از توان تحمّل مصالح فراتر نرود تا قطعه گسیخته یا دچار تغییرشکل دائمی نشود.',
              descEn: 'Ensures internal stress stays safely below the yielding or fracture strength of the material.',
            },
            {
              num: '02',
              titleFa: 'سختی و تغییرشکل (Stiffness)',
              titleEn: 'Stiffness — How Much Does It Move?',
              eq: '\\delta_{\\max} \\le \\delta_{\\text{allow}} \\quad , \\quad \\varphi \\le \\varphi_{\\text{allow}}',
              descFa: 'گاهی قطعه نمی‌شکند ولی آن‌قدر خم می‌شود یا می‌پیچد که درها گیر می‌کنند، شفت لرزش می‌گیرد یا سازه کارایی خود را از دست می‌دهد.',
              descEn: 'Keeps deflections and twists within functional limits even when the part is nowhere near breaking.',
            },
            {
              num: '03',
              titleFa: 'پایداری و کمانش (Stability)',
              titleEn: 'Stability — Will It Buckle?',
              eq: 'P < P_{\\text{cr}} = \\dfrac{\\pi^2 EI}{(KL)^2}',
              descFa: 'قطعات لاغر تحت فشار محوری، پیش از آنکه خرد شوند، ناگهان دچار ناپایداری جانبی (کمانش) می‌شوند.',
              descEn: 'Prevents slender compressed members from suddenly bowing sideways under load.',
            },
          ].map((pillar) => (
            <div
              key={pillar.num}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tabular text-xs font-bold px-2 py-0.5 rounded bg-teal-700 text-white">
                  {pillar.num}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t(pillar.titleFa, pillar.titleEn)}
              </h3>
              <div
                dir="ltr"
                className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2.5 text-center text-teal-800 dark:text-teal-300 overflow-x-auto"
              >
                <TextbookMath expr={pillar.eq} displayMode size="sm" />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {langMode === 'en' ? pillar.descEn : pillar.descFa}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: The 3-Step Analysis Engine */}
      <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
          <Wrench className="w-4 h-4" />
          <span>{t('الگوریتم مشترک کل کتاب', 'The 3-Step Problem-Solving Method Across All Chapters')}</span>
        </div>

        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {t(
            'چطور هر مسئله مقاومت مصالح را در ۳ گام حل می‌کنیم؟',
            'How Every Mechanics of Materials Problem Is Solved in 3 Steps'
          )}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[
            {
              stepFa: 'گام ۱ · تعادل و روش مقاطع',
              stepEn: 'Step 1 · Equilibrium & Section Cut',
              formula: '\\sum F = 0 \\quad , \\quad \\sum M = 0',
              bodyFa: 'قطعه را در محل موردنظر با یک برش فرضی دو نیم می‌کنیم و با معادلات استاتیک، نیروهای داخلی (محوری N، برشی V، لنگر خمشی M یا گشتاور پیچشی T) را پیدا می‌کنیم.',
              bodyEn: 'Make an imaginary cut through the member and apply static equilibrium to expose internal forces (N, V, M, T).',
            },
            {
              stepFa: 'گام ۲ · هندسه تغییرشکل و کرنش',
              stepEn: 'Step 2 · Geometry of Deformation',
              formula: '\\varepsilon = \\dfrac{\\delta}{L} \\quad , \\quad \\gamma = \\rho\\dfrac{d\\varphi}{dx}',
              bodyFa: 'بررسی می‌کنیم قطعه در اثر بارگذاری چگونه کش می‌آید، می‌پیچد یا خم می‌شود تا رابطه دقیق کرنش در نقاط مختلف مقطع مشخص شود.',
              bodyEn: 'Relate overall stretching, twisting, or curvature to local material strain across the cross-section.',
            },
            {
              stepFa: 'گام ۳ · رفتار ماده (قانون هوک)',
              stepEn: 'Step 3 · Material Law (Hooke’s Law)',
              formula: '\\sigma = E\\,\\varepsilon \\quad , \\quad \\tau = G\\,\\gamma',
              bodyFa: 'با استفاده از خواص آزمایشگاهی ماده (مدول الاستیسیته E و مدول برشی G) کرنش هندسی را به تنش و نیروهای داخلی پیوند می‌دهیم.',
              bodyEn: 'Connect strain to internal stress using experimentally measured elastic constants (E and G).',
            },
          ].map((s, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-5 space-y-3"
            >
              <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
                {t(s.stepFa, s.stepEn)}
              </div>
              <div
                dir="ltr"
                className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2.5 text-center text-slate-900 dark:text-white"
              >
                <TextbookMath expr={s.formula} displayMode size="sm" />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {langMode === 'en' ? s.bodyEn : s.bodyFa}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3.5: Interactive 3D FEM Animations Studio */}
      <Suspense
        fallback={
          <div className="h-64 rounded-2xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
            {langMode === 'en' ? 'Loading 3D FEM Studio...' : 'در حال بارگذاری استودیو سه‌بعدی...'}
          </div>
        }
      >
        <StructuralAnimationStudio langMode={langMode} initialScene="tension_comp" compact />
      </Suspense>

      {/* Section 4: Roadmap of the 4 Main Loadings -> Chapters */}
      <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {t('نقشه راه ۱۶ فصل بر اساس ۴ نوع بارگذاری اصلی', 'Curriculum Roadmap: 4 Core Loadings Across 16 Chapters')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t(
                'روی هر فصل کلیک کنید تا مستقیم وارد انیمیشن‌ها، آزمایشگاه فرمول و حل تمرین‌های همان موضوع شوید.',
                'Jump straight into the interactive animations, formula labs, and solved problems for any topic.'
              )}
            </p>
          </div>
          <Sparkles className="w-5 h-5 text-amber-500" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              titleFa: '۱. بار محوری (کشش و فشار) و کرنش',
              titleEn: '1. Axial Load, Stress & Strain',
              eq: '\\sigma = \\dfrac{P}{A} \\quad , \\quad \\delta = \\dfrac{PL}{EA}',
              descFa: 'میله‌ها، خرپاها، اتصالات پینی، تنش حرارتی و سیستم‌های نامعین استاتیکی.',
              descEn: 'Rods, trusses, pin connections, thermal expansion, and statically indeterminate members.',
              chapters: [
                { id: 'ch01', labelFa: 'فصل ۱: تنش', labelEn: 'Ch 1: Stress' },
                { id: 'ch02', labelFa: 'فصل ۲: کرنش', labelEn: 'Ch 2: Strain' },
                { id: 'ch05', labelFa: 'فصل ۵: تغییرشکل محوری', labelEn: 'Ch 5: Axial Deformation' },
              ],
            },
            {
              titleFa: '۲. پیچش شفت‌ها و محورهای انتقال نیرو',
              titleEn: '2. Torsion of Circular Shafts',
              eq: '\\tau = \\dfrac{T\\rho}{J} \\quad , \\quad \\varphi = \\dfrac{TL}{GJ}',
              descFa: 'انتقال توان در موتور و گیربکس، شفت‌های توپر و توخالی و زاویه پیچش.',
              descEn: 'Power transmission shafts, hollow tubes, shear stress distribution, and angle of twist.',
              chapters: [
                { id: 'ch06', labelFa: 'فصل ۶: پیچش', labelEn: 'Ch 6: Torsion' },
              ],
            },
            {
              titleFa: '۳. خمش و برش و خیز تیرها',
              titleEn: '3. Beam Bending, Shear & Deflection',
              eq: '\\sigma = -\\dfrac{My}{I} \\quad , \\quad \\tau = \\dfrac{VQ}{It}',
              descFa: 'نمودار نیروی برشی و لنگر خمشی (V-M)، تنش خمشی در مقطع I و T و محاسبه خیز تیر.',
              descEn: 'Shear & moment diagrams, flexural stress, transverse shear flow, and beam deflection.',
              chapters: [
                { id: 'ch07', labelFa: 'فصل ۷: نمودار V-M', labelEn: 'Ch 7: Shear & Moment' },
                { id: 'ch08', labelFa: 'فصل ۸: تنش خمشی', labelEn: 'Ch 8: Bending Stress' },
                { id: 'ch10', labelFa: 'فصل ۱۰: خیز تیرها', labelEn: 'Ch 10: Deflection' },
              ],
            },
            {
              titleFa: '۴. تبدیل تنش (دایره مور)، مخازن و بارگذاری مرکب',
              titleEn: '4. Combined Stress, Mohr’s Circle & Appendices',
              eq: '\\sigma_{1,2} = \\dfrac{\\sigma_x+\\sigma_y}{2} \\pm \\sqrt{\\left(\\dfrac{\\sigma_x-\\sigma_y}{2}\\right)^2 + \\tau_{xy}^2}',
              descFa: 'یافتن تنش‌های اصلی و بیشینه برش با دایره مور، مخازن تحت فشار، بارگذاری‌های مرکب و ضمائم هندسی مقطع.',
              descEn: 'Principal stresses via Mohr’s circle, pressure vessels, combined loads, and section properties appendices.',
              chapters: [
                { id: 'ch12', labelFa: 'فصل ۱۲: تبدیل تنش و مور', labelEn: 'Ch 12: Mohr’s Circle' },
                { id: 'ch14', labelFa: 'فصل ۱۴: مخازن جدارنازک', labelEn: 'Ch 14: Pressure Vessels' },
                { id: 'ch15', labelFa: 'فصل ۱۵: بارگذاری‌های مرکب', labelEn: 'Ch 15: Combined Loads' },
                { id: 'ch16', labelFa: 'فصل ۱۶: ضمائم و ممان اینرسی', labelEn: 'Ch 16: Appendices & Inertia' },
              ],
            },
          ].map((group, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {t(group.titleFa, group.titleEn)}
                </h3>
                <div
                  dir="ltr"
                  className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-center text-teal-800 dark:text-teal-300 overflow-x-auto"
                >
                  <TextbookMath expr={group.eq} displayMode size="xs" />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {langMode === 'en' ? group.descEn : group.descFa}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {group.chapters.map((ch) => (
                  <button
 key={ch.id}
 type="button"
 onClick={() => onOpenChapter(ch.id)}
 className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 hover:border-teal-600 hover:text-teal-700 dark:hover:text-teal-300 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
 >
                    {langMode === 'en' ? ch.labelEn : ch.labelFa}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>
              {t(
                'آماده شروع هستید؟ از فصل اول آغاز کنید یا کل ۱۶ فصل را ببینید.',
                'Ready to dive in? Start Chapter 1 or browse the full 16-chapter curriculum.'
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
 type="button"
 onClick={onOpenChapters}
 className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
 >
              <Layers className="w-3.5 h-3.5" />
              <span>{t('مرور کل ۱۶ فصل', 'Browse All 16 Chapters')}</span>
            </button>
            <button
 type="button"
 onClick={() => onOpenChapter('ch01')}
 className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white flex items-center gap-1.5 cursor-pointer"
 >
              <Compass className="w-3.5 h-3.5" />
              <span>{t('شروع فصل ۱: تنش', 'Start Chapter 1')}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
