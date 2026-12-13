import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  GraduationCap,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { RichMathText, TextbookMath } from './TextbookMath';
import { FacultyCardHoverChrome, FacultyEmblemBadge } from './FacultyEmblem';
import { UniversityGlassButton } from './university-glass';
import { UNIVERSITY_FACULTIES } from '../data/university_faculties';
import { ReaderModeToggleButton } from './reader/ReaderModeToggleButton';

interface CivilIntroViewProps {
  langMode: LangMode;
  onBackHome: () => void;
  onOpenFaculty: (facId: string) => void;
  onOpenMechanicsIntro: () => void;
}

const SIMPLE_FACULTY_PITCH: Record<string, { fa: string; en: string }> = {
  fac01: {
    fa: 'یاد می‌گیرید نیروها چطور روی اجسام وارد می‌شوند و تیر یا کابل کی می‌شکند یا کش می‌آید.',
    en: 'Learn how forces act on members and when a beam or cable stretches, bends, or breaks.',
  },
  fac02: {
    fa: 'یاد می‌گیرید ده‌ها تیر و ستون به هم متصل چطور وزن ساختمان را بین خودشان تقسیم می‌کنند.',
    en: 'See how interconnected beams and columns share building loads across frames and trusses.',
  },
  fac03: {
    fa: 'یاد می‌گیرید خاک زیر ساختمان چقدر تحمل دارد و چطور پی (فونداسیون) و دیوار گود را بسازید.',
    en: 'Check how much weight site soil can carry and design safe foundations and retaining walls.',
  },
  fac04: {
    fa: 'یاد می‌گیرید پیچ جاده، دید راننده روی تپه و لایه‌های آسفالت اتوبان چطور طراحی می‌شوند.',
    en: 'Design safe highway curves, driver sight distances, traffic flow, and asphalt layers.',
  },
  fac05: {
    fa: 'یاد می‌گیرید بتن و میلگرد فولادی چطور کنار هم قرار بگیرند تا تیر، ستون و سقف محکم بسازند.',
    en: 'Mix durable concrete and combine it with steel rebar to build strong RC beams and columns.',
  },
  fac06: {
    fa: 'یاد می‌گیرید تیرآهن‌ها، ستون‌های فلزی، پیچ‌ها و جوش‌ها چطور اسکلت فلزی ایمن می‌سازند.',
    en: 'Size structural steel I-beams, columns, bolts, and welds while preventing buckling.',
  },
  fac07: {
    fa: 'یاد می‌گیرید زمین در زلزله چطور ساختمان را تکان می‌دهد و چطور با شکل‌پذیری جان مردم را حفظ کنیم.',
    en: 'Understand how earthquakes shake buildings and how ductility and isolators prevent collapse.',
  },
  fac08: {
    fa: 'یاد می‌گیرید لوله‌کشی آب شهر، کانال‌ها، سدها، کنترل سیلاب و تصفیه آب و فاضلاب چطور کار می‌کنند.',
    en: 'Engineer pressurized city pipes, canals, flood hydrology, dams, and clean water treatment.',
  },
  fac09: {
    fa: 'یاد می‌گیرید زمین را دقیق ارتفاع‌سنجی کنید، نقشه بکشید و جای دقیق ستون و جاده را روی زمین بزنید.',
    en: 'Measure terrain heights, stake out building/road coordinates, and map corridors with GNSS & drones.',
  },
  fac10: {
    fa: 'یاد می‌گیرید چطور یک پروژه بزرگ را زمان‌بندی، بودجه‌بندی، ایمن‌سازی و سر موعد اجرا کنید.',
    en: 'Schedule activities, control budgets, calculate concrete/rebar quantities, and manage site safety.',
  },
  fac11: {
    fa: 'اوج مهندسی عمران: طراحی پل‌های بزرگ، تونل‌های کوهستانی، برج‌های بلند، سکوهای دریایی و گنبدها.',
    en: 'Capstone civil engineering: highway bridges, rock tunnels, tall skyscrapers, offshore rigs, and domes.',
  },
  fac12: {
    fa: 'پایه ریاضی و محاسباتی تمام دانشکده‌ها: از حسابان، ماتریس و معادلات دیفرانسیل تا محاسبات عددی، آمار و بهینه‌سازی.',
    en: 'The shared mathematical & computational backbone of every civil discipline—from calculus and matrices to ODEs, numerics, statistics, and optimization.',
  },
  fac13: {
    fa: 'زبان انگلیسی عمومی (Pre-A1 تا C2) و تخصصی هر ۷ گرایش مهندسی عمران، واژه‌نامه فنی، مرور فاصله‌دار و آمادگی ارشد ۱۲۶۴.',
    en: 'General English (Pre-A1 to C2) and 7-domain Civil Engineering ESP, technical glossary, SM-2 review, and M.Sc. 1264 exam prep.',
  },
};

export const CivilIntroView: React.FC<CivilIntroViewProps> = ({
  langMode,
  onBackHome,
  onOpenFaculty,
  onOpenMechanicsIntro,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  // Interactive High-School Intuition Lab: How Loads Reach the Ground
  const [stories, setStories] = useState<number>(4);
  const [quakePct, setQuakePct] = useState<number>(35);
  const [soilType, setSoilType] = useState<'rock' | 'soft_clay'>('rock');

  const sim = useMemo(() => {
    const floorWeightTon = 120; // ~120 tons per story bay
    const totalWeightTon = stories * floorWeightTon;
    const soilAllowTonPerM2 = soilType === 'rock' ? 35 : 9;
    const reqFootingAreaM2 = totalWeightTon / soilAllowTonPerM2;
    const needDeepPiles = soilType === 'soft_clay' && reqFootingAreaM2 > 45;
    const swayPx = Math.round((quakePct / 100) * Math.pow(stories, 1.15) * 2.4);
    const periodSec = Number((0.08 * stories).toFixed(2));

    return {
      totalWeightTon,
      soilAllowTonPerM2,
      reqFootingAreaM2,
      needDeepPiles,
      swayPx,
      periodSec,
    };
  }, [stories, quakePct, soilType]);

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Quick Actions */}
      <div className="uni-panel px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="uni-kicker flex items-center gap-2">
          <button type="button" onClick={onBackHome} className="hover:text-[#173B59] dark:hover:text-[#64B5FF] cursor-pointer">
            {uiLang === 'fa' ? 'خانه دانشگاه' : 'University Home'}
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#173B59] dark:text-[#E6EDF3] font-semibold">
            {t('پیش‌فصل ۰ · اصلاً مهندسی عمران چیست؟', 'Pre-Chapter 0 · What Is Civil Engineering?')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ReaderModeToggleButton
            doc={{
              id: 'view:civil_intro',
              titleFa: 'پیش‌فصل ۰ · اصلاً مهندسی عمران چیست؟',
              titleEn: 'Pre-Chapter 0 · What Is Civil Engineering?',
              langMode,
            }}
          />
          <UniversityGlassButton
 size="md"
 material="tinted"
 onClick={() => onOpenFaculty('fac01')}
 className="bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold"
 >
            <span>{t('شروع دانشکده ۱ (استاتیک و مصالح)', 'Start Faculty 1 (Statics & Materials)')}</span>
            {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
          </UniversityGlassButton>
        </div>
      </div>

      {/* Hero Narrative for High-School Graduates */}
      <section className="uni-panel p-5 sm:p-8 space-y-6">
        <div className="space-y-3 max-w-4xl">
          <div className="uni-kicker inline-flex items-center gap-2 font-bold text-[#173B59] dark:text-[#64B5FF]">
            <GraduationCap className="w-4 h-4 text-[#007AFF]" />
            <span>
              {t(
                'پیش‌فصل ورودی · راهنمای کامل برای دانشجویی که تازه از دبیرستان وارد شده است',
                'Freshman Pre-Chapter · Complete Guide Starting From High School Physics & Math'
              )}
            </span>
          </div>

          <h1 className="uni-h1 sm:text-3xl">
            {langMode === 'en'
              ? 'What Is Civil Engineering — Explained From Zero for High-School Graduates'
              : 'اصلاً «مهندسی عمران» چیست و از فیزیک دبیرستان چطور به ساخت شهر می‌رسیم؟'}
          </h1>

          {langMode === 'bi' && (
            <p className="text-sm font-medium text-[#647783] dark:text-[#94A8B6]" dir="ltr">
              From High-School Physics & Trigonometry to Buildings, Bridges, Soil, Water & Construction
            </p>
          )}

          <p className="text-sm sm:text-base text-[#1A242D]/85 dark:text-slate-300 leading-relaxed">
            {langMode === 'en'
              ? 'Look around your city: every apartment, highway, bridge, subway tunnel, clean-water tap, and dam exists because Civil Engineers solved a chain of real physical questions. If you only know high-school Newton laws, springs, water pressure, and basic triangles, you already know enough to understand all 12 faculties of this university.'
              : 'یک لحظه از پنجره به شهر نگاه کنید: آپارتمانی که در آن نشسته‌اید، آسفالت و پیچ جاده‌ها، پل‌های روی رودخانه، تونل مترو، آب صافی که از شیر می‌آید و سدهایی که شهر را سیراب می‌کنند، همگی نتیجه کار «مهندسان عمران» است. اگر فقط قوانین نیوتن، فنر، فشار آب و مثلثات دبیرستان را بلد باشید، دقیقاً آماده یادگیری تمام ۱۲ دانشکده این دانشگاه هستید!'}
          </p>
        </div>

        {/* 3 Clear Comparisons: Architecture vs Structural/Civil vs Execution */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              titleFa: '۱. تفاوت معماری با مهندسی عمران',
              titleEn: '1. Architecture vs. Civil Engineering',
              descFa:
                'معمار طراحی می‌کند که ساختمان «چه شکلی باشد، نورش از کجا بیاید و اتاق‌ها چطور چیده شوند». مهندس عمران طراحی می‌کند که همین ساختمان «چطور سر پا بایستد، در زلزله نریزد، روی خاک فرو نرود و آب و فاضلابش درست کار کند».',
              descEn:
                'Architects shape space, light, and aesthetics. Civil engineers make the design stand safely against gravity, wind, earthquakes, soft soil, and water.',
            },
            {
              titleFa: '۲. تفاوت کار روی کاغذ با کارگاه واقعی',
              titleEn: '2. Blueprint Design vs. Site Construction',
              descFa:
                'مهندسی عمران دو بال دارد: بال «محاسبه و طراحی» (پیدا کردن اندازه تیر، ستون، میلگرد، شیب جاده و قطر لوله) و بال «اجرا و مدیریت» (نقشه‌برداری روی زمین، بتن‌ریزی، جوشکاری، کنترل بودجه و ایمنی کارگاه).',
              descEn:
                'Civil engineering spans both Office Design (sizing beams, footings, curves, and pipes) and Field Execution (surveying, pouring concrete, scheduling, and site safety).',
            },
            {
              titleFa: '۳. قانون طلایی تمام عمر مهندس عمران',
              titleEn: '3. The Golden Triangle of Civil Design',
              descFa:
                'هر تصمیمی در عمران تعادلی بین سه چیز است: ۱) ایمنی (هرگز فرو نریزد و جان انسان به خطر نیفتد)، ۲) کارایی (تغییر شکل، ترک، ترافیک یا افت فشار آزاردهنده نباشد)، ۳) اقتصاد (با کمترین هزینه و مصالح اضافی ساخته شود).',
              descEn:
                'Every civil design balances Safety (zero collapse risk), Serviceability (no annoying sag, cracks, or traffic jams), and Economy (no wasted concrete or steel).',
            },
          ].map((card, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2"
            >
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {t(card.titleFa, card.titleEn)}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {langMode === 'en' ? card.descEn : card.descFa}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Intuition Lab: How Weight & Earthquake Travel to the Soil */}
      <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <SlidersHorizontal className="w-4 h-4" />
            <span>{t('آزمایشگاه حسی تازه‌واردها', 'Freshman Intuition Sandbox')}</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {t(
              'وزن طبقات و تکان زلزله چطور از سقف تا دل زمین منتقل می‌شوند؟',
              'How Gravity Loads & Earthquakes Travel From Roof to Soil'
            )}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {langMode === 'en'
              ? 'Change building height, earthquake intensity, and ground type to see why Civil Engineering needs multiple specialized faculties.'
              : 'تعداد طبقات، شدت زلزله و جنس خاک زیر ساختمان را تغییر دهید تا با چشم خود ببینید چرا هر بخش از ساختمان به یک دانشکده تخصصی عمران نیاز دارد.'}
          </p>
        </div>

        {/* Interactive Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>{t('تعداد طبقات ساختمان', 'Number of Stories')}</span>
              <span className="font-mono-tabular text-teal-700 dark:text-teal-300">
                {stories} {uiLang === 'fa' ? 'طبقه' : 'stories'}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={stories}
              onChange={(e) => setStories(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
              {uiLang === 'fa'
                ? `وزن کل حدود ${sim.totalWeightTon} تن`
                : `Total weight ≈ ${sim.totalWeightTon} tons`}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>{t('شدت تکان افقی زلزله', 'Earthquake Shaking Intensity')}</span>
              <span className="font-mono-tabular text-rose-700 dark:text-rose-400">
                {quakePct}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={quakePct}
              onChange={(e) => setQuakePct(Number(e.target.value))}
              className="w-full accent-rose-600 cursor-pointer"
            />
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
              {uiLang === 'fa'
                ? `دوره تناوب طبیعی تقریبی: ${sim.periodSec} ثانیه`
                : `Approx. natural period: ${sim.periodSec} s`}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t('جنس زمین زیر پی (دانشکده ۳)', 'Site Ground Type (Faculty 3)')}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
 type="button"
 onClick={() => setSoilType('rock')}
 className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
 soilType === 'rock'
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                {uiLang === 'fa' ? 'سنگ و خاک سفت' : 'Firm Rock'}
              </button>
              <button
 type="button"
 onClick={() => setSoilType('soft_clay')}
 className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
 soilType === 'soft_clay'
 ? 'bg-[#173B59] hover:bg-[#1F4E75] border-amber-600 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                {uiLang === 'fa' ? 'خاک رس نرم' : 'Soft Clay'}
              </button>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
              {uiLang === 'fa'
                ? `تحمل زمین: ${sim.soilAllowTonPerM2} تن/مترمربع`
                : `Bearing capacity: ${sim.soilAllowTonPerM2} t/m²`}
            </div>
          </div>
        </div>

        {/* Interactive SVG Visualization + Plain Explanation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#091216] overflow-hidden">
            <svg viewBox="0 0 460 270" className="w-full h-64 select-none">
              {/* Ground Strata */}
              <rect
                x="0"
                y="212"
                width="460"
                height="58"
                fill={soilType === 'rock' ? '#475569' : '#0066D6'}
                fillOpacity="0.22"
              />
              <line x1="20" y1="212" x2="440" y2="212" stroke="#64748B" strokeWidth="2.5" />

              {/* Deep Piles if Soft Clay & Heavy */}
              {sim.needDeepPiles && (
                <g>
                  <rect x="148" y="218" width="12" height="44" fill="#64748B" rx="2" />
                  <rect x="224" y="218" width="12" height="44" fill="#64748B" rx="2" />
                  <rect x="300" y="218" width="12" height="44" fill="#64748B" rx="2" />
                  <text x="382" y="246" fontSize="10" fontWeight="700" fill="#007AFF">
                    Deep Piles
                  </text>
                </g>
              )}

              {/* Footings (wider on soft clay) */}
              {[154, 230, 306].map((cx) => {
                const footW = soilType === 'rock' ? 28 : 48;
                return (
                  <rect
                    key={cx}
                    x={cx - footW / 2}
                    y="204"
                    width={footW}
                    height="12"
                    rx="2"
                    fill="#0F766E"
                  />
                );
              })}

              {/* Multi-Story Frame with Sway */}
              {Array.from({ length: stories }).map((_, idx) => {
                const floorH = Math.min(26, 168 / Math.max(stories, 3));
                const yBot = 204 - idx * floorH;
                const yTop = yBot - floorH;
                const dxBot = (idx / stories) * sim.swayPx;
                const dxTop = ((idx + 1) / stories) * sim.swayPx;

                return (
                  <g key={idx}>
                    {[154, 230, 306].map((cx) => (
                      <line
                        key={`${idx}-${cx}`}
                        x1={cx + dxBot}
                        y1={yBot}
                        x2={cx + dxTop}
                        y2={yTop}
                        stroke="#0F766E"
                        strokeWidth="3.5"
                      />
                    ))}
                    <line
                      x1={152 + dxTop}
                      y1={yTop}
                      x2={308 + dxTop}
                      y2={yTop}
                      stroke="#0284C7"
                      strokeWidth="4"
                    />
                  </g>
                );
              })}

              {/* Lateral Quake Force Arrow at Top */}
              {quakePct > 0 && (
                <g>
                  <line
                    x1={80}
                    y1={204 - stories * Math.min(26, 168 / Math.max(stories, 3))}
                    x2={140 + sim.swayPx}
                    y2={204 - stories * Math.min(26, 168 / Math.max(stories, 3))}
                    stroke="#E11D48"
                    strokeWidth="2.5"
                  />
                  <polygon
                    points={`${146 + sim.swayPx},${204 - stories * Math.min(26, 168 / Math.max(stories, 3))} ${136 + sim.swayPx},${199 - stories * Math.min(26, 168 / Math.max(stories, 3))} ${136 + sim.swayPx},${209 - stories * Math.min(26, 168 / Math.max(stories, 3))}`}
                    fill="#E11D48"
                  />
                  <text
                    x="74"
                    y={200 - stories * Math.min(26, 168 / Math.max(stories, 3))}
                    fontSize="10"
                    fontWeight="700"
                    fill="#E11D48"
                  >
                    Quake {quakePct}%
                  </text>
                </g>
              )}

              {/* Gravity Load Flow Labels */}
              <text x="230" y="260" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
                Soil Bearing Required: {sim.reqFootingAreaM2.toFixed(1)} m²
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-4 space-y-2">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                <span>{t('تحلیل ساده وضعیت انتخابی شما:', 'What Your Settings Mean:')}</span>
              </div>
              <p>
                {uiLang === 'fa'
                  ? `۱) وزن ${stories} طبقه (حدود ${sim.totalWeightTon} تن) اول روی سقف و تیرهای آبی می‌افتد (دانشکده ۱، ۲، ۵ و ۶)، سپس از ستون‌های سبز پایین می‌آید.`
                  : `1) Weight of ${stories} stories (~${sim.totalWeightTon} tons) flows from blue beams (Faculties 1, 2, 5, 6) down green columns.`}
              </p>
              <p>
                {uiLang === 'fa'
                  ? `۲) در کف، برای اینکه ساختمان در ${soilType === 'rock' ? 'سنگ سفت' : 'خاک رس نرم'} فرو نرود به حدود ${sim.reqFootingAreaM2.toFixed(1)} مترمربع پی نیاز داریم${sim.needDeepPiles ? '؛ چون مساحت خیلی بزرگ شد باید زیر پی «شمع عمیق» بزنیم (دانشکده ۳)!' : ' (دانشکده ۳).'}`
                  : `2) Footings need ~${sim.reqFootingAreaM2.toFixed(1)} m² on ${soilType === 'rock' ? 'firm rock' : 'soft clay'}${sim.needDeepPiles ? '—requiring deep piles into firmer soil below (Faculty 3)!' : ' (Faculty 3).'}`}
              </p>
              <p>
                {uiLang === 'fa'
                  ? `۳) زلزله ${quakePct}٪ باعث تاب خوردن طبقات می‌شود؛ هرچه طبقات بیشتر باشد این لرزش و نیاز به بادبند یا دیوار برشی بیشتر می‌شود (دانشکده ۷).`
                  : `3) ${quakePct}% seismic shaking sways upper floors—requiring lateral bracing or shear walls (Faculty 7).`}
              </p>
            </div>

            <button
 type="button"
 onClick={onOpenMechanicsIntro}
 className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold border border-teal-300 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/30 hover:bg-teal-100 dark:hover:bg-teal-950/50 text-teal-800 dark:text-teal-200 transition-colors flex items-center justify-between cursor-pointer"
 >
              <span>{t('ادامه آزمایشگاه حسی: فصل صفر مقاومت مصالح (مقایسه جسم صلب و واقعی)', 'Next Lab: Ch. 0 Rigid vs. Deformable Bar')}</span>
              {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </section>

      {/* High-School Physics & Math -> Civil Engineering Bridge */}
      <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t('از درس‌های دبیرستان دقیقاً چطور وارد عمران می‌شویم؟', 'How High-School Physics & Math Map Directly to Civil Engineering')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t(
              'هیچ چیز در عمران از فضا نیامده؛ هر دانشکده ادامه مستقیم یک فرمول ساده دبیرستانی است:',
              'Every university course builds directly on a familiar high-school concept:'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              hsFa: 'قوانین نیوتن و بردار نیرو (فیزیک دهم)',
              hsEn: 'Newton Equilibrium & Vectors',
              eq: '\\sum F = 0 \\; \\rightarrow \\; \\sigma = \\dfrac{P}{A}',
              univFa: 'استاتیک، مقاومت مصالح و تحلیل سازه (دانشکده ۱ و ۲)',
              univEn: 'Statics, Mechanics & Structural Analysis (Fac. 1–2)',
              facId: 'fac01',
            },
            {
              hsFa: 'حرکت دایره‌ای و شتاب ترمز (فیزیک دوازدهم)',
              hsEn: 'Circular Motion & Braking Kinematics',
              eq: 'a = \\dfrac{v^2}{R} \\; , \\; v^2 = 2ad',
              univFa: 'طراحی قوس جاده و مسافت توقف (دانشکده ۴: راهسازی)',
              univEn: 'Highway Curves & Stopping Sight Distance (Fac. 4)',
              facId: 'fac04',
            },
            {
              hsFa: 'نوسان فنر و آونگ (فیزیک دوازدهم)',
              hsEn: 'Spring-Mass Oscillation & Resonance',
              eq: 'T = 2\\pi\\sqrt{\\dfrac{m}{k}}',
              univFa: 'پاسخ ساختمان به زلزله و تشدید (دانشکده ۷: زلزله)',
              univEn: 'Building Period & Earthquake Resonance (Fac. 7)',
              facId: 'fac07',
            },
            {
              hsFa: 'فشار مایعات و اصل برنولی (فیزیک دهم)',
              hsEn: 'Hydrostatic Pressure & Bernoulli Flow',
              eq: 'P = \\rho g h \\; , \\; Q = A V',
              univFa: 'لوله آب شهر، کانال و سدها (دانشکده ۸: آب و محیط‌زیست)',
              univEn: 'Pipes, Canals, Dams & Hydrology (Fac. 8)',
              facId: 'fac08',
            },
            {
              hsFa: 'مثلثات و هندسه مختصاتی (ریاضی دهم و یازدهم)',
              hsEn: 'Trigonometry & Coordinate Geometry',
              eq: '\\Delta N = D\\cos\\alpha \\; , \\; \\Delta E = D\\sin\\alpha',
              univFa: 'نقشه‌برداری، پیمایش و قوس‌ها (دانشکده ۹: ژئوماتیک)',
              univEn: 'Traversing, Leveling & GPS Layout (Fac. 9)',
              facId: 'fac09',
            },
            {
              hsFa: 'واکنش‌های شیمیایی و درصدها (شیمی و ریاضی)',
              hsEn: 'Chemical Hydration & Proportions',
              eq: '\\text{Cement} + \\text{H}_2\\text{O} \\; , \\; w/c',
              univFa: 'تکنولوژی بتن، طرح اختلاط و سازه بتنی (دانشکده ۵)',
              univEn: 'Concrete Mix Design & RC Structures (Fac. 5)',
              facId: 'fac05',
            },
          ].map((item, idx) => (
            <button
 key={idx}
 type="button"
 onClick={() => onOpenFaculty(item.facId)}
 className="text-start rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] hover:border-teal-600 p-4 flex flex-col justify-between gap-3 transition-colors cursor-pointer"
 >
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t(item.hsFa, item.hsEn)}
                </div>
                <div
                  dir="ltr"
                  className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 px-3 py-2 text-center text-teal-800 dark:text-teal-300"
                >
                  <TextbookMath expr={item.eq} displayMode={false} size="xs" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  <RichMathText text={t(item.univFa, item.univEn)} />
                </div>
              </div>
              <div className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 flex items-center gap-1">
                <span>{uiLang === 'fa' ? 'مشاهده درسنامه دانشکده' : 'Read Faculty Textbook'}</span>
                {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Plain-Language Map of All 11 Faculties */}
      <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{t('نقشه ساده ۱۲ دانشکده: هر دانشکده دقیقاً چه کاری یاد می‌دهد؟', 'Plain-Language Guide to All 12 Faculties')}</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t(
                'روی هر دانشکده کلیک کنید تا اول پیش‌فصل ورود از دبیرستان و درسنامه تئوری تشریحی کامل آن را بخوانید.',
                'Click any faculty to start directly with its plain-language high-school bridge and descriptive textbook.'
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {UNIVERSITY_FACULTIES.map((fac) => {
            const pitch = SIMPLE_FACULTY_PITCH[fac.id] || { fa: fac.summaryFa, en: fac.summaryEn };
            const isRtlCard = uiLang === 'fa';
            return (
              <button
 key={fac.id}
 type="button"
 onClick={() => onOpenFaculty(fac.id)}
 className="group relative overflow-hidden text-start rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] hover:border-[#007AFF]/65/80 dark:hover:border-[#64B5FF]/60/75 bg-white dark:bg-[#0D1C29] p-4 sm:p-5 flex items-start justify-between gap-3.5 transition-[transform,border-color,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(15,39,59,0.18)] dark:hover:shadow-[0_12px_26px_-12px_rgba(0,0,0,0.48)] cursor-pointer motion-reduce:transform-none"
 >
                <FacultyCardHoverChrome isRtl={isRtlCard} />

                <div className="relative z-10 flex items-start gap-3 min-w-0">
                  <FacultyEmblemBadge facultyId={fac.id} size="sm" className="mt-0.5" />
                  <div className="space-y-1 min-w-0">
                    <div className="text-[11px] font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                      {String(fac.num).padStart(2, '0')} · {fac.code}
                    </div>
                    <div className="text-sm font-bold text-[#173B59] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#64B5FF] transition-colors">
                      {langMode === 'en' ? fac.titleEn : fac.titleFa}
                    </div>
                    <p className="text-xs text-[#1A242D]/78 dark:text-[#CBD6DF] leading-relaxed">
                      {langMode === 'en' ? pitch.en : pitch.fa}
                    </p>
                  </div>
                </div>

                <span className="relative z-10 shrink-0 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] mt-1 inline-flex items-center gap-1 whitespace-nowrap">
                  <span>{uiLang === 'fa' ? 'ورود' : 'Open'}</span>
                  {isRtlCard ? (
                    <ArrowLeft className="w-3.5 h-3.5 text-[#007AFF] transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transform-none" />
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5 text-[#007AFF] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
