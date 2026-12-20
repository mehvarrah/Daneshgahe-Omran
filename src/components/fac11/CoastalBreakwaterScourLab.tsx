import React, { useMemo, useState } from 'react';
import {
  COASTAL_INTERVENTION_OPTIONS,
  DEFAULT_COASTAL_INPUT,
  evaluateCoastalShoalingAndArmor,
  type CoastalInterventionId,
  type CoastalShoalingArmorInput,
} from '../../lib/special_structures/coastal_shoaling_breakwater';

interface CoastalBreakwaterScourLabProps {
  lang: 'fa' | 'en' | 'bi';
}

export const CoastalBreakwaterScourLab: React.FC<CoastalBreakwaterScourLabProps> = ({ lang }) => {
  const isFa = lang === 'fa';
  const isBi = lang === 'bi';
  const t = (fa: string, en: string) => (isFa ? fa : isBi ? `${fa} / ${en}` : en);

  const [activeTab, setActiveTab] = useState<'shoreline' | 'shoaling'>('shoreline');
  const [intervention, setIntervention] = useState<CoastalInterventionId>('groin');
  const [guess, setGuess] = useState<'widen' | 'erode' | null>(null);
  const [input, setInput] = useState<CoastalShoalingArmorInput>({ ...DEFAULT_COASTAL_INPUT });

  const selectedOption = useMemo(
    () => COASTAL_INTERVENTION_OPTIONS.find((o) => o.id === intervention) ?? COASTAL_INTERVENTION_OPTIONS[0],
    [intervention]
  );

  const shoaling = useMemo(() => evaluateCoastalShoalingAndArmor(input), [input]);

  const breakerTypeLabel =
    shoaling.breakerType === 'spilling'
      ? t('ریزان (Spilling)', 'Spilling')
      : shoaling.breakerType === 'plunging'
        ? t('شیرجه‌ای (Plunging)', 'Plunging')
        : t('خیزاب (Surging)', 'Surging');

  // SVG 2 (Shoaling Cross-Section): 640 x 225
  const wS = 640;
  const hS = 225;
  const swlY = 74;
  const maxX = Math.max(120, shoaling.profile[0]?.xFromShore_m ?? 300);
  const maxD = Math.max(10, shoaling.profile[0]?.d_m ?? 14);
  const mapX = (xFromShore: number) => 580 - (xFromShore / maxX) * 535;
  const mapBedY = (d_m: number) => swlY + (d_m / maxD) * 124;
  const maxHPlot = Math.max(4.5, shoaling.H_b_m * 1.15);
  const mapWaveTopY = (H_m: number) => swlY - (H_m / maxHPlot) * 54;

  const bedPath = useMemo(() => {
    const first = shoaling.profile[0];
    const pts = shoaling.profile.map((p) => `${mapX(p.xFromShore_m).toFixed(1)},${mapBedY(p.d_m).toFixed(1)}`);
    return `M ${mapX(first.xFromShore_m).toFixed(1)},${mapBedY(first.d_m).toFixed(1)} L ${pts.join(' L ')} L 605,${swlY - 8} L 605,205 L 45,205 Z`;
  }, [shoaling.profile, maxX, maxD]);

  const waveEnvelopePath = useMemo(() => {
    return shoaling.profile
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.xFromShore_m).toFixed(1)} ${mapWaveTopY(p.H_m).toFixed(1)}`)
      .join(' ');
  }, [shoaling.profile, maxX, maxHPlot]);

  const breakX = mapX(shoaling.surfZoneWidth_m);
  const breakBedY = mapBedY(shoaling.d_b_m);
  const breakCrestY = mapWaveTopY(shoaling.H_b_m);

  return (
    <section
      data-testid="coastal-breakwater-lab"
      className="my-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 text-slate-900 dark:text-slate-100"
    >
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="min-w-0">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('آزمایشگاه مستقل مهندسی سواحل · فرسایش، کم‌عمق‌شدگی و موج‌شکن · CE-999', 'Standalone Coastal Studio · Sediment Budget, Shoaling & Armor · CE-999')}
          </p>
          <h4 className="text-base sm:text-lg font-bold mt-0.5 text-slate-900 dark:text-slate-50">
            {t('تحلیل کیفی تکامل خط ساحل و برآورد مقدماتی شکست موج و آرمور', 'Qualitative Shoreline Response, Wave Breaking & Preliminary Armor')}
          </h4>
        </div>

        <div
          role="tablist"
          aria-label={t('تب‌های آزمایشگاه مهندسی سواحل', 'Coastal lab views')}
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 self-start sm:self-auto shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shoreline'}
            onClick={() => setActiveTab('shoreline')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'shoreline'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t('گزینه‌های حفاظت ساحل (کیفی)', 'Coastal Options (Qualitative)')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shoaling'}
            onClick={() => setActiveTab('shoaling')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'shoaling'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t('کم‌عمق‌شدگی، شکست و هادسون', 'Shoaling, Breaking & Hudson')}
          </button>
        </div>
      </div>

      {activeTab === 'shoreline' ? (
        <div className="pt-4 space-y-4">
          {/* Guess-First Sediment Budget Check */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                <strong className="font-semibold text-slate-900 dark:text-white">
                  {t('پیش‌بینی بودجهٔ رسوب: ', 'Sediment-budget check: ')}
                </strong>
                {t(
                  'اگر برای پهن کردن یک ساحل ماسه‌ای با جریان رسوب کرانه‌ای از چپ به راست، یک آبخیز (Groin) عمود بر ساحل بسازیم، در ساحل بلافاصله پایین‌دست چه رخ می‌دهد؟',
                  'If a shore-normal groin is built on a sandy beach with left-to-right longshore drift to widen an eroding hotel frontage, what happens immediately downdrift?'
                )}
              </p>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setGuess('widen')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                    guess === 'widen'
                      ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t('پایین‌دست هم پهن‌تر می‌شود', 'Downdrift also widens')}
                </button>
                <button
                  type="button"
                  onClick={() => setGuess('erode')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                    guess === 'erode'
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t('پایین‌دست دچار گرسنگی رسوبی و فرسایش می‌شود', 'Downdrift starves and erodes')}
                </button>
              </div>
            </div>
            {guess && (
              <p className="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {guess === 'erode'
                  ? t(
                      'دقیقاً: آبخیز ماسهٔ جدیدی خلق نمی‌کند، بلکه جریان رسوب کرانه‌ای را تله‌اندازی می‌کند. رسوب جمع‌شده در بالادست دقیقاً همان رسوبی است که به پایین‌دست نرسیده؛ بنابراین فرسایش در پایین‌دست تشدید می‌شود.',
                      'Exactly: a groin creates zero new sand; it only traps existing longshore drift. Sand accumulated updrift is sand starved from the downdrift reach, accelerating erosion next door.'
                    )
                  : t(
                      'خیر — قانون بقای رسوب برقرار است: هر حجم ماسه‌ای که آبخیز در سمت بالادست به دام می‌اندازد از سهم پایین‌دست کم می‌شود و موجب عقب‌نشینی سریع‌تر ساحل پایین‌دست می‌گردد.',
                      'No — sediment mass conservation holds: every cubic meter trapped updrift is removed from the downdrift supply, starving and eroding the downdrift shoreline.'
                    )}
              </p>
            )}
          </div>

          {/* Explicit Qualitative Boundary Notice */}
          <div className="rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
            <strong className="font-semibold">
              {t('مرز مدل کیفی در برابر پیش‌بینی عددی: ', 'Qualitative Diagram vs. Quantitative Prediction: ')}
            </strong>
            {t(
              'پلان زیر صرفاً یک نمودار کیفی برای نمایش جهت انتقال رسوب، رسوب‌گذاری بالادست و فرسایش پایین‌دست است و هیچ عدد ساختگی برای «متر عقب‌نشینی در سال» گزارش نمی‌کند. پیش‌بینی عددی خط ساحل نیازمند پایش میدانی، اقلیم موج چندساله و مدل‌سازی عددی (مانند مدل یک‌خطی GENESIS یا ۲بعدی SWAN/Delft3D) است.',
              'The plan view below is strictly qualitative (illustrating drift direction, accretion, and erosion patterns) and intentionally reports NO fabricated retreat meters/year. Quantitative shoreline forecasting requires multi-year wave climate data, field bathymetry, and calibrated numerical models (e.g., 1-line GENESIS or 2D Delft3D/MIKE21).'
            )}
          </div>

          {/* 4 Protection Option Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {COASTAL_INTERVENTION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setIntervention(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  intervention === opt.id
                    ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600 dark:border-sky-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {t(opt.titleFa, opt.titleEn)}
              </button>
            ))}
          </div>

          {/* Qualitative Plan-View SVG */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3">
            <div className="flex items-center justify-between gap-2 mb-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {t('پلان کیفی تکامل خط ساحل (بدون مقیاس عددی عقب‌نشینی)', 'Qualitative Plan-View Shoreline Response (No Fabricated Retreat Distances)')}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {t(selectedOption.categoryFa, selectedOption.categoryEn)}
              </span>
            </div>

            <div dir="ltr" className="w-full overflow-hidden">
              <svg
                viewBox="0 0 640 235"
                className="w-full h-auto block"
                role="img"
                aria-label={`Qualitative shoreline plan view for ${selectedOption.titleEn}`}
              >
                {/* Sea zone (top) & Land zone (bottom) */}
                <rect x="16" y="16" width="608" height="122" rx="6" fill="#0284c7" fillOpacity="0.11" />
                <rect x="16" y="138" width="608" height="82" rx="6" fill="#d97706" fillOpacity="0.13" />

                {/* Oblique incoming wave crests */}
                <text x="26" y="31" fontSize="10" className="fill-sky-700 dark:fill-sky-300" fontFamily="monospace">
                  Oblique Waves ↘
                </text>
                {[0, 1, 2].map((i) => (
                  <line
                    key={i}
                    x1={40 + i * 52}
                    y1={42}
                    x2={98 + i * 52}
                    y2={90}
                    stroke="#0284c7"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.72"
                  />
                ))}

                {/* Longshore littoral drift arrow */}
                <line x1="255" y1="42" x2="405" y2="42" stroke="#0f766e" strokeWidth="2.2" />
                <polygon points="405,37 416,42 405,47" fill="#0f766e" />
                <text x="330" y="33" textAnchor="middle" fontSize="10.5" fontWeight="600" className="fill-teal-700 dark:fill-teal-300" fontFamily="monospace">
                  Longshore Littoral Drift (Q_s) →
                </text>

                {/* Original baseline shoreline (dashed) */}
                <line x1="24" y1="138" x2="616" y2="138" stroke="#64748b" strokeWidth="1.5" strokeDasharray="6 4" />
                <text x="612" y="132" textAnchor="end" fontSize="9.5" className="fill-slate-500 dark:fill-slate-400" fontFamily="monospace">
                  Original Shoreline
                </text>

                {/* Option-specific qualitative geometry */}
                {intervention === 'groin' && (
                  <g>
                    {/* Accretion fillet updrift (left) & erosion bay downdrift (right) */}
                    <path
                      d="M 24 138 Q 210 135 314 102 L 314 138 Z"
                      fill="#10b981"
                      fillOpacity="0.32"
                    />
                    <path
                      d="M 326 138 L 326 176 Q 430 162 616 138 Z"
                      fill="#ef4444"
                      fillOpacity="0.25"
                    />
                    {/* Shifted shoreline curve */}
                    <path
                      d="M 24 138 Q 210 135 314 102 M 326 176 Q 430 162 616 138"
                      fill="none"
                      className="stroke-slate-900 dark:stroke-slate-100"
                      strokeWidth="2.5"
                    />
                    {/* Groin structure */}
                    <rect x="314" y="72" width="12" height="84" rx="2" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
                    <text x="320" y="64" textAnchor="middle" fontSize="10.5" fontWeight="600" className="fill-slate-700 dark:fill-slate-200" fontFamily="monospace">
                      GROIN
                    </text>
                    <text x="200" y="114" textAnchor="middle" fontSize="10.5" fontWeight="600" className="fill-emerald-700 dark:fill-emerald-300" fontFamily="monospace">
                      Updrift Accretion (+)
                    </text>
                    <text x="455" y="182" textAnchor="middle" fontSize="10.5" fontWeight="600" className="fill-rose-700 dark:fill-rose-300" fontFamily="monospace">
                      Downdrift Erosion (−)
                    </text>
                  </g>
                )}

                {intervention === 'detached_breakwater' && (
                  <g>
                    {/* Leeward salient & minor downdrift deficit */}
                    <path
                      d="M 160 138 Q 260 136 320 108 Q 380 136 450 138 Z"
                      fill="#10b981"
                      fillOpacity="0.32"
                    />
                    <path
                      d="M 450 138 Q 520 158 616 138 Z"
                      fill="#ef4444"
                      fillOpacity="0.22"
                    />
                    <path
                      d="M 24 138 L 160 138 Q 260 136 320 108 Q 380 136 450 138 Q 520 158 616 138"
                      fill="none"
                      className="stroke-slate-900 dark:stroke-slate-100"
                      strokeWidth="2.5"
                    />
                    {/* Offshore breakwater bar */}
                    <rect x="235" y="74" width="170" height="14" rx="4" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
                    <text x="320" y="66" textAnchor="middle" fontSize="10.5" fontWeight="600" className="fill-slate-700 dark:fill-slate-200" fontFamily="monospace">
                      DETACHED BREAKWATER
                    </text>
                    <text x="320" y="102" textAnchor="middle" fontSize="10" fontWeight="600" className="fill-emerald-700 dark:fill-emerald-300" fontFamily="monospace">
                      Wave Shadow → Salient
                    </text>
                    <text x="530" y="170" textAnchor="middle" fontSize="10" fontWeight="600" className="fill-rose-700 dark:fill-rose-300" fontFamily="monospace">
                      Risk if Tombolo Closes
                    </text>
                  </g>
                )}

                {intervention === 'seawall_revetment' && (
                  <g>
                    {/* Narrowed beach & flanking erosion */}
                    <path
                      d="M 24 138 Q 145 142 185 162 L 185 138 Z M 455 138 L 455 168 Q 525 154 616 138 Z"
                      fill="#ef4444"
                      fillOpacity="0.24"
                    />
                    <path
                      d="M 24 138 Q 145 142 185 162 M 455 168 Q 525 154 616 138"
                      fill="none"
                      className="stroke-slate-900 dark:stroke-slate-100"
                      strokeWidth="2.3"
                    />
                    {/* Seawall line */}
                    <rect x="185" y="146" width="270" height="12" rx="2" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
                    <text x="320" y="176" textAnchor="middle" fontSize="10.5" fontWeight="600" className="fill-slate-700 dark:fill-slate-200" fontFamily="monospace">
                      ARMORED SEAWALL / REVETMENT (Backshore Fixed)
                    </text>
                    <text x="320" y="120" textAnchor="middle" fontSize="10" fontWeight="600" className="fill-rose-700 dark:fill-rose-300" fontFamily="monospace">
                      Wave Reflection → Toe Scour & Narrowed Beach
                    </text>
                    <text x="530" y="182" textAnchor="middle" fontSize="9.5" fontWeight="600" className="fill-rose-700 dark:fill-rose-300" fontFamily="monospace">
                      End Flanking Erosion
                    </text>
                  </g>
                )}

                {intervention === 'beach_nourishment' && (
                  <g>
                    {/* Widened nourished beach band feeding downdrift */}
                    <path
                      d="M 90 138 Q 170 108 320 106 Q 470 108 560 138 Z"
                      fill="#10b981"
                      fillOpacity="0.30"
                    />
                    <path
                      d="M 24 138 L 90 138 Q 170 108 320 106 Q 470 108 560 138 L 616 138"
                      fill="none"
                      stroke="#047857"
                      strokeWidth="2.6"
                    />
                    {/* Vegetated dune strip behind */}
                    <rect x="120" y="158" width="400" height="18" rx="8" fill="#15803d" fillOpacity="0.24" stroke="#15803d" strokeWidth="1.2" />
                    <text x="320" y="170" textAnchor="middle" fontSize="10" fontWeight="600" className="fill-emerald-800 dark:fill-emerald-300" fontFamily="monospace">
                      Vegetated Dune Buffer (Storm Reserve)
                    </text>
                    <text x="320" y="96" textAnchor="middle" fontSize="10.5" fontWeight="600" className="fill-emerald-700 dark:fill-emerald-300" fontFamily="monospace">
                      Nourished Beach Buffer (Feeds Downdrift · Periodic Renourishment)
                    </text>
                  </g>
                )}

                <text x="26" y="210" fontSize="10" className="fill-amber-800 dark:fill-amber-300" fontFamily="monospace">
                  Upland / Backshore
                </text>
                <text x="614" y="210" textAnchor="end" fontSize="9.5" className="fill-slate-500 dark:fill-slate-400" fontFamily="monospace">
                  Schematic · Qualitative Only
                </text>
              </svg>
            </div>
          </div>

          {/* 3-Column Qualitative Assessment */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                {t('۱. سازوکار هیدرودینامیکی', '1. Hydrodynamic Mechanism')}
              </p>
              <p className="text-slate-600 dark:text-slate-300">{t(selectedOption.mechanismFa, selectedOption.mechanismEn)}</p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="font-semibold text-emerald-800 dark:text-emerald-300 mb-1">
                {t('۲. اثر بالادست / موضعی', '2. Updrift / Local Effect')}
              </p>
              <p className="text-slate-600 dark:text-slate-300">{t(selectedOption.updriftEffectFa, selectedOption.updriftEffectEn)}</p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="font-semibold text-rose-800 dark:text-rose-300 mb-1">
                {t('۳. ریسک پایین‌دست و نگهداری', '3. Downdrift Risk & Maintenance')}
              </p>
              <p className="text-slate-600 dark:text-slate-300">{t(selectedOption.downdriftRiskFa, selectedOption.downdriftRiskEn)}</p>
              <p className="text-slate-500 dark:text-slate-400 mt-1.5 pt-1.5 border-t border-slate-200 dark:border-slate-800">
                {t(selectedOption.maintenanceFa, selectedOption.maintenanceEn)}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="pt-4 space-y-4">
          {/* Cross-Section Shoaling & Depth-Limited Breaking SVG */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {t('نیمرخ کم‌عمق‌شدگی موج تا نقطهٔ شکست (H_b = 0.78 d_b)', 'Wave Shoaling to Depth-Limited Breaking (H_b = 0.78 d_b)')}
              </span>
              <span dir="ltr" className="font-mono tabular-nums whitespace-nowrap">
                L_0 = {shoaling.L0_m.toFixed(1)} m · d_b = {shoaling.d_b_m.toFixed(2)} m · H_b = {shoaling.H_b_m.toFixed(2)} m
              </span>
            </div>

            <div dir="ltr" className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${wS} ${hS}`}
                className="w-full h-auto block"
                role="img"
                aria-label="Wave shoaling cross-section up to depth-limited breaking point"
              >
                {/* Water fill */}
                <rect x="45" y={swlY} width="560" height="131" fill="#0284c7" fillOpacity="0.11" />
                {/* Sloping seabed */}
                <path d={bedPath} fill="#d97706" fillOpacity="0.22" stroke="#92400e" strokeWidth="1.8" />
                {/* SWL */}
                <line x1="45" y1={swlY} x2="605" y2={swlY} stroke="#0284c7" strokeWidth="1.2" strokeDasharray="4 4" />
                <text x="50" y={swlY - 5} fontSize="10" className="fill-sky-700 dark:fill-sky-300" fontFamily="monospace">
                  SWL (Offshore H_0={input.H0_m.toFixed(1)}m)
                </text>

                {/* Wave height envelope */}
                <path d={waveEnvelopePath} fill="none" stroke="#0284c7" strokeWidth="2.6" />

                {/* Breaking vertical marker */}
                <line x1={breakX} y1={breakCrestY} x2={breakX} y2={breakBedY} stroke="#dc2626" strokeWidth="1.8" strokeDasharray="4 3" />
                <circle cx={breakX} cy={breakCrestY} r="4.5" fill="#dc2626" stroke="#ffffff" strokeWidth="1.5" />
                <text
                  x={Math.max(120, Math.min(475, breakX))}
                  y={Math.max(16, breakCrestY - 8)}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  className="fill-rose-600 dark:fill-rose-400"
                  fontFamily="monospace"
                >
                  Breaking: H_b={shoaling.H_b_m.toFixed(2)}m at d_b={shoaling.d_b_m.toFixed(2)}m
                </text>

                {/* Surf zone brace */}
                <line x1={breakX} y1="194" x2="580" y2="194" stroke="#b91c1c" strokeWidth="1.6" />
                <text x={(breakX + 580) / 2} y="212" textAnchor="middle" fontSize="9.5" fontWeight="600" className="fill-rose-700 dark:fill-rose-300" fontFamily="monospace">
                  Surf Zone x_surf = {shoaling.surfZoneWidth_m.toFixed(0)} m
                </text>
                <text x="58" y="212" fontSize="9.5" className="fill-slate-600 dark:fill-slate-300" fontFamily="monospace">
                  Slope m = 1:{Math.round(1 / input.beachSlope)} · K_s(d_b) = {shoaling.Ks_b.toFixed(2)}
                </text>
              </svg>
            </div>
          </div>

          {/* Sliders & Armor Controls */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="coastal-h0-slider" className="text-slate-600 dark:text-slate-300">
                    {t('ارتفاع موج آب عمیق H_0', 'Deep-Water H_0')}
                  </label>
                  <span dir="ltr" className="font-mono tabular-nums font-semibold">{input.H0_m.toFixed(1)} m</span>
                </div>
                <input
                  id="coastal-h0-slider"
                  type="range"
                  min={1.0}
                  max={5.0}
                  step={0.1}
                  value={input.H0_m}
                  onChange={(e) => setInput((prev) => ({ ...prev, H0_m: Number(e.target.value) }))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="coastal-t-slider" className="text-slate-600 dark:text-slate-300">
                    {t('دوره تناوب موج T', 'Wave Period T')}
                  </label>
                  <span dir="ltr" className="font-mono tabular-nums font-semibold">{input.T_s.toFixed(1)} s</span>
                </div>
                <input
                  id="coastal-t-slider"
                  type="range"
                  min={5.0}
                  max={14.0}
                  step={0.5}
                  value={input.T_s}
                  onChange={(e) => setInput((prev) => ({ ...prev, T_s: Number(e.target.value) }))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mb-1">
                  {t('شیب بستر ساحل (m)', 'Beach Slope (m)')}
                </p>
                <div className="flex items-center gap-1">
                  {[15, 30, 50].map((inv) => {
                    const active = Math.abs(input.beachSlope - 1 / inv) < 0.004;
                    return (
                      <button
                        key={inv}
                        type="button"
                        onClick={() => setInput((prev) => ({ ...prev, beachSlope: 1 / inv }))}
                        className={`flex-1 py-1 text-xs font-mono rounded-md border transition-colors ${
                          active
                            ? 'bg-sky-700 text-white border-sky-700'
                            : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        1:{inv}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mb-1">
                  {t('شیب بدنه موج‌شکن (cot α)', 'Armor Slope (cot α)')}
                </p>
                <div className="flex items-center gap-1">
                  {[1.5, 2.0, 3.0].map((cot) => {
                    const active = Math.abs(input.cotAlpha - cot) < 0.1;
                    return (
                      <button
                        key={cot}
                        type="button"
                        onClick={() => setInput((prev) => ({ ...prev, cotAlpha: cot }))}
                        className={`flex-1 py-1 text-xs font-mono rounded-md border transition-colors ${
                          active
                            ? 'bg-sky-700 text-white border-sky-700'
                            : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        1:{cot}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {t('ضریب پایداری هادسون K_D:', 'Hudson Armor Coefficient K_D:')}
              </span>
              {[
                { kd: 2.0, fa: 'سنگ زاویه‌دار · موج شکننده (K_D=2.0)', en: 'Rough Rock · Breaking (K_D=2.0)' },
                { kd: 4.0, fa: 'سنگ زاویه‌دار · غیرشکننده (K_D=4.0)', en: 'Rough Rock · Non-Breaking (K_D=4.0)' },
                { kd: 7.0, fa: 'قطعه بتنی تتراپاد (K_D=7.0)', en: 'Tetrapod Unit (K_D=7.0)' },
              ].map((item) => (
                <button
                  key={item.kd}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, KD_hudson: item.kd }))}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors ${
                    Math.abs(input.KD_hudson - item.kd) < 0.1
                      ? 'bg-slate-900 dark:bg-sky-600 text-white border-slate-900 dark:border-sky-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t(item.fa, item.en)}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Tabular KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('نقطهٔ شکست عمقی و نوع موج‌شکن', 'Depth-Limited Breaking & Type')}
              </p>
              <p dir="ltr" className="text-xl font-bold font-mono tabular-nums text-sky-700 dark:text-sky-400 mt-1 text-start">
                H_b = {shoaling.H_b_m.toFixed(2)} m
              </p>
              <p dir="ltr" className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-mono tabular-nums text-start">
                d_b = {shoaling.d_b_m.toFixed(2)} m · ξ_b = {shoaling.iribarren_xi_b.toFixed(2)} ({breakerTypeLabel})
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('جرم میانهٔ سنگ آرمور هادسون (مقدماتی)', 'Preliminary Hudson Median Armor M_50')}
              </p>
              <p dir="ltr" className="text-xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1 text-start">
                {shoaling.M50_tonnes.toFixed(2)} t
              </p>
              <p dir="ltr" className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-mono tabular-nums text-start">
                W_50 = {shoaling.W50_kN.toFixed(1)} kN · D_n50 = {shoaling.Dn50_m.toFixed(2)} m
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('حساسیت مکعبی به ارتفاع موج (H³)', 'Cubic Wave-Height Sensitivity (H³)')}
              </p>
              <p dir="ltr" className="text-xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400 mt-1 text-start">
                {shoaling.M50_plus20PctWave_tonnes.toFixed(2)} t
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {t(
                  'تنها +20% افزایش ارتفاع موج، جرم سنگ آرمور را +72.8% (1.728 برابر) بیشتر می‌کند.',
                  'Just +20% higher design wave increases required armor mass by +72.8% (1.728×).'
                )}
              </p>
            </div>
          </div>

          {/* Hudson Scope Disclaimer */}
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {t(
              'دامنهٔ آموزشی فرمول هادسون: این برآورد مقدماتی اثر دورهٔ تناوب موج (T)، مدت طوفان (تعداد امواج N)، نفوذپذیری هسته (P) و سطح خسارت مجاز (S) را لحاظ نمی‌کند. طراحی اجرایی موج‌شکن‌های سنگ‌ریزه‌ای بر پایهٔ روابط فن‌در‌میر (Van der Meer) و آزمایش مدل فیزیکی در فلوم موج انجام می‌شود.',
              'Hudson scoping disclaimer: This preliminary sizing omits wave period T, storm duration N, core permeability P, and damage level S. Final rubble-mound breakwater design requires Van der Meer formulations and physical wave-flume testing.'
            )}
          </p>
        </div>
      )}
    </section>
  );
};

export default CoastalBreakwaterScourLab;
