import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  DEFAULT_METRO_STATION_HIGH_GWT,
  DEFAULT_METRO_STATION_LOW_GWT,
  evaluateUndergroundStation,
  type LateralStateMode,
  type WallStiffnessClass,
} from '../../lib/special_structures/underground_excavation';

interface UndergroundStationExcavationLabProps {
  langMode: LangMode;
}

type GwtGuess = 'decreases' | 'increases' | 'unchanged' | null;

export const UndergroundStationExcavationLab: React.FC<UndergroundStationExcavationLabProps> = ({
  langMode,
}) => {
  const isEn = langMode === 'en';
  const [gwtDepthM, setGwtDepthM] = useState<number>(DEFAULT_METRO_STATION_HIGH_GWT.gwtDepth_m);
  const [lateralMode, setLateralMode] = useState<LateralStateMode>('at_rest');
  const [wallClass, setWallClass] = useState<WallStiffnessClass>('stiff_diaphragm');
  const [holdDownKNm, setHoldDownKNm] = useState<number>(0);
  const [guess, setGuess] = useState<GwtGuess>(null);

  const lowRef = useMemo(
    () =>
      evaluateUndergroundStation({
        ...DEFAULT_METRO_STATION_LOW_GWT,
        lateralMode,
        wallClass,
        holdDownResistance_kNm: holdDownKNm,
      }),
    [lateralMode, wallClass, holdDownKNm]
  );

  const highRef = useMemo(
    () =>
      evaluateUndergroundStation({
        ...DEFAULT_METRO_STATION_HIGH_GWT,
        lateralMode,
        wallClass,
        holdDownResistance_kNm: holdDownKNm,
      }),
    [lateralMode, wallClass, holdDownKNm]
  );

  const current = useMemo(
    () =>
      evaluateUndergroundStation({
        ...DEFAULT_METRO_STATION_LOW_GWT,
        gwtDepth_m: gwtDepthM,
        lateralMode,
        wallClass,
        holdDownResistance_kNm: holdDownKNm,
      }),
    [gwtDepthM, lateralMode, wallClass, holdDownKNm]
  );

  const fmt = (n: number, dec = 1) =>
    n.toLocaleString(isEn ? 'en-US' : 'fa-IR', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });

  // Geometry mapping inside Dual SVG (viewBox 640 x 272)
  // Ground surface at y = 70, Excavation base (z = 16 m) at y = 214 -> scale 9 px/m
  const zToY = (z: number) => 70 + (z / current.excavationDepth_m) * 144;
  const gwtY = zToY(current.gwtDepth_m);

  // Pressure profile mapping in right panel (x0 = 438, max width 170 px for 300 kPa)
  const pScale = 165 / 300;
  const effPoints = [
    `438,${zToY(0)}`,
    ...current.pressureProfile.map((pt) => `${438 + pt.sigmaH_eff_kPa * pScale},${zToY(pt.z_m)}`),
    `438,${zToY(current.excavationDepth_m)}`,
  ].join(' ');
  const totPoints = [
    `438,${zToY(0)}`,
    ...current.pressureProfile.map((pt) => `${438 + pt.sigmaH_total_kPa * pScale},${zToY(pt.z_m)}`),
    `438,${zToY(current.excavationDepth_m)}`,
  ].join(' ');

  // Settlement trough curve behind left diaphragm wall (wall outer face at x = 148, moving left to x = 22)
  // Scale: 2.5 H = 40 m mapped across 126 px; max settlement exaggerated visually up to 22 px
  const settlePath = current.settlementProfile
    .map((pt, i) => {
      const px = 148 - (pt.xOverH / 2.5) * 124;
      const py = 70 + Math.min(24, pt.settlement_mm * 0.28);
      return `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(' ');

  const tiltDenom =
    current.neighborTiltRatio > 1e-6 ? Math.round(1 / current.neighborTiltRatio) : 9999;

  return (
    <section
      data-testid="underground-station-lab"
      className="uni-panel p-4 sm:p-5 space-y-4 border-violet-500/25 dark:border-violet-400/25"
      aria-label={
        isEn
          ? 'Cut-and-Cover Urban Metro Station Interactive Studio'
          : 'آزمایشگاه تعاملی ایستگاه مترو با روش ساخت از سطح'
      }
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b uni-divider pb-3">
        <div className="space-y-1">
          <div className="text-xs font-bold text-violet-700 dark:text-violet-300">
            {isEn
              ? 'CE-998 Interactive Studio · Cut-and-Cover Metro Station in Soil (H = 16 m, B = 18 m)'
              : 'آزمایشگاه تعاملی CE-998 · ایستگاه مترو با ساخت از سطح در خاک (H = 16 m، B = 18 m)'}
          </div>
          <h3 className="text-sm sm:text-base font-extrabold text-[#102B42] dark:text-white">
            {isEn
              ? 'Compare Two Groundwater Levels: Lateral Soil + Water Pressure, Buoyancy & Neighbor Settlement'
              : 'مقایسهٔ دو تراز آب زیرزمینی: فشار جانبی خاک و آب، شناوری ایستگاه و نشست ساختمان همسایه'}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            setGwtDepthM(DEFAULT_METRO_STATION_HIGH_GWT.gwtDepth_m);
            setLateralMode('at_rest');
            setWallClass('stiff_diaphragm');
            setHoldDownKNm(0);
          }}
          aria-label={isEn ? 'Reset station parameters' : 'بازنشانی پارامترها'}
          className="min-h-10 px-3 rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-xs font-bold text-[#365672] dark:text-[#C4D6E5] inline-flex items-center gap-1.5 self-start cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isEn ? 'Reset' : 'بازنشانی'}</span>
        </button>
      </div>

      {/* Explicit Soil-vs-Rock Boundary Callout */}
      <div className="flex items-start gap-2.5 rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-400/45 p-3 text-xs text-amber-950 dark:text-amber-100 leading-relaxed">
        <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>{isEn ? 'Model Boundary (Soil ≠ Rock): ' : 'مرز مدل (اینجا خاک است، نه توده‌سنگ): '}</strong>
          {isEn
            ? 'This urban cut-and-cover station is excavated in alluvial soil. Never apply rock-mass classification systems (like Barton’s Q-System from CE-993) to soil excavations — lateral effective stress, hydrostatic water pressure, uplift buoyancy, and ground settlement govern here.'
            : 'این ایستگاه در خاک آبرفتی شهری حفر می‌شود. روش‌های طبقه‌بندی توده‌سنگ (مانند سیستم Q بارتون در درس CE-993) را هرگز به خاک تعمیم نده؛ در اینجا فشار مؤثر خاک، فشار هیدرواستاتیک آب، شناوری کف و نشست ساختمان همسایه حاکم‌اند.'}
        </p>
      </div>

      {/* Guess-First Question */}
      <div className="rounded-xl border border-violet-500/20 dark:border-violet-400/20 bg-violet-50/60 dark:bg-violet-950/20 p-3.5 space-y-2.5">
        <div className="flex items-start gap-2 text-xs sm:text-sm text-[#173B59] dark:text-[#DDEAF5] leading-relaxed">
          <HelpCircle className="w-4 h-4 text-violet-600 dark:text-violet-300 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong className="text-[#102B42] dark:text-white">
              {isEn ? 'Predict before switching GWT: ' : 'پیش از تغییر تراز آب حدس بزن: '}
            </strong>
            {isEn
              ? 'If the groundwater table rises from z_w = 14 m up to z_w = 3 m, submerged soil unit weight drops (γ′ = 10.2 < 18.5 kN/m³). Does the TOTAL lateral thrust on the diaphragm wall decrease or increase?'
              : 'اگر تراز آب زیرزمینی از عمق ۱۴ متری تا ۳ متری بالا بیاید، وزن مخصوص مؤثر خاک کاهش می‌یابد (γ′ = 10.2 < 18.5 kN/m³). آیا کل نیروی جانبی وارد بر دیوار دیافراگمی کم می‌شود یا زیاد؟'}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              {
                id: 'decreases' as const,
                fa: 'کم می‌شود — چون خاک غوطه‌ور سبک‌تر است',
                en: 'Decreases — submerged soil is lighter',
              },
              {
                id: 'increases' as const,
                fa: 'زیاد می‌شود — چون آب با ضریب ۱.۰ فشار می‌آورد نه K',
                en: 'Increases — water pushes with K_w = 1.0 instead of K < 1',
              },
              {
                id: 'unchanged' as const,
                fa: 'تغییر محسوسی نمی‌کند و فقط شناوری عوض می‌شود',
                en: 'Barely changes — only base buoyancy changes',
              },
            ]
          ).map((opt) => {
            const picked = guess === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGuess(opt.id)}
                className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-semibold text-start transition-colors cursor-pointer ${
                  picked
                    ? opt.id === 'increases'
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100'
                      : 'border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
                    : 'border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] text-[#173B59] dark:text-[#D9E7F2] hover:border-violet-500'
                }`}
              >
                {isEn ? opt.en : opt.fa}
              </button>
            );
          })}
        </div>
        {guess && (
          <div className="flex items-start gap-2 rounded-lg bg-white/85 dark:bg-[#0B1722]/85 border border-[#647783]/18 dark:border-[#243B4E] p-2.5 text-xs text-[#2D4A63] dark:text-[#C8D9E8] leading-relaxed">
            <CheckCircle2
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                guess === 'increases'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
              aria-hidden="true"
            />
            <p>
              {isEn
                ? 'Total lateral thrust JUMPS sharply! Although effective soil stress drops (K·γ′ < K·γ), hydrostatic water acts horizontally with coefficient 1.0 (not K = 0.50 or 0.33). At z_w = 3 m, total wall thrust rises from 1,355 to 1,822 kN/m (+34%) while base uplift drives FS_buoyancy down from 5.33 to 0.82 (floatation!).'
                : 'نیروی کل جانبی به‌شدت افزایش می‌یابد! گرچه تنش مؤثر خاک کمتر می‌شود، اما آب با ضریب ۱.۰ (نه K = 0.50 یا 0.33) به دیوار فشار می‌آورد. با بالا آمدن آب به عمق ۳ متر، کل رانش دیواره از 1,355 به 1,822 kN/m (+۳۴٪) جهش می‌کند و ضریب اطمینان شناوری از 5.33 به 0.82 سقوط می‌کند (ریسک شناورشدن ایستگاه!).'}
            </p>
          </div>
        )}
      </div>

      {/* Quick Scenario Toggles (Two Groundwater Tables + Hold-Down Fix) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-[#365672] dark:text-[#B4CCDF]">
          {isEn ? 'Compare Scenarios:' : 'مقایسهٔ سناریوها:'}
        </span>
        <button
          type="button"
          onClick={() => {
            setGwtDepthM(14);
            setHoldDownKNm(0);
          }}
          className={`min-h-11 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            gwtDepthM === 14 && holdDownKNm === 0
              ? 'border-[#0065CF] bg-[#0065CF] text-white'
              : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#122436] text-[#173B59] dark:text-[#D9E7F2]'
          }`}
        >
          <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isEn ? 'Low GWT (z_w = 14 m)' : 'تراز آب پایین (z_w = 14 m)'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setGwtDepthM(3);
            setHoldDownKNm(0);
          }}
          className={`min-h-11 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            gwtDepthM === 3 && holdDownKNm === 0
              ? 'border-rose-600 bg-rose-600 text-white'
              : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#122436] text-[#173B59] dark:text-[#D9E7F2]'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isEn ? 'High GWT (z_w = 3 m · Floats!)' : 'تراز آب بالا (z_w = 3 m · شناوری!)'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setGwtDepthM(3);
            setHoldDownKNm(900);
          }}
          className={`min-h-11 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            gwtDepthM === 3 && holdDownKNm >= 870
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#122436] text-[#173B59] dark:text-[#D9E7F2]'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isEn ? 'High GWT + 900 kN/m Tension Piles' : 'آب بالا + ۹۰۰ kN/m شمع کششی'}</span>
        </button>
      </div>

      {/* Dual Responsive SVG: Cut-and-Cover Metro Station Cross-Section + Layered Pressure Diagram */}
      <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-2.5 sm:p-3 space-y-2 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs px-1">
          <span className="font-semibold text-[#476177] dark:text-[#9CB2C2]">
            {isEn
              ? 'Left: Cut-and-Cover Station, Neighbor Settlement & Instrumentation · Right: Lateral Pressure (σ′_h + u)'
              : 'چپ: مقطع ایستگاه مترو، نشست همسایه و ابزاردقیق · راست: دیاگرام فشار جانبی خاک (σ′_h) و آب (u)'}
          </span>
          <span
            dir="ltr"
            className={`font-bold font-mono-tabular ${
              current.isFloatingRisk
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-300'
            }`}
          >
            z_w = {gwtDepthM.toFixed(1)} m · FS_buoy ={' '}
            {Number.isFinite(current.FS_buoyancy) ? current.FS_buoyancy.toFixed(2) : '∞'}
          </span>
        </div>

        <div dir="ltr" className="w-full">
          <svg
            viewBox="0 0 640 276"
            className="w-full h-auto"
            role="img"
            aria-label={
              isEn
                ? 'Cut-and-cover metro station cross-section with groundwater level, buoyancy uplift, neighbor settlement trough, and lateral earth plus water pressure profile'
                : 'مقطع عرضی ایستگاه مترو با روش ساخت از سطح، تراز آب زیرزمینی، نیروی شناوری، پروفیل نشست همسایه و دیاگرام فشار جانبی خاک و آب'
            }
          >
            {/* Panel Divider */}
            <line
              x1="406"
              y1="14"
              x2="406"
              y2="262"
              stroke="#94A3B8"
              strokeWidth="1.1"
              strokeDasharray="4 4"
              opacity="0.5"
            />

            {/* LEFT PANEL TITLE (aligned right of neighbor building so zero overlap) */}
            <text
              x="266"
              y="16"
              textAnchor="middle"
              className="fill-[#173B59] dark:fill-[#DDEAF5] text-[10.5px] font-bold"
            >
              {isEn ? 'Cut-and-Cover Metro Station Cross-Section' : 'مقطع ایستگاه مترو (ساخت از سطح · دیوار دیافراگمی)'}
            </text>

            {/* Soil background below ground surface (y = 70..252) */}
            <rect
              x="18"
              y="70"
              width="374"
              height="182"
              className="fill-[#EDE5D8] dark:fill-[#1B2632]"
            />

            {/* Saturated Soil / Groundwater Zone below gwtY */}
            {current.submergedHead_m > 0 && (
              <>
                <rect
                  x="18"
                  y={gwtY}
                  width="374"
                  height={252 - gwtY}
                  className="fill-sky-400/25 dark:fill-sky-500/20"
                />
                <line
                  x1="18"
                  y1={gwtY}
                  x2="392"
                  y2={gwtY}
                  stroke="#0284C7"
                  strokeWidth="1.8"
                  strokeDasharray="6 3"
                />
                <polygon points={`28,${gwtY - 7} 35,${gwtY - 7} 31.5,${gwtY}`} fill="#0284C7" />
                <text
                  x="38"
                  y={gwtY < 118 ? gwtY + 13 : gwtY - 5}
                  className="fill-sky-800 dark:fill-sky-300 text-[8.8px] font-bold font-mono"
                >
                  GWT z_w={gwtDepthM.toFixed(0)}m
                </text>
              </>
            )}

            {/* Neighboring Urban Building on Left Surface (x = 46..112, y = 34..70) */}
            <rect
              x="46"
              y="34"
              width="66"
              height="36"
              rx="2"
              className="fill-[#CBD5E1] dark:fill-[#334155] stroke-[#334155] dark:stroke-[#94A3B8]"
              strokeWidth="1.3"
            />
            {[40, 50, 60].map((wy) =>
              [54, 72, 90].map((wx) => (
                <rect
                  key={`${wx}-${wy}`}
                  x={wx}
                  y={wy}
                  width="10"
                  height="5.5"
                  rx="1"
                  className="fill-white/80 dark:fill-[#0F172A]"
                />
              ))
            )}
            <text
              x="79"
              y="28"
              textAnchor="middle"
              className="fill-[#476177] dark:fill-[#9CB2C2] text-[8.5px] font-bold"
            >
              {isEn ? 'Neighbor Bldg' : 'ساختمان همسایه'}
            </text>

            {/* Surface Ground Line + Exaggerated Settlement Trough Curve */}
            <line x1="18" y1="70" x2="148" y2="70" stroke="#475569" strokeWidth="1.4" />
            <line x1="316" y1="70" x2="392" y2="70" stroke="#475569" strokeWidth="1.4" />
            <path d={settlePath} fill="none" stroke="#DC2626" strokeWidth="2.1" />
            <text
              x="82"
              y="88"
              textAnchor="middle"
              className="fill-rose-700 dark:fill-rose-300 text-[8.5px] font-bold font-mono"
            >
              δ_v,max≈{current.deltaVmax_mm.toFixed(0)}mm
            </text>

            {/* Left & Right Diaphragm Walls (embedded below base slab to y = 242) */}
            <rect x="148" y="70" width="9" height="172" className="fill-[#475569] dark:fill-[#94A3B8]" />
            <rect x="307" y="70" width="9" height="172" className="fill-[#475569] dark:fill-[#94A3B8]" />

            {/* Station Backfill Cover (z = 0..2.5 m -> y = 70..92.5) */}
            <rect x="157" y="70" width="150" height="22.5" className="fill-[#D6C7B2] dark:fill-[#273545]" />
            <text x="232" y="84" textAnchor="middle" className="fill-[#334155] dark:fill-[#CBD5E1] text-[8.5px] font-mono font-bold">
              Roof Cover (2.5 m)
            </text>

            {/* Concrete Metro Station Box (y = 92.5..214) */}
            <rect
              x="157"
              y="92.5"
              width="150"
              height="121.5"
              className="fill-white dark:fill-[#0B1722] stroke-[#1E3A5F] dark:stroke-[#64B5FF]"
              strokeWidth="4.5"
            />
            {/* Concourse Intermediate Slab & Center Column */}
            <line x1="159" y1="152" x2="305" y2="152" stroke="#1E3A5F" className="dark:stroke-[#64B5FF]" strokeWidth="3.5" />
            <line x1="232" y1="95" x2="232" y2="212" stroke="#1E3A5F" className="dark:stroke-[#64B5FF]" strokeWidth="3" />
            {/* Temporary Bracing Strut Markers */}
            <line x1="157" y1="112" x2="307" y2="112" stroke="#7C3AED" strokeWidth="1.4" strokeDasharray="5 3" />
            <text x="195" y="135" textAnchor="middle" className="fill-[#476177] dark:fill-[#9CB2C2] text-[8.5px] font-mono">
              Concourse
            </text>
            <text x="195" y="185" textAnchor="middle" className="fill-[#476177] dark:fill-[#9CB2C2] text-[8.5px] font-mono">
              Tracks
            </text>
            <text x="269" y="185" textAnchor="middle" className="fill-[#476177] dark:fill-[#9CB2C2] text-[8.5px] font-mono">
              Platform
            </text>

            {/* Tension Piles under Base Slab if Hold-Down > 0 */}
            {holdDownKNm > 0 && (
              <g stroke="#059669" strokeWidth="3">
                {[180, 215, 250, 285].map((px) => (
                  <line key={px} x1={px} y1="216" x2={px} y2="250" />
                ))}
              </g>
            )}

            {/* Upward Buoyancy / Uplift Arrows under Base Slab */}
            {current.upliftForce_kNm > 0 && (
              <g>
                {[178, 214, 250, 286].map((ux) => (
                  <g key={ux}>
                    <line
                      x1={ux}
                      y1="242"
                      x2={ux}
                      y2="222"
                      stroke={current.isFloatingRisk ? '#DC2626' : '#0284C7'}
                      strokeWidth="2.2"
                    />
                    <polygon
                      points={`${ux},216 ${ux - 4},223 ${ux + 4},223`}
                      fill={current.isFloatingRisk ? '#DC2626' : '#0284C7'}
                    />
                  </g>
                ))}
                <text
                  x="232"
                  y="258"
                  textAnchor="middle"
                  className={`text-[9px] font-mono font-bold ${
                    current.isFloatingRisk
                      ? 'fill-rose-700 dark:fill-rose-400'
                      : 'fill-sky-700 dark:fill-sky-300'
                  }`}
                >
                  U = {current.upliftForce_kNm.toFixed(0)} kN/m · W = {current.totalDownwardWeight_kNm.toFixed(0)} kN/m
                </text>
              </g>
            )}

            {/* Monitoring Instrument Dots (Inclinometer, Piezometer, Surface Marker) */}
            <circle cx="143" cy="140" r="3.8" fill="#10B981" stroke="#FFF" strokeWidth="1" />
            <circle cx="336" cy="170" r="3.8" fill="#0284C7" stroke="#FFF" strokeWidth="1" />
            <circle cx="116" cy="70" r="3.8" fill="#7C3AED" stroke="#FFF" strokeWidth="1" />
            <text x="344" y="173" className="fill-[#173B59] dark:fill-[#B4CCDF] text-[8px] font-mono">
              Piezometer
            </text>
            <text x="320" y="64" className="fill-[#173B59] dark:fill-[#B4CCDF] text-[8px] font-mono">
              Inclinometer
            </text>

            {/* RIGHT PANEL: Lateral Soil (σ'_h) + Water (u) Pressure Diagram */}
            <text
              x="522"
              y="18"
              textAnchor="middle"
              className="fill-[#173B59] dark:fill-[#DDEAF5] text-[10.5px] font-bold"
            >
              {isEn ? 'Lateral Pressure Profile (kPa)' : 'توزیع فشار جانبی دیواره (kPa)'}
            </text>
            <text
              x="522"
              y="32"
              textAnchor="middle"
              className="fill-[#647783] dark:fill-[#9CB2C2] text-[8.5px] font-mono"
            >
              {lateralMode === 'at_rest' ? `At-Rest K₀ = ${current.K0.toFixed(2)}` : `Active K_a = ${current.Ka.toFixed(2)}`} · q = 20 kPa
            </text>

            {/* Depth Axis */}
            <line x1="438" y1="70" x2="438" y2="214" stroke="#334155" className="dark:stroke-[#94A3B8]" strokeWidth="1.8" />
            <line x1="438" y1="214" x2="616" y2="214" stroke="#64748B" strokeWidth="1.2" />

            {/* Total Pressure Area (Water + Soil) */}
            <polygon
              points={totPoints}
              className="fill-sky-500/35 stroke-sky-600 dark:stroke-sky-400"
              strokeWidth="1.8"
            />
            {/* Effective Soil Pressure Area */}
            <polygon
              points={effPoints}
              className="fill-amber-500/40 stroke-amber-700 dark:stroke-amber-400"
              strokeWidth="1.8"
            />

            {/* GWT marker on pressure diagram */}
            {current.submergedHead_m > 0 && (
              <line
                x1="434"
                y1={gwtY}
                x2="612"
                y2={gwtY}
                stroke="#0284C7"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
            )}

            {/* Labels at z = 0 and z = H */}
            <text x="433" y="74" textAnchor="end" className="fill-[#476177] dark:fill-[#9CB2C2] text-[8.5px] font-mono">
              0m
            </text>
            <text x="433" y="217" textAnchor="end" className="fill-[#476177] dark:fill-[#9CB2C2] text-[8.5px] font-mono">
              16m
            </text>
            <text
              x="524"
              y="232"
              textAnchor="middle"
              className="fill-amber-800 dark:fill-amber-300 text-[8.5px] font-mono font-bold"
            >
              σ′_h(H)={current.sigmaH_eff_base_kPa.toFixed(1)} · u(H)={current.poreWater_base_kPa.toFixed(1)} kPa
            </text>
            <text
              x="524"
              y="247"
              textAnchor="middle"
              className="fill-[#0056B8] dark:fill-[#8DCAFF] text-[9px] font-mono font-bold"
            >
              Total P = {current.P_total_kNm.toFixed(0)} kN/m ({current.waterSharePct.toFixed(0)}% water)
            </text>

            {/* Legend */}
            <rect x="442" y="42" width="10" height="8" rx="1.5" className="fill-amber-500/50 stroke-amber-700" />
            <text x="456" y="49" className="fill-[#365672] dark:fill-[#C4D6E5] text-[8.5px] font-mono">
              Soil σ′_h
            </text>
            <rect x="526" y="42" width="10" height="8" rx="1.5" className="fill-sky-500/45 stroke-sky-600" />
            <text x="540" y="49" className="fill-[#365672] dark:fill-[#C4D6E5] text-[8.5px] font-mono">
              Water u
            </text>
          </svg>
        </div>
      </div>

      {/* Interactive Controls Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#173B59] dark:text-[#DDEAF5]">
              {isEn ? 'GWT Depth z_w' : 'عمق تراز آب z_w'}
            </span>
            <span dir="ltr" className="font-mono-tabular text-[#0056B8] dark:text-[#8DCAFF]">
              {gwtDepthM.toFixed(1)} m
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={16}
            step={0.5}
            value={gwtDepthM}
            onChange={(e) => setGwtDepthM(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
        </label>

        <label className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#173B59] dark:text-[#DDEAF5]">
              {isEn ? 'Tension Piles / Ballast' : 'مهار کششی / بالاست'}
            </span>
            <span dir="ltr" className="font-mono-tabular text-emerald-700 dark:text-emerald-300">
              {holdDownKNm} kN/m
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1400}
            step={50}
            value={holdDownKNm}
            onChange={(e) => setHoldDownKNm(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </label>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-2.5 space-y-1.5">
          <div className="text-[11px] font-bold text-[#173B59] dark:text-[#DDEAF5]">
            {isEn ? 'Earth Pressure State' : 'وضعیت فشار جانبی خاک'}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setLateralMode('at_rest')}
              className={`min-h-10 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                lateralMode === 'at_rest'
                  ? 'bg-violet-600 text-white'
                  : 'bg-white dark:bg-[#122436] text-[#365672] dark:text-[#C4D6E5] border border-[#647783]/20 dark:border-[#243B4E]'
              }`}
            >
              {isEn ? 'At-Rest K₀' : 'سکون K₀'}
            </button>
            <button
              type="button"
              onClick={() => setLateralMode('active')}
              className={`min-h-10 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                lateralMode === 'active'
                  ? 'bg-violet-600 text-white'
                  : 'bg-white dark:bg-[#122436] text-[#365672] dark:text-[#C4D6E5] border border-[#647783]/20 dark:border-[#243B4E]'
              }`}
            >
              {isEn ? 'Active K_a' : 'محرک K_a'}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-2.5 space-y-1.5">
          <div className="text-[11px] font-bold text-[#173B59] dark:text-[#DDEAF5]">
            {isEn ? 'Retaining Wall Stiffness' : 'سختی دیوار نگهبان'}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setWallClass('stiff_diaphragm')}
              className={`min-h-10 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                wallClass === 'stiff_diaphragm'
                  ? 'bg-[#0065CF] text-white'
                  : 'bg-white dark:bg-[#122436] text-[#365672] dark:text-[#C4D6E5] border border-[#647783]/20 dark:border-[#243B4E]'
              }`}
            >
              {isEn ? 'Diaphragm' : 'دیافراگمی'}
            </button>
            <button
              type="button"
              onClick={() => setWallClass('flexible_sheetpile')}
              className={`min-h-10 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                wallClass === 'flexible_sheetpile'
                  ? 'bg-[#0065CF] text-white'
                  : 'bg-white dark:bg-[#122436] text-[#365672] dark:text-[#C4D6E5] border border-[#647783]/20 dark:border-[#243B4E]'
              }`}
            >
              {isEn ? 'Sheet Pile' : 'سپری انعطاف‌پذیر'}
            </button>
          </div>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#0065CF]/25 bg-[#F2F8FF] dark:bg-[#122436] p-3 space-y-1">
          <div className="text-[11px] font-bold text-[#0056B8] dark:text-[#8DCAFF]">
            {isEn ? 'Total Lateral Wall Thrust' : 'کل نیروی جانبی روی دیواره'}
          </div>
          <div className="text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
            {fmt(current.P_total_kNm, 1)} kN/m
          </div>
          <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
            {isEn
              ? `Soil ${current.P_soil_eff_kNm.toFixed(0)} + Water ${current.P_water_kNm.toFixed(0)} (${current.waterSharePct.toFixed(0)}%)`
              : `خاک ${fmt(current.P_soil_eff_kNm, 0)} + آب ${fmt(current.P_water_kNm, 0)} (${fmt(current.waterSharePct, 0)}٪ آب)`}
          </div>
        </div>

        <div
          className={`rounded-xl border p-3 space-y-1 ${
            current.isFloatingRisk
              ? 'border-rose-500/45 bg-rose-50 dark:bg-rose-950/30'
              : 'border-emerald-500/35 bg-emerald-50/75 dark:bg-emerald-950/25'
          }`}
        >
          <div
            className={`text-[11px] font-bold ${
              current.isFloatingRisk
                ? 'text-rose-800 dark:text-rose-300'
                : 'text-emerald-800 dark:text-emerald-300'
            }`}
          >
            {isEn ? 'Buoyancy / Floatation FS' : 'ضریب اطمینان شناوری ایستگاه'}
          </div>
          <div className="text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
            FS = {Number.isFinite(current.FS_buoyancy) ? fmt(current.FS_buoyancy, 2) : '∞'}
          </div>
          <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
            {current.isFloatingRisk
              ? isEn
                ? `Needs +${current.extraHoldDownForFS120_kNm.toFixed(0)} kN/m for FS=1.20`
                : `نیازمند +${fmt(current.extraHoldDownForFS120_kNm, 0)} kN/m مهار برای FS=1.20`
              : isEn
              ? 'Safe against empty-box uplift'
              : 'ایمن در برابر شناورشدن باکس خالی'}
          </div>
        </div>

        <div className="rounded-xl border border-violet-500/25 bg-violet-50/70 dark:bg-violet-950/25 p-3 space-y-1">
          <div className="text-[11px] font-bold text-violet-800 dark:text-violet-300">
            {isEn ? 'Preliminary Max Surface Settlement' : 'نشست بیشینهٔ سطحی (برآورد مقدماتی)'}
          </div>
          <div className="text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
            {fmt(current.deltaVmax_mm, 1)} mm
          </div>
          <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
            {isEn
              ? `${current.deltaVmaxPctH.toFixed(2)}% of H · Educational band`
              : `${fmt(current.deltaVmaxPctH, 2)}٪ عمق گود (بازهٔ آموزشی)`}
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-1">
          <div className="text-[11px] font-bold text-[#365672] dark:text-[#B4CCDF]">
            {isEn ? 'Neighbor Building Tilt' : 'چرخش تفاضلی ساختمان همسایه'}
          </div>
          <div className="text-lg font-extrabold font-mono-tabular text-[#102B42] dark:text-white" dir="ltr">
            1 / {tiltDenom}
          </div>
          <div className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
            {isEn
              ? `Near ${current.neighborNearSettlement_mm.toFixed(1)} vs Far ${current.neighborFarSettlement_mm.toFixed(1)} mm`
              : `لبهٔ نزدیک ${fmt(current.neighborNearSettlement_mm, 1)} و دور ${fmt(current.neighborFarSettlement_mm, 1)} mm`}
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Table: Low GWT (14 m) vs High GWT (3 m) */}
      <div className="table-scroll-box overflow-x-auto rounded-xl border border-[#647783]/20 dark:border-[#243B4E]">
        <table className="w-full min-w-[540px] text-xs text-start border-collapse">
          <thead>
            <tr className="bg-[#F2F6FA] dark:bg-[#16293B] text-[#173B59] dark:text-[#D9E7F2]">
              <th className="py-2 px-3 font-bold text-start">
                {isEn ? 'Design Check (H = 16 m, B = 18 m)' : 'شاخص کنترل طراحی (H = 16 m، B = 18 m)'}
              </th>
              <th className="py-2 px-3 font-bold text-start">
                {isEn ? 'Low GWT (z_w = 14 m)' : 'تراز آب پایین (z_w = 14 m)'}
              </th>
              <th className="py-2 px-3 font-bold text-start">
                {isEn ? 'High GWT (z_w = 3 m)' : 'تراز آب بالا (z_w = 3 m)'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#647783]/15 dark:divide-[#243B4E] bg-white dark:bg-[#0B1722]">
            <tr>
              <td className="py-2 px-3 font-semibold text-[#102B42] dark:text-[#EFF7FF]">
                {isEn ? 'Lateral Water Thrust P_water' : 'نیروی جانبی هیدرواستاتیک آب (P_w)'}
              </td>
              <td className="py-2 px-3 font-mono-tabular whitespace-nowrap" dir="ltr">
                {fmt(lowRef.P_water_kNm, 1)} kN/m ({fmt(lowRef.waterSharePct, 1)}%)
              </td>
              <td className="py-2 px-3 font-mono-tabular font-bold text-sky-700 dark:text-sky-300 whitespace-nowrap" dir="ltr">
                {fmt(highRef.P_water_kNm, 1)} kN/m ({fmt(highRef.waterSharePct, 1)}%)
              </td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-semibold text-[#102B42] dark:text-[#EFF7FF]">
                {isEn ? 'Total Lateral Wall Thrust P_total' : 'کل نیروی جانبی دیوار (خاک + آب)'}
              </td>
              <td className="py-2 px-3 font-mono-tabular whitespace-nowrap" dir="ltr">
                {fmt(lowRef.P_total_kNm, 1)} kN/m
              </td>
              <td className="py-2 px-3 font-mono-tabular font-bold text-[#102B42] dark:text-white whitespace-nowrap" dir="ltr">
                {fmt(highRef.P_total_kNm, 1)} kN/m
              </td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-semibold text-[#102B42] dark:text-[#EFF7FF]">
                {isEn ? 'Base Uplift U vs Floatation FS' : 'نیروی شناوری کف (U) و ضریب اطمینان'}
              </td>
              <td className="py-2 px-3 font-mono-tabular text-emerald-700 dark:text-emerald-300 whitespace-nowrap" dir="ltr">
                U = {fmt(lowRef.upliftForce_kNm, 0)} kN/m · FS = {fmt(lowRef.FS_buoyancy, 2)}
              </td>
              <td
                className={`py-2 px-3 font-mono-tabular font-bold whitespace-nowrap ${
                  highRef.isFloatingRisk
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}
                dir="ltr"
              >
                U = {fmt(highRef.upliftForce_kNm, 0)} kN/m · FS = {fmt(highRef.FS_buoyancy, 2)}
              </td>
            </tr>
            <tr>
              <td className="py-2 px-3 font-semibold text-[#102B42] dark:text-[#EFF7FF]">
                {isEn ? 'Settlement & Drawdown Risk' : 'نشست مقدماتی سطح و ریسک افت آب'}
              </td>
              <td className="py-2 px-3 text-[#365672] dark:text-[#C4D6E5]">
                {isEn
                  ? `≈ ${lowRef.deltaVmax_mm.toFixed(0)} mm (Low drawdown risk)`
                  : `حدود ${fmt(lowRef.deltaVmax_mm, 0)} mm (ریسک افت آب کم)`}
              </td>
              <td className="py-2 px-3 font-semibold text-amber-800 dark:text-amber-300">
                {isEn
                  ? `≈ ${highRef.deltaVmax_mm.toFixed(0)} mm + consolidation risk if wall leaks`
                  : `حدود ${fmt(highRef.deltaVmax_mm, 0)} mm + ریسک نشست تحکیمی در صورت نشت آب`}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};
