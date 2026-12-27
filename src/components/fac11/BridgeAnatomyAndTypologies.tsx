import React, { useState } from 'react';
import { Compass, Layers, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { LangMode } from '../../contracts/app';

type AnatomyPartId = 'deck' | 'girder' | 'bearing' | 'pier' | 'foundation';
type BridgeTypologyId = 'beam' | 'arch' | 'cable_stayed' | 'suspension';

interface AnatomyPartInfo {
  id: AnatomyPartId;
  stepOrder: number;
  nameFa: string;
  nameEn: string;
  roleFa: string;
  roleEn: string;
  actionFa: string;
  actionEn: string;
  watchoutFa: string;
  watchoutEn: string;
}

const ANATOMY_PARTS: readonly AnatomyPartInfo[] = [
  {
    id: 'deck',
    stepOrder: 1,
    nameFa: '۱. عرشه (Deck)',
    nameEn: '1. Deck',
    roleFa: 'سطح عبور خودرو و عابر است؛ بار موضعی چرخ‌ها را در عرض پخش می‌کند و به شاه‌تیرها می‌سپارد.',
    roleEn: 'Carries traffic wheels directly and distributes local wheel loads transversely into the main girders.',
    actionFa: 'خمش موضعی دال و برش پانچینگ زیر تایر',
    actionEn: 'Local slab bending and wheel punching shear',
    watchoutFa: 'نفوذ آب و نمک یخ‌زدا، خستگی چرخه‌ای و ترک‌خوردگی رویه.',
    watchoutEn: 'Water/de-icing salt ingress, cyclic fatigue, and wearing-surface cracking.',
  },
  {
    id: 'girder',
    stepOrder: 2,
    nameFa: '۲. شاه‌تیر (Girder)',
    nameEn: '2. Girder',
    roleFa: 'ستون فقرات طولی روبنا است؛ بار عرشه را در طول دهانه حمل می‌کند و به تکیه‌گاه‌ها می‌رساند.',
    roleEn: 'Primary longitudinal superstructure member spanning between supports and carrying deck loads.',
    actionFa: 'خمش طولی (فشار در بال بالا، کشش در بال پایین) + برش نزدیک تکیه‌گاه',
    actionEn: 'Longitudinal bending (compression top, tension bottom) plus shear near supports',
    watchoutFa: 'خیز بیش‌ازحد، کمانش پیچشی-جانبی در تیرهای فولادی، یا ترک برشی نزدیک تکیه‌گاه.',
    watchoutEn: 'Excessive deflection, lateral-torsional buckling in steel girders, or shear cracking near supports.',
  },
  {
    id: 'bearing',
    stepOrder: 3,
    nameFa: '۳. تکیه‌گاه / نئوپرن (Bearing)',
    nameEn: '3. Bearing',
    roleFa: 'مفصل مهندسی میان روبنا و زیربنا است؛ بار عمودی شاه‌تیر را به پایه منتقل می‌کند و اجازهٔ انبساط حرارتی و دوران می‌دهد.',
    roleEn: 'Engineered interface transferring vertical reactions to piers while accommodating thermal expansion and rotation.',
    actionFa: 'فشار عمودی + برش و لغزش کنترل‌شدهٔ حرارتی/لرزه‌ای',
    actionEn: 'Vertical compression plus controlled thermal/seismic translation and rotation',
    watchoutFa: 'قفل‌شدن تکیه‌گاه (خوردگی یا نشست) باعث ایجاد تنش حرارتی ناخواسته در پایه و عرشه می‌شود.',
    watchoutEn: 'Seized bearings lock thermal expansion and induce unintended forces in piers and girders.',
  },
  {
    id: 'pier',
    stepOrder: 4,
    nameFa: '۴. پایه و کوله‌پل (Pier / Abutment)',
    nameEn: '4. Pier & Abutment',
    roleFa: 'پایهٔ میانی (Pier) و کوله‌پل انتهایی (Abutment) بار را از تکیه‌گاه‌ها می‌گیرند و عمودی به پی می‌برند؛ کوله‌پل فشار خاک پشت خود را هم مهار می‌کند.',
    roleEn: 'Intermediate piers and end abutments carry vertical reactions downward; abutments also retain approach backfill soil.',
    actionFa: 'فشار محوری + خمش ناشی از ترمز خودرو، باد، جریان آب یا زلزله',
    actionEn: 'Axial compression plus bending from vehicle braking, wind, stream flow, or earthquake loads',
    watchoutFa: 'آب‌شستگی (Scour) پای پایه در رودخانه یکی از رایج‌ترین علل خرابی پل‌ها در جهان است.',
    watchoutEn: 'Riverbed scour around bridge piers is one of the most frequent real-world causes of bridge collapse.',
  },
  {
    id: 'foundation',
    stepOrder: 5,
    nameFa: '۵. پی (Foundation)',
    nameEn: '5. Foundation',
    roleFa: 'آخرین حلقهٔ زنجیر؛ نیروی متمرکز پایه را با سطح گسترده (پی سطحی) یا در عمق (شمع) به خاک یا سنگ بستر تحویل می‌دهد.',
    roleEn: 'Final link in the load path, spreading concentrated pier forces into soil or bedrock via shallow footings or deep piles.',
    actionFa: 'فشار تماسی بستر یا اصطکاک جداره و مقاومت نوک شمع‌ها',
    actionEn: 'Soil bearing pressure or pile shaft friction and end bearing',
    watchoutFa: 'نشست نامتقارن پی‌ها، به‌ویژه در پل‌های ممتد نامعین، لنگرهای ثانویهٔ سنگین ایجاد می‌کند.',
    watchoutEn: 'Differential settlement induces heavy secondary moments in continuous indeterminate bridges.',
  },
];

interface TypologyInfo {
  id: BridgeTypologyId;
  nameFa: string;
  nameEn: string;
  pathSummaryFa: string;
  pathSummaryEn: string;
  dominantActionFa: string;
  dominantActionEn: string;
  whenUsedFa: string;
  whenUsedEn: string;
}

const BRIDGE_TYPOLOGIES: readonly TypologyInfo[] = [
  {
    id: 'beam',
    nameFa: 'پل تیری / شاه‌تیری',
    nameEn: 'Beam / Girder Bridge',
    pathSummaryFa: 'بار عرشه به صورت «خمش و برش» درون تیر حرکت می‌کند و عمودی به پایه‌ها می‌رسد.',
    pathSummaryEn: 'Deck load travels primarily through bending and shear in girders vertically down into piers.',
    dominantActionFa: 'خمش و برش (ساده، مقاوم و پرکاربرد)',
    dominantActionEn: 'Bending & shear (direct, straightforward load path)',
    whenUsedFa: 'وقتی دهانهٔ باز کوچک تا متوسط است، اجرای سریع و تکیه‌گاه‌های منظم در دسترس است و نیاز به مهار رانش افقی نیست.',
    whenUsedEn: 'Chosen when regular support spacing is feasible, fast erection matters, and no horizontal ground thrust is desired.',
  },
  {
    id: 'arch',
    nameFa: 'پل قوسی',
    nameEn: 'Arch Bridge',
    pathSummaryFa: 'هندسهٔ منحنی قوس بار عمودی را به «فشار محوری» تبدیل می‌کند و با یک رانش مایل به تکیه‌گاه‌های دو طرف می‌سپارد.',
    pathSummaryEn: 'Curved arch geometry channels gravity into axial compression, pushing downward and outward into end abutments.',
    dominantActionFa: 'فشار محوری در قوس + رانش افقی به تکیه‌گاه‌ها',
    dominantActionEn: 'Axial compression in arch rib + outward thrust at abutments',
    whenUsedFa: 'در دره‌ها و بسترهای سنگی که تکیه‌گاه‌های جانبی توان تحمل رانش افقی قوس را دارند (یا با مهار کششی در قوس مهاردار).',
    whenUsedEn: 'Ideal across rock gorges where abutments can resist outward thrust (or with a tension tie beam in tied-arch bridges).',
  },
  {
    id: 'cable_stayed',
    nameFa: 'پل ترکه‌ای / کابلی (Cable-Stayed)',
    nameEn: 'Cable-Stayed Bridge',
    pathSummaryFa: 'عرشه با کابل‌های مایل مستقیماً به دکل (پایلون) آویزان می‌شود؛ کابل‌ها در «کشش»، عرشه و دکل در «فشار» قرار می‌گیرند و تعادل در خود سازه بسته می‌شود.',
    pathSummaryEn: 'Inclined stay cables suspend the deck directly from towers; cables carry tension while towers and deck carry balanced compression.',
    dominantActionFa: 'کشش در کابل‌ها + فشار متوازن در دکل و عرشه (خودمهار)',
    dominantActionEn: 'Tension in stays + self-anchored compression in deck and pylons',
    whenUsedFa: 'وقتی دهانهٔ باز وسیع است، سختی بیشتر نسبت به پل معلق لازم است، یا خاک ساحلی برای بلوک مهاری عظیم پل معلق مناسب نیست.',
    whenUsedEn: 'Preferred for wide clear spans requiring higher stiffness or where ground conditions do not favor huge external cable anchorages.',
  },
  {
    id: 'suspension',
    nameFa: 'پل معلق (Suspension)',
    nameEn: 'Suspension Bridge',
    pathSummaryFa: 'عرشه با آویزهای عمودی به کابل اصلی سهموی آویزان است؛ کابل اصلی کشش عظیم را از روی دکل‌ها به «بلوک‌های مهاری» در دو ساحل منتقل می‌کند.',
    pathSummaryEn: 'Vertical hangers transfer deck loads to draped main cables, which pass over towers and anchor massive tension into ground anchorages.',
    dominantActionFa: 'کشش خالص در کابل اصلی + فشار در دکل‌ها + مهاری عظیم در زمین',
    dominantActionEn: 'Pure tension in main cables + tower compression + heavy ground anchorages',
    whenUsedFa: 'برای طولانی‌ترین دهانه‌های باز بدون پایهٔ میانی (عبور از تنگه‌های دریایی عمیق)؛ مشروط به کنترل دقیق آیرودینامیک باد و ساخت مهاری‌های سنگین.',
    whenUsedEn: 'Used for the longest unobstructed clear spans (deep waterways), demanding careful aerodynamic stability and massive anchor blocks.',
  },
];

interface BridgeAnatomyAndTypologiesProps {
  langMode: LangMode;
}

export const BridgeAnatomyAndTypologies: React.FC<BridgeAnatomyAndTypologiesProps> = ({
  langMode,
}) => {
  const isEn = langMode === 'en';
  const [activeTab, setActiveTab] = useState<'anatomy' | 'typologies'>('anatomy');
  const [selectedPart, setSelectedPart] = useState<AnatomyPartId>('deck');
  const [selectedTypology, setSelectedTypology] = useState<BridgeTypologyId>('beam');
  const [zoom, setZoom] = useState<number>(1);

  const activePart = ANATOMY_PARTS.find((p) => p.id === selectedPart) ?? ANATOMY_PARTS[0];
  const activeTypo =
    BRIDGE_TYPOLOGIES.find((t) => t.id === selectedTypology) ?? BRIDGE_TYPOLOGIES[0];

  const isPathLit = (partOrder: number) => partOrder <= activePart.stepOrder;

  return (
    <div className="rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-white/90 dark:bg-[#0F1E2D]/95 p-4 sm:p-5 space-y-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#647783]/15 dark:border-[#243B4E] pb-3">
        <div className="flex sm:inline-flex max-w-full overflow-x-auto no-scrollbar rounded-xl bg-[#F2F6FA] dark:bg-[#16293B] p-1 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('anatomy')}
            className={`min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'anatomy'
                ? 'bg-[#0065CF] text-white'
                : 'text-[#365672] dark:text-[#C4D6E5] hover:bg-white/70 dark:hover:bg-[#1E364D]'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isEn ? 'Bridge Parts & Load Path' : 'اجزای پل و مسیر انتقال نیرو'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('typologies')}
            className={`min-h-11 px-3.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'typologies'
                ? 'bg-violet-600 text-white'
                : 'text-[#365672] dark:text-[#C4D6E5] hover:bg-white/70 dark:hover:bg-[#1E364D]'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isEn ? '4 Bridge Systems Compared' : 'مقایسهٔ ۴ سیستم پل'}</span>
          </button>
        </div>

        {activeTab === 'anatomy' && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
              disabled={zoom <= 1}
              aria-label={isEn ? 'Zoom out diagram' : 'کوچک‌نمایی نمودار'}
              className="min-h-10 min-w-10 rounded-lg border border-[#647783]/25 dark:border-[#2B465E] bg-[#F4F6F8] dark:bg-[#16293B] text-[#173B59] dark:text-[#E6EDF3] grid place-items-center disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.25).toFixed(2))))}
              disabled={zoom >= 1.5}
              aria-label={isEn ? 'Zoom in diagram' : 'بزرگ‌نمایی نمودار'}
              className="min-h-10 min-w-10 rounded-lg border border-[#647783]/25 dark:border-[#2B465E] bg-[#F4F6F8] dark:bg-[#16293B] text-[#173B59] dark:text-[#E6EDF3] grid place-items-center disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label={isEn ? 'Reset zoom' : 'بازنشانی بزرگ‌نمایی'}
              className="min-h-10 min-w-10 rounded-lg border border-[#647783]/25 dark:border-[#2B465E] bg-[#F4F6F8] dark:bg-[#16293B] text-[#173B59] dark:text-[#E6EDF3] grid place-items-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {activeTab === 'anatomy' ? (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-[#365672] dark:text-[#C4D6E5] leading-relaxed">
            {isEn
              ? 'Select any bridge component below (or tap it on the diagram) to trace how vehicle weight travels step by step from the roadway down into the ground.'
              : 'هر یک از ۵ جزء پل را انتخاب کن (یا روی تصویر بزن) تا ببینی وزن خودرو چگونه گام‌به‌گام از کف جاده به دل زمین می‌رسد.'}
          </p>

          {/* 5 Part Selector Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {ANATOMY_PARTS.map((part) => {
              const active = part.id === selectedPart;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setSelectedPart(part.id)}
                  className={`min-h-11 px-2.5 py-2 rounded-xl text-xs font-bold border text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0065CF] border-[#0065CF] text-white'
                      : isPathLit(part.stepOrder)
                      ? 'bg-violet-50 dark:bg-violet-950/30 border-violet-400/50 text-violet-900 dark:text-violet-200'
                      : 'bg-[#F4F6F8] dark:bg-[#16293B] border-[#647783]/20 dark:border-[#243B4E] text-[#173B59] dark:text-[#D9E7F2] hover:bg-[#E7EEF4] dark:hover:bg-[#1E364D]'
                  }`}
                >
                  {isEn ? part.nameEn : part.nameFa}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Interactive 2D SVG Bridge Anatomy */}
            <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-2 overflow-x-auto">
              <div
                dir="ltr"
                className="origin-top-left transition-transform"
                style={{ width: `${Math.round(zoom * 100)}%` }}
              >
                <svg
                  viewBox="0 0 600 265"
                  className="w-full h-auto block"
                  role="img"
                  aria-label={
                    isEn
                      ? `Bridge anatomy highlighting ${activePart.nameEn} and its load path to the ground.`
                      : `کالبدشکافی پل با نمایش برجستهٔ ${activePart.nameFa} و مسیر انتقال نیرو به زمین.`
                  }
                >
                  {/* Ground / Soil layer */}
                  <rect
                    x="10"
                    y="220"
                    width="580"
                    height="40"
                    rx="6"
                    className="fill-[#E2E8F0] dark:fill-[#1E293B]"
                  />
                  <line
                    x1="10"
                    y1="220"
                    x2="590"
                    y2="220"
                    className="stroke-[#64748B] dark:stroke-[#64748B]"
                    strokeWidth="1.5"
                  />

                  {/* Truck wheel load arrow */}
                  <g>
                    <rect x="268" y="34" width="64" height="22" rx="4" fill="#7C3AED" />
                    <circle cx="282" cy="59" r="5" fill="#1E293B" />
                    <circle cx="318" cy="59" r="5" fill="#1E293B" />
                    <line x1="300" y1="12" x2="300" y2="30" stroke="#DC2626" strokeWidth="2.8" />
                    <polygon points="300,34 295,25 305,25" fill="#DC2626" />
                    <text
                      x="300"
                      y="10"
                      textAnchor="middle"
                      className="fill-red-600 dark:fill-red-400 text-[10px] font-bold"
                    >
                      {isEn ? 'Traffic Load' : 'بار ترافیک'}
                    </text>
                  </g>

                  {/* 1. DECK */}
                  <g
                    onClick={() => setSelectedPart('deck')}
                    className="cursor-pointer"
                  >
                    <rect
                      x="54"
                      y="64"
                      width="492"
                      height="15"
                      rx="3"
                      fill={selectedPart === 'deck' ? '#0065CF' : isPathLit(1) ? '#60A5FA' : '#94A3B8'}
                      stroke="#0F172A"
                      strokeWidth={selectedPart === 'deck' ? '2.2' : '1'}
                    />
                    <text x="556" y="75" className="fill-[#173B59] dark:fill-[#E2E8F0] text-[10px] font-bold">
                      {isEn ? 'Deck' : 'عرشه'}
                    </text>
                  </g>

                  {/* 2. GIRDER */}
                  <g
                    onClick={() => setSelectedPart('girder')}
                    className="cursor-pointer"
                  >
                    <rect
                      x="70"
                      y="79"
                      width="460"
                      height="24"
                      rx="2"
                      fill={selectedPart === 'girder' ? '#0065CF' : isPathLit(2) ? '#818CF8' : '#CBD5E1'}
                      stroke="#1E293B"
                      strokeWidth={selectedPart === 'girder' ? '2.2' : '1.2'}
                    />
                    <text x="300" y="95" textAnchor="middle" className="fill-white dark:fill-white text-[10.5px] font-bold">
                      {isEn ? 'Main Girder' : 'شاه‌تیر طولی'}
                    </text>
                  </g>

                  {/* 3. BEARINGS */}
                  <g
                    onClick={() => setSelectedPart('bearing')}
                    className="cursor-pointer"
                  >
                    {[116, 464].map((bx) => (
                      <rect
                        key={bx}
                        x={bx}
                        y="103"
                        width="20"
                        height="11"
                        rx="2"
                        fill={selectedPart === 'bearing' ? '#D97706' : isPathLit(3) ? '#F59E0B' : '#64748B'}
                        stroke="#0F172A"
                        strokeWidth={selectedPart === 'bearing' ? '2.2' : '1'}
                      />
                    ))}
                    <text x="500" y="112" className="fill-[#B45309] dark:fill-[#FCD34D] text-[10px] font-bold">
                      {isEn ? 'Bearings' : 'تکیه‌گاه‌ها'}
                    </text>
                  </g>

                  {/* 4. PIERS / ABUTMENTS */}
                  <g
                    onClick={() => setSelectedPart('pier')}
                    className="cursor-pointer"
                  >
                    {[108, 456].map((px) => (
                      <g key={px}>
                        <rect
                          x={px - 6}
                          y="114"
                          width="48"
                          height="12"
                          rx="2"
                          fill={selectedPart === 'pier' ? '#0065CF' : isPathLit(4) ? '#7C3AED' : '#94A3B8'}
                          stroke="#1E293B"
                          strokeWidth="1.2"
                        />
                        <rect
                          x={px + 4}
                          y="126"
                          width="28"
                          height="76"
                          fill={selectedPart === 'pier' ? '#0065CF' : isPathLit(4) ? '#8B5CF6' : '#CBD5E1'}
                          stroke="#1E293B"
                          strokeWidth={selectedPart === 'pier' ? '2.2' : '1.2'}
                        />
                      </g>
                    ))}
                    <text x="502" y="166" className="fill-[#173B59] dark:fill-[#E2E8F0] text-[10px] font-bold">
                      {isEn ? 'Pier' : 'پایه'}
                    </text>
                  </g>

                  {/* 5. FOUNDATIONS & PILES */}
                  <g
                    onClick={() => setSelectedPart('foundation')}
                    className="cursor-pointer"
                  >
                    {[94, 442].map((fx) => (
                      <g key={fx}>
                        <rect
                          x={fx}
                          y="202"
                          width="64"
                          height="18"
                          rx="2"
                          fill={selectedPart === 'foundation' ? '#059669' : isPathLit(5) ? '#10B981' : '#94A3B8'}
                          stroke="#0F172A"
                          strokeWidth={selectedPart === 'foundation' ? '2.2' : '1.2'}
                        />
                        <rect
                          x={fx + 10}
                          y="220"
                          width="10"
                          height="34"
                          fill={selectedPart === 'foundation' ? '#059669' : isPathLit(5) ? '#34D399' : '#94A3B8'}
                        />
                        <rect
                          x={fx + 44}
                          y="220"
                          width="10"
                          height="34"
                          fill={selectedPart === 'foundation' ? '#059669' : isPathLit(5) ? '#34D399' : '#94A3B8'}
                        />
                      </g>
                    ))}
                    <text x="300" y="244" textAnchor="middle" className="fill-[#065F46] dark:fill-[#6EE7B7] text-[10.5px] font-bold">
                      {isEn ? 'Foundation → Soil / Bedrock' : 'پی و شمع ← خاک یا سنگ بستر'}
                    </text>
                  </g>

                  {/* Animated / Highlighted Load-Path Arrows */}
                  {isPathLit(2) && (
                    <g stroke="#DC2626" strokeWidth="2.2" fill="none">
                      <path d="M292,91 L136,91" strokeDasharray="5 3" />
                      <path d="M308,91 L464,91" strokeDasharray="5 3" />
                    </g>
                  )}
                  {isPathLit(4) && (
                    <g stroke="#DC2626" strokeWidth="2.4">
                      <line x1="126" y1="118" x2="126" y2="196" />
                      <polygon points="126,200 121,191 131,191" fill="#DC2626" />
                      <line x1="474" y1="118" x2="474" y2="196" />
                      <polygon points="474,200 469,191 479,191" fill="#DC2626" />
                    </g>
                  )}
                </svg>
              </div>
            </div>

            {/* Selected Component Engineering Card */}
            <div className="lg:col-span-5 rounded-xl border border-[#0065CF]/25 bg-[#F2F8FF] dark:bg-[#132536] p-4 space-y-3">
              <div className="text-sm sm:text-base font-extrabold text-[#102B42] dark:text-white">
                {isEn ? activePart.nameEn : activePart.nameFa}
              </div>
              <p className="text-xs sm:text-sm text-[#1E3A52] dark:text-[#D9E7F2] leading-relaxed">
                {isEn ? activePart.roleEn : activePart.roleFa}
              </p>
              <div className="rounded-lg bg-white/85 dark:bg-[#0B1722] border border-[#173B59]/12 dark:border-[#243B4E] p-3 space-y-1">
                <div className="text-[11px] font-bold text-[#0056B8] dark:text-[#8DCAFF]">
                  {isEn ? 'Dominant Structural Action' : 'رفتار سازه‌ای غالب'}
                </div>
                <div className="text-xs text-[#173B59] dark:text-[#E2EDF5]">
                  {isEn ? activePart.actionEn : activePart.actionFa}
                </div>
              </div>
              <div className="rounded-lg bg-amber-50/90 dark:bg-amber-950/25 border border-amber-500/25 p-3 space-y-1">
                <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  {isEn ? 'Engineering Watch-Out' : 'نقطهٔ حساس طراحی و بهره‌برداری'}
                </div>
                <div className="text-xs text-amber-950 dark:text-amber-100 leading-relaxed">
                  {isEn ? activePart.watchoutEn : activePart.watchoutFa}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Part B: 4 Bridge Typologies — How does the load reach the ground? */
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-[#365672] dark:text-[#C4D6E5] leading-relaxed">
            {isEn
              ? 'Instead of memorizing rigid span-length cutoffs, compare the four classic bridge families by one physical question: how does the load reach the ground?'
              : 'به‌جای حفظ کردن عددهای ثابت برای طول دهانه، چهار خانوادهٔ اصلی پل را با یک پرسش فیزیکی مقایسه کن: «بار از کجا و با چه سازوکاری به زمین می‌رسد؟»'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {BRIDGE_TYPOLOGIES.map((typo) => {
              const active = typo.id === selectedTypology;
              return (
                <button
                  key={typo.id}
                  type="button"
                  onClick={() => setSelectedTypology(typo.id)}
                  className={`min-h-11 px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-violet-600 border-violet-600 text-white'
                      : 'bg-[#F4F6F8] dark:bg-[#16293B] border-[#647783]/20 dark:border-[#243B4E] text-[#173B59] dark:text-[#D9E7F2] hover:bg-[#E7EEF4] dark:hover:bg-[#1E364D]'
                  }`}
                >
                  {isEn ? typo.nameEn : typo.nameFa}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Typology Force-Flow Schematic SVG */}
            <div dir="ltr" className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3">
              <svg
                viewBox="0 0 560 210"
                className="w-full h-auto block"
                role="img"
                aria-label={isEn ? `${activeTypo.nameEn} load path schematic` : `شماتیک مسیر نیرو در ${activeTypo.nameFa}`}
              >
                {/* Ground */}
                <line x1="20" y1="184" x2="540" y2="184" stroke="#64748B" strokeWidth="2" />

                {selectedTypology === 'beam' && (
                  <g>
                    <rect x="70" y="96" width="420" height="16" rx="3" fill="#0065CF" />
                    <rect x="86" y="112" width="22" height="72" fill="#475569" />
                    <rect x="452" y="112" width="22" height="72" fill="#475569" />
                    <line x1="280" y1="54" x2="280" y2="90" stroke="#DC2626" strokeWidth="3" />
                    <polygon points="280,94 274,84 286,84" fill="#DC2626" />
                    <path d="M160,122 Q280,144 400,122" fill="none" stroke="#D97706" strokeWidth="2.4" strokeDasharray="5 3" />
                    <text x="280" y="156" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">
                      {isEn ? 'Bending (M) & Shear (V)' : 'خمش (M) در وسط · برش (V) در دو سر'}
                    </text>
                    <text x="97" y="199" textAnchor="middle" className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[10.5px] font-bold">
                      {isEn ? 'Vertical R_A' : 'عمودی R_A'}
                    </text>
                    <text x="463" y="199" textAnchor="middle" className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[10.5px] font-bold">
                      {isEn ? 'Vertical R_B' : 'عمودی R_B'}
                    </text>
                  </g>
                )}

                {selectedTypology === 'arch' && (
                  <g>
                    {/* Deck */}
                    <rect x="64" y="78" width="432" height="10" rx="2" fill="#64748B" />
                    {/* Arch rib in compression */}
                    <path
                      d="M84,180 Q280,26 476,180"
                      fill="none"
                      stroke="#0065CF"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                    {/* Spandrel columns */}
                    {[160, 220, 280, 340, 400].map((cx) => {
                      const t = (cx - 84) / 392;
                      const archY = 180 * (1 - t) * (1 - t) + 2 * 26 * t * (1 - t) + 180 * t * t;
                      return (
                        <line key={cx} x1={cx} y1="88" x2={cx} y2={archY} stroke="#475569" strokeWidth="3" />
                      );
                    })}
                    {/* Outward thrust arrows at abutments */}
                    <line x1="84" y1="180" x2="36" y2="180" stroke="#DC2626" strokeWidth="3" />
                    <polygon points="32,180 42,175 42,185" fill="#DC2626" />
                    <line x1="476" y1="180" x2="524" y2="180" stroke="#DC2626" strokeWidth="3" />
                    <polygon points="528,180 518,175 518,185" fill="#DC2626" />
                    <text x="280" y="138" textAnchor="middle" className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[11px] font-bold">
                      {isEn ? 'Compression (C) along arch rib' : 'فشار محوری (C) در قوس'}
                    </text>
                    <text x="280" y="199" textAnchor="middle" className="fill-red-600 dark:fill-red-400 text-[10.5px] font-bold">
                      {isEn ? 'Outward horizontal thrust (H) resisted by abutments' : 'رانش افقی به بیرون (H) در تکیه‌گاه‌های دو طرف'}
                    </text>
                  </g>
                )}

                {selectedTypology === 'cable_stayed' && (
                  <g>
                    {/* Deck */}
                    <rect x="44" y="128" width="472" height="11" rx="2" fill="#0065CF" />
                    {/* Central Pylon */}
                    <rect x="272" y="28" width="16" height="156" fill="#334155" />
                    {/* Stay cables in tension */}
                    {[86, 134, 182, 228, 332, 378, 426, 474].map((cx) => (
                      <line
                        key={cx}
                        x1="280"
                        y1={Math.abs(cx - 280) > 120 ? 38 : 54}
                        x2={cx}
                        y2="128"
                        stroke="#DC2626"
                        strokeWidth="2.2"
                      />
                    ))}
                    <text x="150" y="66" textAnchor="middle" className="fill-red-600 dark:fill-red-400 text-[10.5px] font-bold">
                      {isEn ? 'Tension Stays (T)' : 'کابل‌ها در کشش (T)'}
                    </text>
                    <text x="415" y="158" textAnchor="middle" className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[10.5px] font-bold">
                      {isEn ? 'Deck Compression (C)' : 'عرشه در فشار متوازن (C)'}
                    </text>
                    <text x="280" y="199" textAnchor="middle" className="fill-[#334155] dark:fill-[#CBD5E1] text-[10.5px] font-bold">
                      {isEn ? 'Pylon carries vertical compression to foundation' : 'دکل نیروی فشاری را عمودی به پی می‌رساند'}
                    </text>
                  </g>
                )}

                {selectedTypology === 'suspension' && (
                  <g>
                    {/* Towers */}
                    <rect x="148" y="34" width="14" height="150" fill="#334155" />
                    <rect x="398" y="34" width="14" height="150" fill="#334155" />
                    {/* Anchor blocks */}
                    <rect x="30" y="150" width="38" height="34" rx="3" fill="#475569" />
                    <rect x="492" y="150" width="38" height="34" rx="3" fill="#475569" />
                    {/* Deck */}
                    <rect x="68" y="130" width="424" height="10" rx="2" fill="#0065CF" />
                    {/* Main suspension cable */}
                    <path
                      d="M49,154 L155,40 Q280,126 405,40 L511,154"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="3.5"
                    />
                    {/* Vertical hangers */}
                    {[185, 220, 255, 290, 325, 360].map((hx) => {
                      const t = (hx - 155) / 250;
                      const cy = 40 * (1 - t) * (1 - t) + 2 * 126 * t * (1 - t) + 40 * t * t;
                      return (
                        <line key={hx} x1={hx} y1={cy} x2={hx} y2="130" stroke="#F97316" strokeWidth="1.6" />
                      );
                    })}
                    <text x="280" y="28" textAnchor="middle" className="fill-red-600 dark:fill-red-400 text-[10.5px] font-bold">
                      {isEn ? 'Main Cable in Pure Tension (T)' : 'کابل اصلی در کشش خالص (T)'}
                    </text>
                    <text x="280" y="199" textAnchor="middle" className="fill-[#334155] dark:fill-[#CBD5E1] text-[10.5px] font-bold">
                      {isEn ? 'Massive end anchor blocks resist cable pull' : 'بلوک‌های مهاری دو ساحل کشش کابل را به زمین می‌سپارند'}
                    </text>
                  </g>
                )}
              </svg>

              {/* Dual-coded legend (Color + Symbol) */}
              <div className="mt-2 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] flex flex-wrap gap-3 text-[11px] font-semibold text-[#476177] dark:text-[#B4CCDF]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0065CF]" aria-hidden="true" />
                  {isEn ? 'C / M: Compression or Bending' : 'C / M: فشار یا خمش'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600" aria-hidden="true" />
                  {isEn ? 'T / H: Tension or Thrust' : 'T / H: کشش یا رانش افقی'}
                </span>
              </div>
            </div>

            {/* Typology Explanation Card */}
            <div className="lg:col-span-5 rounded-xl border border-violet-500/25 bg-violet-50/50 dark:bg-violet-950/20 p-4 space-y-3">
              <div className="text-sm sm:text-base font-extrabold text-[#102B42] dark:text-white">
                {isEn ? activeTypo.nameEn : activeTypo.nameFa}
              </div>
              <p className="text-xs sm:text-sm text-[#1E3A52] dark:text-[#D9E7F2] leading-relaxed">
                {isEn ? activeTypo.pathSummaryEn : activeTypo.pathSummaryFa}
              </p>
              <div className="rounded-lg bg-white/85 dark:bg-[#0B1722] border border-[#173B59]/12 dark:border-[#243B4E] p-3 space-y-1">
                <div className="text-[11px] font-bold text-violet-700 dark:text-violet-300">
                  {isEn ? 'Primary Force Mechanism' : 'سازوکار غالب انتقال نیرو'}
                </div>
                <div className="text-xs text-[#173B59] dark:text-[#E2EDF5]">
                  {isEn ? activeTypo.dominantActionEn : activeTypo.dominantActionFa}
                </div>
              </div>
              <div className="rounded-lg bg-white/85 dark:bg-[#0B1722] border border-[#173B59]/12 dark:border-[#243B4E] p-3 space-y-1">
                <div className="text-[11px] font-bold text-[#0056B8] dark:text-[#8DCAFF]">
                  {isEn ? 'When Engineers Choose It' : 'چه زمانی انتخاب می‌شود؟'}
                </div>
                <div className="text-xs text-[#173B59] dark:text-[#E2EDF5] leading-relaxed">
                  {isEn ? activeTypo.whenUsedEn : activeTypo.whenUsedFa}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
