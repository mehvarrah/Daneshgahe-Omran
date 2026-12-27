import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  solveColebrookFriction,
  solveOpenChannelAndJump,
  solvePipeEglMoody,
  solvePressureManometer,
  solveStreamlineContinuity,
  type HydraulicJumpClass,
  type MoodyHydraulicZone,
} from '../../lib/fluids/fluid_mechanics_lab';
import { SvgSymText } from '../lesson/TextbookMath';

interface SimPanelProps {
  isFa: boolean;
  tempC: number;
}

const SvgText: React.FC<{
  x: number;
  y: number;
  text: string;
  fill?: string;
  fontSize?: number;
  fontWeight?: number | string;
  textAnchor?: 'start' | 'middle' | 'end';
}> = ({
  x,
  y,
  text,
  fill = 'currentColor',
  fontSize = 10,
  fontWeight = 600,
  textAnchor = 'middle',
}) => (
  <text
    x={x}
    y={y}
    fill={fill}
    fontSize={fontSize}
    fontWeight={fontWeight}
    textAnchor={textAnchor}
    style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
  >
    <SvgSymText text={text} />
  </text>
);

const ParamSlider: React.FC<{
  id: string;
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  decimals?: number;
  onChange: (val: number) => void;
}> = ({ id, label, value, unit, min, max, step, decimals = 2, onChange }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between gap-2 text-xs">
      <label htmlFor={id} className="font-medium text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <span dir="ltr" className="font-mono tabular-nums font-semibold text-[#0284C7] dark:text-sky-300 shrink-0">
        {value.toFixed(decimals)} <span className="text-[11px] text-slate-500 dark:text-slate-400">{unit}</span>
      </span>
    </div>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-slate-200 dark:bg-slate-700 accent-[#0284C7]"
    />
  </div>
);

const MetricBox: React.FC<{
  label: string;
  value: string;
  sub?: string;
  tone?: 'default' | 'ok' | 'warn' | 'danger';
}> = ({ label, value, sub, tone = 'default' }) => {
  const toneCls =
    tone === 'danger'
      ? 'border-red-300 dark:border-red-800/70 bg-red-50/70 dark:bg-red-950/30'
      : tone === 'warn'
        ? 'border-amber-400/50 bg-amber-50/65 dark:bg-amber-950/25'
        : tone === 'ok'
          ? 'border-emerald-300 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-950/25'
          : 'border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#0E1E2C]';
  const valCls =
    tone === 'danger'
      ? 'text-red-700 dark:text-red-300'
      : tone === 'warn'
        ? 'text-amber-800 dark:text-amber-300'
        : tone === 'ok'
          ? 'text-emerald-700 dark:text-emerald-300'
          : 'text-[#173B59] dark:text-white';
  return (
    <div className={`rounded-xl border px-3 py-2.5 ${toneCls}`}>
      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{label}</div>
      <div dir="ltr" className={`mt-0.5 text-sm md:text-base font-bold font-mono tabular-nums ${valCls}`}>
        {value}
      </div>
      {sub && <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 leading-tight">{sub}</div>}
    </div>
  );
};

const PedagogyNotesBar: React.FC<{
  isFa: boolean;
  assumptions: string;
  limitations: string;
  prompt: string;
}> = ({ isFa, assumptions, limitations, prompt }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-200 dark:border-[#243B4E]">
    <div className="rounded-lg border border-slate-200 dark:border-[#243B4E] bg-slate-50/80 dark:bg-[#0D1A26] p-3 space-y-1">
      <div className="font-bold text-[#173B59] dark:text-white">{isFa ? 'فرضیات مدل SI' : 'SI Model Assumptions'}</div>
      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{assumptions}</p>
    </div>
    <div className="rounded-lg border border-slate-200 dark:border-[#243B4E] bg-slate-50/80 dark:bg-[#0D1A26] p-3 space-y-1">
      <div className="font-bold text-[#173B59] dark:text-white">{isFa ? 'محدودیت اعتبار' : 'Model Limitations'}</div>
      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{limitations}</p>
    </div>
    <div className="rounded-lg border border-[#0284C7]/30 bg-sky-50/60 dark:bg-sky-950/25 p-3 space-y-1">
      <div className="font-bold text-[#0284C7] dark:text-sky-300">{isFa ? 'پرسش تحلیلی دانشجو' : 'Student Analytical Prompt'}</div>
      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{prompt}</p>
    </div>
  </div>
);

// ============================================================================
// PANEL A: Pressure vs Depth / Multi-Fluid Manometer (SIM-01) + Streamlines (SIM-03)
// ============================================================================
export const ManometerAndStreamlinesPanel: React.FC<SimPanelProps> = ({ isFa, tempC }) => {
  const t = (fa: string, en: string) => (isFa ? fa : en);
  const [subMode, setSubMode] = useState<'manometer' | 'streamlines'>('manometer');

  // SIM-01 state
  const [depthM, setDepthM] = useState(4.5);
  const [fluidSG, setFluidSG] = useState(1.0);
  const [surfaceP0, setSurfaceP0] = useState(10);
  const [manometerSG, setManometerSG] = useState(13.6);
  const [elevM, setElevM] = useState(0);

  // SIM-03 state
  const [nozzleQ, setNozzleQ] = useState(45);
  const [nozzleD1, setNozzleD1] = useState(220);
  const [nozzleD2, setNozzleD2] = useState(110);
  const [nozzleL, setNozzleL] = useState(0.8);

  const manRes = useMemo(
    () =>
      solvePressureManometer({
        depthM,
        fluidSG,
        surfacePressureKpa: surfaceP0,
        manometerSG,
        elevationM: elevM,
        tempC,
      }),
    [depthM, fluidSG, surfaceP0, manometerSG, elevM, tempC]
  );

  const strRes = useMemo(
    () =>
      solveStreamlineContinuity({
        dischargeLs: nozzleQ,
        d1Mm: nozzleD1,
        d2Mm: Math.min(nozzleD2, Math.round(nozzleD1 * 0.9)),
        nozzleLengthM: nozzleL,
        tempC,
      }),
    [nozzleQ, nozzleD1, nozzleD2, nozzleL, tempC]
  );

  const handleReset = () => {
    if (subMode === 'manometer') {
      setDepthM(4.5);
      setFluidSG(1.0);
      setSurfaceP0(10);
      setManometerSG(13.6);
      setElevM(0);
    } else {
      setNozzleQ(45);
      setNozzleD1(220);
      setNozzleD2(110);
      setNozzleL(0.8);
    }
  };

  // SVG scaling for Manometer
  const tankTopY = 48;
  const tankBotY = 204;
  const maxVisualH = 148;
  const fluidFillPx = Math.max(24, Math.min(maxVisualH, (depthM / 12) * maxVisualH));
  const fluidTopY = tankBotY - fluidFillPx;
  const prismW = Math.min(72, Math.max(18, (Math.max(5, manRes.bottomGaugeKpa) / 140) * 68));
  const topPrismW = Math.min(prismW * 0.85, Math.max(0, (Math.max(0, surfaceP0) / 140) * 68));
  const manShiftPx = Math.max(-36, Math.min(58, (manRes.manometerDeflectionMm / 1200) * 58));

  // SVG scaling for Converging Nozzle
  const safeD2 = Math.min(nozzleD2, Math.round(nozzleD1 * 0.9));
  const halfH1 = Math.max(26, Math.min(68, (nozzleD1 / 400) * 68));
  const halfH2 = Math.max(12, Math.min(halfH1 - 4, (safeD2 / 400) * 68));
  const midY = 122;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex sm:inline-flex max-w-full overflow-x-auto no-scrollbar items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1722] border border-slate-200 dark:border-[#243B4E]">
          <button
            type="button"
            onClick={() => setSubMode('manometer')}
            aria-pressed={subMode === 'manometer'}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subMode === 'manometer'
                ? 'bg-white dark:bg-[#173046] text-[#173B59] dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t('SIM-01: فشار هیدرواستاتیکی و مانومتر U', 'SIM-01: Hydrostatic Pressure & U-Tube Manometer')}
          </button>
          <button
            type="button"
            onClick={() => setSubMode('streamlines')}
            aria-pressed={subMode === 'streamlines'}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subMode === 'streamlines'
                ? 'bg-white dark:bg-[#173046] text-[#173B59] dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t('SIM-03: خطوط جریان، پیوستگی و شتاب همرفتی', 'SIM-03: Streamlines & Convective Acceleration')}
          </button>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#243B4E] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#173046]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('بازنشانی مقادیر', 'Reset')}</span>
        </button>
      </div>

      {subMode === 'manometer' ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Stage */}
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0D1A26] p-3">
                <svg viewBox="0 0 460 245" className="w-full h-auto select-none text-slate-700 dark:text-slate-200" role="img" aria-label={t('شبیه‌ساز مخزن و مانومتر U چندسیاله', 'Tank pressure prism and U-tube manometer')}>
                  <defs>
                    <linearGradient id="p6TankGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#0284C7" stopOpacity="0.52" />
                    </linearGradient>
                  </defs>
                  {/* Tank walls */}
                  <rect x="46" y={tankTopY} width="150" height={tankBotY - tankTopY} fill="none" stroke="currentColor" strokeWidth="2.5" />
                  {/* Tank fluid */}
                  <rect x="47.5" y={fluidTopY} width="147" height={tankBotY - fluidTopY - 1} fill="url(#p6TankGrad)" />
                  <line x1="47" y1={fluidTopY} x2="195" y2={fluidTopY} stroke="#0284C7" strokeWidth="2" />
                  {/* Surface pressure label */}
                  <SvgText x={121} y={Math.max(36, fluidTopY - 9)} text={`p_0 = ${surfaceP0.toFixed(0)} kPa (gage)`} fill="#0284C7" fontSize={9.5} />
                  {/* Depth h indicator */}
                  <line x1="34" y1={fluidTopY} x2="34" y2={tankBotY} stroke="#D97706" strokeWidth="1.6" />
                  <SvgText x={22} y={(fluidTopY + tankBotY) / 2} text={`h=${depthM.toFixed(1)}m`} fill="#D97706" fontSize={9.5} />
                  {/* Pressure Trapezoid on right wall inside tank */}
                  <polygon
                    points={`194,${fluidTopY} ${194 - topPrismW},${fluidTopY} ${194 - prismW},${tankBotY - 1} 194,${tankBotY - 1}`}
                    fill="#DC2626"
                    fillOpacity="0.16"
                    stroke="#DC2626"
                    strokeWidth="1.5"
                  />
                  <SvgText x={194 - prismW / 2} y={tankBotY - 8} text={`p=${manRes.bottomGaugeKpa.toFixed(1)} kPa`} fill="#DC2626" fontSize={9} />

                  {/* Connecting tube to U-tube manometer */}
                  <path d="M 196 188 L 270 188 L 270 218 Q 270 232 292 232 L 328 232 Q 350 232 350 218 L 350 42" fill="none" stroke="currentColor" strokeWidth="10" strokeOpacity="0.18" />
                  <path d="M 196 188 L 270 188 L 270 218 Q 270 232 292 232 L 328 232 Q 350 232 350 218 L 350 42" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  {/* Manometer heavy fluid column */}
                  <path
                    d={`M 270 ${178 + manShiftPx * 0.35} L 270 218 Q 270 232 292 232 L 328 232 Q 350 232 350 218 L 350 ${Math.max(54, 178 - manShiftPx * 1.45)}`}
                    fill="none"
                    stroke="#475569"
                    strokeWidth="6.5"
                  />
                  {/* Deflection Δh_m callout */}
                  <line
                    x1="366"
                    y1={178 + manShiftPx * 0.35}
                    x2="366"
                    y2={Math.max(54, 178 - manShiftPx * 1.45)}
                    stroke="#0284C7"
                    strokeWidth="1.8"
                  />
                  <SvgText x={410} y={120} text={`Δh_m = ${manRes.manometerDeflectionMm.toFixed(0)} mm`} fill="#0284C7" fontSize={9.5} />
                  <SvgText x={410} y={136} text={`SG_m = ${manometerSG.toFixed(2)}`} fill="#64748B" fontSize={9} />
                  <SvgText x={350} y={32} text="p_atm" fill="#64748B" fontSize={9} />
                  <SvgText x={121} y={232} text={`γ = ${manRes.gammaFluidKnM3.toFixed(2)} kN/m³`} fill="#173B59" fontSize={9.5} />
                </svg>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <MetricBox label={t('فشار گیج کف (p_g)', 'Bottom Gauge')} value={`${manRes.bottomGaugeKpa.toFixed(1)} kPa`} sub={`H₂O eq: ${manRes.equivalentWaterHeadM.toFixed(2)} m`} />
                <MetricBox label={t('فشار مطلق کف (p_abs)', 'Bottom Abs.')} value={`${manRes.bottomAbsKpa.toFixed(1)} kPa`} sub={`p_atm = ${manRes.pAtmKpa.toFixed(1)} kPa`} />
                <MetricBox label={t('انحراف مانومتر (Δh_m)', 'Manometer Δh_m')} value={`${manRes.manometerDeflectionMm.toFixed(0)} mm`} sub={`Hg eq: ${manRes.equivalentHgHeadMm.toFixed(0)} mm`} tone="ok" />
                <MetricBox label={t('نیروی دیواره در واحد عرض', 'Wall Force / m')} value={`${manRes.wallForcePerMeterKnM.toFixed(1)} kN/m`} sub={`2h → p×${manRes.doubleDepthPressureRatio.toFixed(2)}, F×${manRes.doubleDepthForceRatio.toFixed(2)}`} />
              </div>
            </div>

            {/* Control Deck */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-3.5">
              <div className="text-xs font-bold text-[#173B59] dark:text-white">
                {t('تنظیم پارامترهای مخزن و مانومتر (SI)', 'Tank & Manometer Parameters (SI)')}
              </div>
              <ParamSlider id="p6-man-h" label={t('عمق سیال مخزن (h)', 'Fluid Depth (h)')} value={depthM} unit="m" min={0.5} max={12} step={0.1} decimals={1} onChange={setDepthM} />
              <ParamSlider id="p6-man-sg" label={t('چگالی نسبی سیال مخزن (SG)', 'Tank Fluid SG')} value={fluidSG} unit="-" min={0.65} max={1.6} step={0.05} decimals={2} onChange={setFluidSG} />
              <ParamSlider id="p6-man-p0" label={t('فشار گیج سطح آزاد (p₀)', 'Free-Surface p₀')} value={surfaceP0} unit="kPa" min={-20} max={100} step={2} decimals={0} onChange={setSurfaceP0} />
              <ParamSlider id="p6-man-sgm" label={t('چگالی نسبی سیال مانومتر (SG_m)', 'Manometer SG_m')} value={manometerSG} unit="-" min={1.2} max={13.6} step={0.2} decimals={1} onChange={setManometerSG} />
              <ParamSlider id="p6-man-z" label={t('ارتفاع سایت از سطح دریا', 'Site Elevation')} value={elevM} unit="m" min={0} max={2500} step={100} decimals={0} onChange={setElevM} />

              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  { label: t('جیوه (13.6)', 'Hg (13.6)'), val: 13.6 },
                  { label: t('روغن سنگین (2.95)', 'Heavy Oil (2.95)'), val: 2.95 },
                  { label: t('محلول نمکی (1.6)', 'Brine (1.6)'), val: 1.6 },
                ].map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => setManometerSG(preset.val)}
                    className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-[#243B4E] text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-[#007AFF]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <PedagogyNotesBar
            isFa={isFa}
            assumptions={t('سیال ساکن، تراکم‌ناپذیر، میدان ثقل یکنواخت g = 9.807 m/s² و لوله مانومتر بدون هوازدگی.', 'Static, incompressible fluid, uniform gravity g = 9.807 m/s², air-free manometer leg.')}
            limitations={t('برای مخازن شتاب‌دار، گازهای با ارتفاع زیاد (جو) و سیالات لایه‌بندی‌شده با چگالی متغیر صادق نیست.', 'Not valid for accelerating tanks, tall compressible gas columns, or stratified density profiles.')}
            prompt={t('اگر فشار سطح آزاد p₀ = 0 باشد و عمق آب h دو برابر شود، فشار کف چند برابر و نیروی کل روی دیواره قائم چند برابر می‌شود؟ پاسخ را از کارت چهارم کنترل کنید.', 'With p₀ = 0, when depth doubles, by what factors do bottom pressure and total wall force scale? Verify in KPI #4.')}
          />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Stage */}
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0D1A26] p-3">
                <svg viewBox="0 0 460 245" className="w-full h-auto select-none text-slate-700 dark:text-slate-200" role="img" aria-label={t('شبیه‌ساز خطوط جریان و شتاب همرفتی در نازل همگرا', 'Converging nozzle streamlines and convective acceleration')}>
                  <defs>
                    <marker id="p6VelArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
                    </marker>
                  </defs>
                  {/* Nozzle filled interior */}
                  <path
                    d={`M 42 ${midY - halfH1} L 130 ${midY - halfH1} L 325 ${midY - halfH2} L 420 ${midY - halfH2} L 420 ${midY + halfH2} L 325 ${midY + halfH2} L 130 ${midY + halfH1} L 42 ${midY + halfH1} Z`}
                    fill="#38BDF8"
                    fillOpacity="0.2"
                  />
                  {/* Upper & Lower walls */}
                  <path d={`M 42 ${midY - halfH1} L 130 ${midY - halfH1} L 325 ${midY - halfH2} L 420 ${midY - halfH2}`} fill="none" stroke="currentColor" strokeWidth="2.8" />
                  <path d={`M 42 ${midY + halfH1} L 130 ${midY + halfH1} L 325 ${midY + halfH2} L 420 ${midY + halfH2}`} fill="none" stroke="currentColor" strokeWidth="2.8" />

                  {/* 5 Smooth Converging Streamlines */}
                  {[-0.68, -0.34, 0, 0.34, 0.68].map((f, idx) => (
                    <path
                      key={idx}
                      d={`M 48 ${midY + f * halfH1} L 130 ${midY + f * halfH1} L 325 ${midY + f * halfH2} L 414 ${midY + f * halfH2}`}
                      fill="none"
                      stroke="#0284C7"
                      strokeWidth={f === 0 ? 1.8 : 1.25}
                      strokeDasharray={f === 0 ? undefined : '5 3'}
                    />
                  ))}

                  {/* Scaled Velocity Vectors at Inlet & Throat */}
                  <line x1="65" y1={midY} x2={65 + Math.min(48, Math.max(18, strRes.v1Ms * 14))} y2={midY} stroke="#DC2626" strokeWidth="2.4" markerEnd="url(#p6VelArr)" />
                  <line x1="340" y1={midY} x2={340 + Math.min(68, Math.max(26, strRes.v2Ms * 8))} y2={midY} stroke="#DC2626" strokeWidth="2.8" markerEnd="url(#p6VelArr)" />

                  <SvgText x={86} y={midY - halfH1 - 12} text={`D_1 = ${nozzleD1} mm`} fill="#173B59" fontSize={10} />
                  <SvgText x={86} y={midY + halfH1 + 16} text={`V_1 = ${strRes.v1Ms.toFixed(2)} m/s`} fill="#DC2626" fontSize={10} />
                  <SvgText x={372} y={midY - halfH2 - 12} text={`D_2 = ${safeD2} mm`} fill="#173B59" fontSize={10} />
                  <SvgText x={372} y={midY + halfH2 + 16} text={`V_2 = ${strRes.v2Ms.toFixed(2)} m/s`} fill="#DC2626" fontSize={10} />
                  <SvgText x={230} y={228} text={`∂V/∂t = 0  |  a_s,avg = V·(dV/ds) = +${strRes.avgConvectiveAccelMs2.toFixed(1)} m/s²`} fill="#0284C7" fontSize={9.8} />
                </svg>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <MetricBox label={t('سرعت ورودی / گلوگاه', 'V₁ → V₂')} value={`${strRes.v1Ms.toFixed(2)} → ${strRes.v2Ms.toFixed(2)}`} sub="m/s" />
                <MetricBox label={t('نسبت سرعت (D₁/D₂)²', 'Speed Ratio')} value={`×${strRes.velocityRatio.toFixed(2)}`} sub={`(D₁/D₂)⁴ = ×${strRes.velocityHeadRatio.toFixed(1)}`} tone="ok" />
                <MetricBox label={t('شتاب همرفتی متوسط', 'Avg Convective a_s')} value={`${strRes.avgConvectiveAccelMs2.toFixed(1)} m/s²`} sub={t('در جریان پایا!', 'Steady flow!')} />
                <MetricBox label={t('افت فشار ایده‌آل Δp', 'Ideal Δp')} value={`${strRes.idealPressureDropKpa.toFixed(1)} kPa`} sub={t('تبدیل به هد سرعتی', 'To velocity head')} />
              </div>
            </div>

            {/* Control Deck */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-3.5">
              <div className="text-xs font-bold text-[#173B59] dark:text-white">
                {t('تنظیم هندسه نازل و دبی (SI)', 'Nozzle Geometry & Discharge (SI)')}
              </div>
              <ParamSlider id="p6-str-q" label={t('دبی حجمی (Q)', 'Discharge (Q)')} value={nozzleQ} unit="L/s" min={10} max={200} step={5} decimals={0} onChange={setNozzleQ} />
              <ParamSlider id="p6-str-d1" label={t('قطر ورودی (D₁)', 'Inlet Diameter (D₁)')} value={nozzleD1} unit="mm" min={120} max={400} step={10} decimals={0} onChange={setNozzleD1} />
              <ParamSlider id="p6-str-d2" label={t('قطر گلوگاه (D₂)', 'Throat Diameter (D₂)')} value={safeD2} unit="mm" min={50} max={Math.round(nozzleD1 * 0.9)} step={5} decimals={0} onChange={setNozzleD2} />
              <ParamSlider id="p6-str-l" label={t('طول ناحیه همگرا (L)', 'Converging Length (L)')} value={nozzleL} unit="m" min={0.3} max={2.0} step={0.1} decimals={1} onChange={setNozzleL} />
            </div>
          </div>

          <PedagogyNotesBar
            isFa={isFa}
            assumptions={t('جریان پایا (∂V/∂t = 0)، تراکم‌ناپذیر (ρ ثابت) و توزیع سرعت یکنواخت متوسط در هر مقطع عرضی.', 'Steady (∂V/∂t = 0), incompressible flow with 1D cross-sectional mean velocity.')}
            limitations={t('اثر لایه مرزی کنار دیواره و گردابه‌های گوشه‌های تند در مدل یک‌بعدی لحاظ نمی‌شوند.', 'Wall boundary layers and sharp-corner recirculation eddies are not resolved in 1D.')}
            prompt={t('اگر قطر خروجی D₂ دقیقاً نصف قطر ورودی D₁ شود، سرعت و هد سرعتی هرکدام چند برابر می‌شوند؟ (نسبت ۴× و ۱۶× را بررسی کنید).', 'When D₂ = 0.5·D₁, verify why velocity quadruples (×4) while velocity head increases 16-fold (×16).')}
          />
        </>
      )}
    </div>
  );
};

// ============================================================================
// PANEL B: Live Pipeline EGL/HGL, D^-5 Sensitivity, Velocity Profile & Moody Chart (SIM-05..08)
// ============================================================================
export const PipeEglMoodyPanel: React.FC<SimPanelProps> = ({ isFa, tempC }) => {
  const t = (fa: string, en: string) => (isFa ? fa : en);

  const [Qls, setQls] = useState(70);
  const [Dmm, setDmm] = useState(250);
  const [Lm, setLm] = useState(700);
  const [epsMm, setEpsMm] = useState(0.15);
  const [HpM, setHpM] = useState(24);
  const [valveK, setValveK] = useState(4.5);
  const [summitZ, setSummitZ] = useState(34);
  const [visualView, setVisualView] = useState<'egl' | 'moody'>('egl');

  const res = useMemo(
    () =>
      solvePipeEglMoody({
        dischargeLs: Qls,
        diameterMm: Dmm,
        lengthM: Lm,
        roughnessMm: epsMm,
        pumpHeadM: HpM,
        valveK,
        res1ElevM: 20,
        summitElevM: summitZ,
        tempC,
      }),
    [Qls, Dmm, Lm, epsMm, HpM, valveK, summitZ, tempC]
  );

  const handleReset = () => {
    setQls(70);
    setDmm(250);
    setLm(700);
    setEpsMm(0.15);
    setHpM(24);
    setValveK(4.5);
    setSummitZ(34);
  };

  const zoneLabel = (z: MoodyHydraulicZone) => {
    const map: Record<MoodyHydraulicZone, [string, string]> = {
      laminar: ['آرام (f = 64/Re)', 'Laminar (64/Re)'],
      transition: ['گذار ناپایدار', 'Transition'],
      smooth_turbulent: ['آشفته صاف هیدرولیکی', 'Smooth Turbulent'],
      transitional_rough: ['آشفته زبر انتقالی', 'Transitional Rough'],
      fully_rough: ['آشفته کاملاً زبر (مستقل از Re)', 'Fully Rough (Re-indep.)'],
    };
    return t(map[z][0], map[z][1]);
  };

  // EGL / HGL SVG coordinate mapper
  const eglAllY = res.stations.flatMap((s) => [s.pipeElevM, s.hglM, s.eglM]);
  const zMin = Math.min(...eglAllY) - 4;
  const zMax = Math.max(...eglAllY) + 5;
  const zSpan = Math.max(10, zMax - zMin);
  const mapEglX = (frac: number) => 44 + frac * 388;
  const mapEglY = (zVal: number) => 205 - ((zVal - zMin) / zSpan) * 165;

  const pipePath = res.stations.map((s, i) => `${i === 0 ? 'M' : 'L'} ${mapEglX(s.xFrac).toFixed(1)} ${mapEglY(s.pipeElevM).toFixed(1)}`).join(' ');
  const hglPath = res.stations.map((s, i) => `${i === 0 ? 'M' : 'L'} ${mapEglX(s.xFrac).toFixed(1)} ${mapEglY(s.hglM).toFixed(1)}`).join(' ');
  const eglPath = res.stations.map((s, i) => `${i === 0 ? 'M' : 'L'} ${mapEglX(s.xFrac).toFixed(1)} ${mapEglY(s.eglM).toFixed(1)}`).join(' ');
  const summitSt = res.stations[3];

  // Moody SVG coordinate mapper: log10(Re) in [2.5, 7.5], log10(f) in [-2.1, -0.9] (f from 0.008 to 0.125)
  const mapMoodyX = (re: number) => {
    const lr = Math.max(2.5, Math.min(7.5, Math.log10(Math.max(300, re))));
    return 52 + ((lr - 2.5) / 5.0) * 265;
  };
  const mapMoodyY = (fVal: number) => {
    const lf = Math.max(-2.1, Math.min(-0.9, Math.log10(Math.max(0.008, fVal))));
    return 202 - ((lf - -2.1) / 1.2) * 168;
  };
  const moodyCurves = useMemo(() => {
    const rels = [0.00005, 0.0005, 0.002, 0.01, 0.03];
    const rePts = [4000, 1e4, 3e4, 1e5, 3e5, 1e6, 3e6, 1e7, 3e7];
    return rels.map((ed) => ({
      ed,
      d: rePts
        .map((r, i) => `${i === 0 ? 'M' : 'L'} ${mapMoodyX(r).toFixed(1)} ${mapMoodyY(solveColebrookFriction(r, ed).exact).toFixed(1)}`)
        .join(' '),
    }));
  }, []);

  const opMx = mapMoodyX(res.reynoldsNumber);
  const opMy = mapMoodyY(res.frictionFactorExact);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex sm:inline-flex max-w-full overflow-x-auto no-scrollbar items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1722] border border-slate-200 dark:border-[#243B4E]">
          <button
            type="button"
            onClick={() => setVisualView('egl')}
            aria-pressed={visualView === 'egl'}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              visualView === 'egl'
                ? 'bg-white dark:bg-[#173046] text-[#173B59] dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t('SIM-05 & 06: خط انرژی (EGL/HGL) و حساسیت قطر', 'SIM-05 & 06: Pipeline EGL/HGL & D⁻⁵')}
          </button>
          <button
            type="button"
            onClick={() => setVisualView('moody')}
            aria-pressed={visualView === 'moody'}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              visualView === 'moody'
                ? 'bg-white dark:bg-[#173046] text-[#173B59] dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t('SIM-07 & 08: نمودار مودی زنده و نیمرخ سرعت', 'SIM-07 & 08: Live Moody Chart & Velocity Profile')}
          </button>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#243B4E] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#173046]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('بازنشانی مقادیر', 'Reset')}</span>
        </button>
      </div>

      {/* Summit Risk Dual-Coded Status Banner */}
      {res.summitRisk !== 'safe' && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold ${
            res.summitRisk === 'cavitation'
              ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/35 text-red-800 dark:text-red-200'
              : 'border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {res.summitRisk === 'cavitation'
              ? t(
                  `هشدار بحرانی کاویتاسیون در نقطه اوج! فشار گیج ${res.summitPressureKpa.toFixed(1)} kPa زیر فشار بخار است.`,
                  `Critical Summit Cavitation! Gauge pressure ${res.summitPressureKpa.toFixed(1)} kPa fell below vapor pressure.`
                )
              : t(
                  `هشدار فشار منفی (مکش) در نقطه اوج: HGL به اندازه ${Math.abs(res.summitPressureHeadM).toFixed(2)} m پایین‌تر از محور لوله قرار گرفته است (ریسک ورود هوا/آلودگی).`,
                  `Negative Gauge Pressure at Summit: HGL lies ${Math.abs(res.summitPressureHeadM).toFixed(2)} m below pipe centerline (air intrusion risk).`
                )}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Visual Stage */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0D1A26] p-3">
            {visualView === 'egl' ? (
              <svg viewBox="0 0 460 245" className="w-full h-auto select-none text-slate-700 dark:text-slate-200" role="img" aria-label={t('نمودار زنده خطوط EGL و HGL در خط لوله', 'Live pipeline EGL and HGL profile')}>
                {/* Legend */}
                <line x1="50" y1="16" x2="72" y2="16" stroke="#D97706" strokeWidth="2.2" strokeDasharray="5 3" />
                <SvgText x={92} y={19} text="EGL" fill="#D97706" fontSize={9.5} />
                <line x1="126" y1="16" x2="148" y2="16" stroke="#0284C7" strokeWidth="2.2" />
                <SvgText x={168} y={19} text="HGL" fill="#0284C7" fontSize={9.5} />
                <line x1="204" y1="16" x2="226" y2="16" stroke="#334155" strokeWidth="3.2" />
                <SvgText x={256} y={19} text="Pipe Axis" fill="#475569" fontSize={9.5} />

                {/* Reservoir blocks */}
                <rect x="22" y={mapEglY(res.stations[0].eglM)} width="22" height={220 - mapEglY(res.stations[0].eglM)} fill="#0284C7" fillOpacity="0.22" stroke="#0284C7" strokeWidth="1.5" />
                <rect x="432" y={Math.max(36, Math.min(205, mapEglY(res.res2ElevM)))} width="20" height={Math.max(15, 220 - Math.max(36, Math.min(205, mapEglY(res.res2ElevM))))} fill="#0284C7" fillOpacity="0.22" stroke="#0284C7" strokeWidth="1.5" />

                {/* Pipe Centerline, HGL, EGL */}
                <path d={pipePath} fill="none" stroke="#334155" strokeWidth="3.6" strokeLinejoin="round" />
                <path d={hglPath} fill="none" stroke="#0284C7" strokeWidth="2.2" />
                <path d={eglPath} fill="none" stroke="#D97706" strokeWidth="2.2" strokeDasharray="5 3" />

                {/* Pump Circle & Valve Bowtie */}
                <circle cx={mapEglX(0.155)} cy={mapEglY(res.stations[1].pipeElevM)} r="8" fill="#FFFFFF" stroke="#059669" strokeWidth="2.2" />
                <SvgText x={mapEglX(0.155)} y={mapEglY(res.stations[1].pipeElevM) + 3} text="P" fill="#059669" fontSize={9.5} fontWeight={700} />
                <SvgText x={mapEglX(0.16)} y={mapEglY(res.stations[2].eglM) - 8} text={`+H_p=${HpM}m`} fill="#059669" fontSize={9} />

                {/* Summit Pressure Marker */}
                <circle
                  cx={mapEglX(summitSt.xFrac)}
                  cy={mapEglY(summitSt.pipeElevM)}
                  r="4.5"
                  fill={res.summitRisk === 'safe' ? '#059669' : '#DC2626'}
                />
                {(() => {
                  const sx = mapEglX(summitSt.xFrac);
                  const sy = Math.min(212, Math.max(46, mapEglY(summitSt.pipeElevM) + 22));
                  return (
                    <g>
                      <rect
                        x={sx - 44}
                        y={sy - 11}
                        width={88}
                        height={16}
                        rx={4}
                        fill="#FFFFFF"
                        fillOpacity={0.92}
                        stroke={res.summitRisk === 'safe' ? '#A7F3D0' : '#FECACA'}
                        strokeWidth={1}
                      />
                      <SvgText
                        x={sx}
                        y={sy}
                        text={`p_sum = ${res.summitPressureKpa.toFixed(0)} kPa`}
                        fill={res.summitRisk === 'safe' ? '#047857' : '#DC2626'}
                        fontSize={9}
                      />
                    </g>
                  );
                })()}

                {/* Valve marker */}
                <polygon
                  points={`${mapEglX(0.73) - 6},${mapEglY(res.stations[4].pipeElevM) - 5} ${mapEglX(0.73) + 6},${mapEglY(res.stations[4].pipeElevM) + 5} ${mapEglX(0.73) + 6},${mapEglY(res.stations[4].pipeElevM) - 5} ${mapEglX(0.73) - 6},${mapEglY(res.stations[4].pipeElevM) + 5}`}
                  fill="#DC2626"
                />
                <SvgText x={mapEglX(0.73)} y={232} text={`Valve K=${valveK.toFixed(1)}`} fill="#64748B" fontSize={8.8} />
                <SvgText x={mapEglX(0.48)} y={232} text={`S_f = ${(res.hydraulicGradientSf * 1000).toFixed(1)} m/km`} fill="#0284C7" fontSize={9} />
              </svg>
            ) : (
              <svg viewBox="0 0 460 245" className="w-full h-auto select-none text-slate-700 dark:text-slate-200" role="img" aria-label={t('نمودار مودی تعاملی و نیمرخ سرعت لوله', 'Interactive Moody diagram and pipe velocity profile')}>
                {/* Moody Axes (Left 320px) */}
                <rect x="52" y="34" width="265" height="168" fill="none" stroke="currentColor" strokeOpacity="0.3" />
                {/* Transition band 2300..4000 */}
                <rect x={mapMoodyX(2300)} y="34" width={mapMoodyX(4000) - mapMoodyX(2300)} height="168" fill="#F59E0B" fillOpacity="0.14" />
                <SvgText x={(mapMoodyX(2300) + mapMoodyX(4000)) / 2} y={26} text="Trans." fill="#D97706" fontSize={8} />

                {/* Laminar line f = 64/Re */}
                <line x1={mapMoodyX(550)} y1={mapMoodyY(64 / 550)} x2={mapMoodyX(2300)} y2={mapMoodyY(64 / 2300)} stroke="#059669" strokeWidth="2.2" />
                <SvgText x={mapMoodyX(1000)} y={84} text="64/Re" fill="#059669" fontSize={8.5} />

                {/* Turbulent Colebrook Curves */}
                {moodyCurves.map((c) => (
                  <path key={c.ed} d={c.d} fill="none" stroke="#0284C7" strokeWidth="1.35" strokeOpacity="0.72" />
                ))}

                {/* Live Operating Point Crosshair */}
                <line x1="52" y1={opMy} x2={opMx} y2={opMy} stroke="#DC2626" strokeWidth="1" strokeDasharray="3 2" />
                <line x1={opMx} y1={opMy} x2={opMx} y2="202" stroke="#DC2626" strokeWidth="1" strokeDasharray="3 2" />
                <circle cx={opMx} cy={opMy} r="5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                <SvgText x={Math.min(285, Math.max(95, opMx))} y={Math.max(46, opMy - 10)} text={`f=${res.frictionFactorExact.toFixed(4)}`} fill="#DC2626" fontSize={9.2} fontWeight={700} />

                {/* Axis labels */}
                {[1e3, 1e4, 1e5, 1e6, 1e7].map((r) => (
                  <SvgText key={r} x={mapMoodyX(r)} y={216} text={`10^${Math.round(Math.log10(r))}`} fill="#64748B" fontSize={8.5} />
                ))}
                {[0.01, 0.02, 0.04, 0.08].map((fv) => (
                  <SvgText key={fv} x={46} y={mapMoodyY(fv) + 3} text={fv.toFixed(2)} fill="#64748B" fontSize={8.5} textAnchor="end" />
                ))}
                <SvgText x={184} y={234} text="Reynolds Number Re (log)" fill="#173B59" fontSize={9.2} />
                <SvgText x={16} y={120} text="f" fill="#173B59" fontSize={10} fontWeight={700} />

                {/* Side Velocity Profile Comparison (Right 115px) */}
                <rect x="338" y="48" width="108" height="140" rx="6" fill="none" stroke="currentColor" strokeOpacity="0.22" />
                <line x1="346" y1="68" x2="438" y2="68" stroke="currentColor" strokeWidth="2.2" />
                <line x1="346" y1="168" x2="438" y2="168" stroke="currentColor" strokeWidth="2.2" />
                <line x1="354" y1="68" x2="354" y2="168" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 2" />
                {/* Parabolic Laminar vs Flatter Turbulent Profile */}
                {res.reynoldsNumber < 2300 ? (
                  <path d="M 354 68 Q 456 118 354 168" fill="#059669" fillOpacity="0.22" stroke="#059669" strokeWidth="2.2" />
                ) : (
                  <path d="M 354 68 C 414 70, 422 96, 424 118 C 422 140, 414 166, 354 168" fill="#0284C7" fillOpacity="0.22" stroke="#0284C7" strokeWidth="2.2" />
                )}
                <SvgText x={392} y={40} text={res.reynoldsNumber < 2300 ? 'Laminar Profile' : 'Turbulent Profile'} fill="#173B59" fontSize={9} />
                <SvgText x={392} y={205} text={`u_max/V = ${res.umaxToVavg.toFixed(2)}`} fill="#0284C7" fontSize={9} />
                <SvgText x={392} y={220} text={`τ_w = ${res.wallShearPa.toFixed(1)} Pa`} fill="#DC2626" fontSize={9} />
              </svg>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <MetricBox
              label={t('عدد رینولدز و ناحیه', 'Re & Moody Zone')}
              value={res.reynoldsNumber >= 1e5 ? res.reynoldsNumber.toExponential(2) : res.reynoldsNumber.toFixed(0)}
              sub={zoneLabel(res.hydraulicZone)}
              tone={res.hydraulicZone === 'transition' ? 'warn' : 'ok'}
            />
            <MetricBox
              label={t('ضریب اصطکاک f (کولبروک)', 'Colebrook f')}
              value={res.frictionFactorExact.toFixed(4)}
              sub={`Haaland: ${res.frictionFactorHaaland.toFixed(4)} (${res.haalandErrorPct.toFixed(2)}%)`}
            />
            <MetricBox
              label={t('افت اصلی + موضعی', 'h_f + h_m')}
              value={`${res.totalHeadLossM.toFixed(2)} m`}
              sub={`h_f=${res.majorHeadLossM.toFixed(2)}, h_m=${res.minorHeadLossM.toFixed(2)}`}
            />
            <MetricBox
              label={t('قانون توان ۵ قطر (+20% D)', 'D⁻⁵ Law (+20% D)')}
              value={`-${res.hfReductionPlus20PctDiaPct.toFixed(1)}%`}
              sub={`h_f → ${res.hfIfDiameterPlus20PctM.toFixed(2)} m`}
              tone="ok"
            />
          </div>
        </div>

        {/* Control Deck */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-3">
          <div className="text-xs font-bold text-[#173B59] dark:text-white">
            {t('پارامترهای خط انتقال، پمپ و زبری (SI)', 'Pipeline, Pump & Roughness Controls (SI)')}
          </div>
          <ParamSlider id="p6-pipe-q" label={t('دبی عبوری (Q)', 'Discharge (Q)')} value={Qls} unit="L/s" min={0.5} max={250} step={0.5} decimals={1} onChange={setQls} />
          <ParamSlider id="p6-pipe-d" label={t('قطر داخلی لوله (D)', 'Pipe Diameter (D)')} value={Dmm} unit="mm" min={40} max={600} step={10} decimals={0} onChange={setDmm} />
          <ParamSlider id="p6-pipe-l" label={t('طول کل خط لوله (L)', 'Pipe Length (L)')} value={Lm} unit="m" min={100} max={2500} step={50} decimals={0} onChange={setLm} />
          <ParamSlider id="p6-pipe-eps" label={t('زبری مطلق دیواره (ε)', 'Roughness (ε)')} value={epsMm} unit="mm" min={0.0015} max={3.0} step={0.01} decimals={3} onChange={setEpsMm} />
          <ParamSlider id="p6-pipe-hp" label={t('هد پمپ (H_p)', 'Pump Head (H_p)')} value={HpM} unit="m" min={0} max={60} step={1} decimals={0} onChange={setHpM} />
          <ParamSlider id="p6-pipe-k" label={t('ضریب افت موضعی شیر (K_L)', 'Valve Loss (K_L)')} value={valveK} unit="-" min={0} max={18} step={0.5} decimals={1} onChange={setValveK} />
          <ParamSlider id="p6-pipe-z" label={t('تراز نقطه اوج خط لوله (z_sum)', 'Summit Elevation')} value={summitZ} unit="m" min={18} max={50} step={1} decimals={0} onChange={setSummitZ} />

          <div className="flex flex-wrap gap-1.5 pt-1">
            {[
              { label: 'PVC (0.0015)', val: 0.0015 },
              { label: t('فولاد (0.045)', 'Steel (0.045)'), val: 0.045 },
              { label: t('چدن (0.26)', 'Cast Iron (0.26)'), val: 0.26 },
              { label: t('بتن (1.5)', 'Concrete (1.5)'), val: 1.5 },
            ].map((mat) => (
              <button
                key={mat.val}
                type="button"
                onClick={() => setEpsMm(mat.val)}
                className="px-2 py-1 rounded-md border border-slate-300 dark:border-[#243B4E] text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-[#007AFF]"
              >
                {mat.label}
              </button>
            ))}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1 flex items-center justify-between">
            <span>{t('توان محوری پمپ (η=78%):', 'Pump Shaft Power (η=78%):')}</span>
            <span dir="ltr" className="font-mono tabular-nums font-semibold text-[#173B59] dark:text-white">
              {res.pumpShaftPowerKw.toFixed(1)} kW
            </span>
          </div>
        </div>
      </div>

      <PedagogyNotesBar
        isFa={isFa}
        assumptions={t('جریان پایا، تراکم‌ناپذیر، لوله پر و ضریب اصطکاک دقیق کولبروک–وایت (در Re < 2300 رابطه دقیق ۶۴/Re).', 'Steady incompressible full-pipe flow using exact Colebrook–White iteration (64/Re when laminar).')}
        limitations={t('ضربه قوچ گذرا و افت‌های زمان‌دار رسوب‌گذاری در این تحلیل پایا مدل نمی‌شوند؛ در ناحیه گذار ۲۳۰۰–۴۰۰۰ عدم‌قطعیت فیزیکی وجود دارد.', 'Transient water hammer and aging deposits are excluded; transition zone 2300–4000 is physically intermittent.')}
        prompt={t('تراز نقطه اوج را بالا ببرید تا خط HGL زیر محور لوله بیفتد؛ همچنین دبی را تا ۱ L/s کم کنید تا جهش به خط آرام ۶۴/Re و نیمرخ سهموی u_max = 2V را ببینید.', 'Raise summit elevation until HGL dips below the pipe, then drop Q to 1 L/s to watch the Moody point jump onto laminar 64/Re with parabolic u_max = 2V.')}
      />
    </div>
  );
};

// ============================================================================
// PANEL C: Open-Channel Specific Energy, Choking, Manning & Hydraulic Jump (SIM-09..12)
// ============================================================================
export const OpenChannelJumpPanel: React.FC<SimPanelProps> = ({ isFa }) => {
  const t = (fa: string, en: string) => (isFa ? fa : en);
  const [subMode, setSubMode] = useState<'energy_manning' | 'jump'>('energy_manning');

  const [Q, setQ] = useState(10.0);
  const [b, setB] = useState(3.0);
  const [zSide, setZSide] = useState(0);
  const [manningN, setManningN] = useState(0.015);
  const [S0, setS0] = useState(0.0018);
  const [y1, setY1] = useState(1.8);
  const [dz, setDz] = useState(0.2);
  const [jumpY1, setJumpY1] = useState(0.35);

  const res = useMemo(
    () =>
      solveOpenChannelAndJump({
        dischargeM3s: Q,
        bottomWidthM: b,
        sideSlopeZ: zSide,
        manningN,
        bedSlopeS0: S0,
        upstreamDepthM: y1,
        bedStepM: dz,
        jumpInflowDepthM: jumpY1,
      }),
    [Q, b, zSide, manningN, S0, y1, dz, jumpY1]
  );

  const handleReset = () => {
    setQ(10.0);
    setB(3.0);
    setZSide(0);
    setManningN(0.015);
    setS0(0.0018);
    setY1(1.8);
    setDz(0.2);
    setJumpY1(0.35);
  };

  const jumpClassLabel = (jc: HydraulicJumpClass) => {
    const map: Record<HydraulicJumpClass, [string, string]> = {
      no_jump: ['بدون پرش (Fr₁ ≤ 1)', 'No Jump (Fr₁ ≤ 1)'],
      undular: ['پرش موجی (1–1.7)', 'Undular (1–1.7)'],
      weak: ['پرش ضعیف (1.7–2.5)', 'Weak (1.7–2.5)'],
      oscillating: ['پرش نوسانی (2.5–4.5)', 'Oscillating (2.5–4.5)'],
      steady: ['پرش پایدار (مطلوب حوضچه)', 'Steady (Optimal Basin)'],
      strong: ['پرش قوی/خشن (>9)', 'Strong/Choppy (>9)'],
    };
    return t(map[jc][0], map[jc][1]);
  };

  // Specific Energy Curve SVG points
  const eMaxAxis = Math.max(res.e1M * 1.35, res.eMinM * 2.4, 3.2);
  const yMaxAxis = Math.max(y1 * 1.35, res.normalDepthM * 1.25, res.criticalDepthM * 2.4, 2.8);
  const mapEx = (eVal: number) => 52 + (Math.min(eMaxAxis, Math.max(0, eVal)) / eMaxAxis) * 370;
  const mapEy = (yVal: number) => 205 - (Math.min(yMaxAxis, Math.max(0, yVal)) / yMaxAxis) * 170;

  const energyCurvePath = useMemo(() => {
    const pts: string[] = [];
    const steps = 65;
    const yStart = Math.max(0.12 * res.criticalDepthM, 0.08);
    for (let i = 0; i <= steps; i++) {
      const y = yStart + (i / steps) * (yMaxAxis - yStart);
      const A = (b + zSide * y) * y;
      const V = Q / A;
      const E = y + (V * V) / (2 * 9.80665);
      if (E <= eMaxAxis * 1.02) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${mapEx(E).toFixed(1)} ${mapEy(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [Q, b, zSide, res.criticalDepthM, eMaxAxis, yMaxAxis]);

  // Hydraulic Jump Longitudinal SVG geometry
  const maxJumpY = Math.max(res.jumpSequentDepthM * 1.25, jumpY1 * 2.5, 2.0);
  const bedY = 205;
  const scaleJy = 140 / maxJumpY;
  const y1Px = Math.max(10, jumpY1 * scaleJy);
  const y2Px = Math.max(12, res.jumpSequentDepthM * scaleJy);
  const e1JumpPx = Math.min(168, (jumpY1 + (res.jumpV1Ms * res.jumpV1Ms) / (2 * 9.80665)) * scaleJy);
  const e2JumpPx = Math.max(y2Px + 3, e1JumpPx - res.jumpEnergyLossM * scaleJy);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex sm:inline-flex max-w-full overflow-x-auto no-scrollbar items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1722] border border-slate-200 dark:border-[#243B4E]">
          <button
            type="button"
            onClick={() => setSubMode('energy_manning')}
            aria-pressed={subMode === 'energy_manning'}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subMode === 'energy_manning'
                ? 'bg-white dark:bg-[#173046] text-[#173B59] dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t('SIM-09, 10 & 12: انرژی مخصوص E(y)، پله کف و مانینگ', 'SIM-09, 10 & 12: Specific Energy, Choking & Manning')}
          </button>
          <button
            type="button"
            onClick={() => setSubMode('jump')}
            aria-pressed={subMode === 'jump'}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subMode === 'jump'
                ? 'bg-white dark:bg-[#173046] text-[#173B59] dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t('SIM-11: پرش هیدرولیکی (بلانژه) و اتلاف انرژی', 'SIM-11: Belanger Hydraulic Jump & Energy Loss')}
          </button>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#243B4E] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#173046]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('بازنشانی مقادیر', 'Reset')}</span>
        </button>
      </div>

      {subMode === 'energy_manning' ? (
        <>
          {res.isChoked && (
            <div className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/35 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-red-800 dark:text-red-200">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                {t(
                  `انسداد جریان (Choking) رخ داد! ارتفاع پله Δz = ${dz.toFixed(2)} m از حد مجاز Δz_max = ${res.maxStepNoChokeM.toFixed(2)} m بیشتر است و عمق بالادست مجبور به بالا رفتن می‌شود.`,
                  `Flow Choked! Step Δz = ${dz.toFixed(2)} m exceeds Δz_max = ${res.maxStepNoChokeM.toFixed(2)} m; upstream depth y₁ must rise.`
                )}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0D1A26] p-3">
                <svg viewBox="0 0 460 245" className="w-full h-auto select-none text-slate-700 dark:text-slate-200" role="img" aria-label={t('منحنی انرژی مخصوص E(y) و عمق بحرانی', 'Specific energy curve E(y) and critical depth')}>
                  {/* Axes */}
                  <line x1="52" y1="35" x2="52" y2="205" stroke="currentColor" strokeOpacity="0.45" />
                  <line x1="52" y1="205" x2="425" y2="205" stroke="currentColor" strokeOpacity="0.45" />
                  {/* 45-deg asymptote E = y */}
                  <line
                    x1={mapEx(0)}
                    y1={mapEy(0)}
                    x2={mapEx(Math.min(eMaxAxis, yMaxAxis))}
                    y2={mapEy(Math.min(eMaxAxis, yMaxAxis))}
                    stroke="#94A3B8"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  {/* Horizontal critical line y_c */}
                  <line x1="52" y1={mapEy(res.criticalDepthM)} x2="420" y2={mapEy(res.criticalDepthM)} stroke="#D97706" strokeWidth="1.2" strokeDasharray="3 3" />
                  <SvgText x={418} y={mapEy(res.criticalDepthM) - 5} text={`y_c=${res.criticalDepthM.toFixed(2)}m`} fill="#D97706" fontSize={9} textAnchor="end" />

                  {/* E(y) Curve */}
                  <path d={energyCurvePath} fill="none" stroke="#0284C7" strokeWidth="2.5" />

                  {/* Critical point (E_min, y_c) */}
                  <circle cx={mapEx(res.eMinM)} cy={mapEy(res.criticalDepthM)} r="4.5" fill="#D97706" />

                  {/* Upstream state (E_1, y_1) & alternate depth */}
                  <line x1={mapEx(res.e1M)} y1={mapEy(y1)} x2={mapEx(res.e1M)} y2={mapEy(res.alternateDepthM)} stroke="#64748B" strokeWidth="1" strokeDasharray="2 2" />
                  <circle cx={mapEx(res.e1M)} cy={mapEy(y1)} r="5" fill="#173B59" stroke="#FFFFFF" strokeWidth="1.4" />
                  <SvgText x={mapEx(res.e1M) + 8} y={mapEy(y1) - 4} text={`1 (y_1=${y1.toFixed(2)})`} fill="#173B59" fontSize={9} textAnchor="start" />
                  <circle cx={mapEx(res.e1M)} cy={mapEy(res.alternateDepthM)} r="3.5" fill="#64748B" />

                  {/* Step point (E_1 - dz, y_step) */}
                  <circle
                    cx={mapEx(res.isChoked ? res.eMinM : res.e1M - dz)}
                    cy={mapEy(res.stepDepthM)}
                    r="5"
                    fill={res.isChoked ? '#DC2626' : '#059669'}
                    stroke="#FFFFFF"
                    strokeWidth="1.4"
                  />
                  <SvgText
                    x={mapEx(res.isChoked ? res.eMinM : res.e1M - dz) - 6}
                    y={mapEy(res.stepDepthM) + 14}
                    text={res.isChoked ? 'CHOKED' : `2 (y_2=${res.stepDepthM.toFixed(2)})`}
                    fill={res.isChoked ? '#DC2626' : '#059669'}
                    fontSize={9}
                    textAnchor="end"
                  />

                  {/* Axis Titles */}
                  <SvgText x={238} y={232} text="Specific Energy E = y + V²/(2g)  [m]" fill="#173B59" fontSize={9.5} />
                  <SvgText x={24} y={120} text="y [m]" fill="#173B59" fontSize={9.5} />
                </svg>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <MetricBox label={t('عمق بحرانی / E_min', 'Critical y_c / E_min')} value={`${res.criticalDepthM.toFixed(2)} m`} sub={`E_min = ${res.eMinM.toFixed(2)} m`} />
                <MetricBox
                  label={t('عمق نرمال مانینگ (y_n)', 'Manning y_n')}
                  value={`${res.normalDepthM.toFixed(2)} m`}
                  sub={
                    res.slopeType === 'mild'
                      ? t('شیب ملایم (M: y_n > y_c)', 'Mild Slope (M)')
                      : res.slopeType === 'steep'
                        ? t('شیب تند (S: y_n < y_c)', 'Steep Slope (S)')
                        : t('شیب بحرانی (C)', 'Critical Slope (C)')
                  }
                  tone={res.slopeType === 'steep' ? 'warn' : 'ok'}
                />
                <MetricBox label={t('عمق روی پله (y_2)', 'Depth on Step')} value={`${res.stepDepthM.toFixed(2)} m`} sub={`Δz_max = ${res.maxStepNoChokeM.toFixed(2)} m`} tone={res.isChoked ? 'danger' : 'ok'} />
                <MetricBox label={t('عمق متناوب و Fr₁', 'Alternate & Fr₁')} value={`${res.alternateDepthM.toFixed(2)} m`} sub={`Fr₁ = ${res.froude1.toFixed(2)}`} />
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-3">
              <div className="text-xs font-bold text-[#173B59] dark:text-white">
                {t('پارامترهای هندسه کانال، مانینگ SI و پله کف', 'Channel Geometry, SI Manning & Step Controls')}
              </div>
              <ParamSlider id="p6-oc-q" label={t('دبی کانال (Q)', 'Discharge (Q)')} value={Q} unit="m³/s" min={1} max={35} step={0.5} decimals={1} onChange={setQ} />
              <ParamSlider id="p6-oc-b" label={t('عرض کف کانال (b)', 'Bottom Width (b)')} value={b} unit="m" min={1} max={8} step={0.25} decimals={2} onChange={setB} />
              <ParamSlider id="p6-oc-z" label={t('شیب دیواره ذوزنقه‌ای (z)', 'Side Slope (z)')} value={zSide} unit="H:V" min={0} max={2.5} step={0.25} decimals={2} onChange={setZSide} />
              <ParamSlider id="p6-oc-n" label={t('ضریب زبری مانینگ (n)', 'Manning n')} value={manningN} unit="-" min={0.011} max={0.04} step={0.001} decimals={3} onChange={setManningN} />
              <ParamSlider id="p6-oc-s0" label={t('شیب طولی بستر (S₀)', 'Bed Slope (S₀)')} value={S0} unit="m/m" min={0.0004} max={0.025} step={0.0004} decimals={4} onChange={setS0} />
              <ParamSlider id="p6-oc-y1" label={t('عمق بالادست (y₁)', 'Upstream Depth (y₁)')} value={y1} unit="m" min={0.2} max={3.5} step={0.05} decimals={2} onChange={setY1} />
              <ParamSlider id="p6-oc-dz" label={t('ارتفاع پله کف (Δz)', 'Bed Step Height (Δz)')} value={dz} unit="m" min={0} max={1.0} step={0.02} decimals={2} onChange={setDz} />
            </div>
          </div>

          <PedagogyNotesBar
            isFa={isFa}
            assumptions={t('فشار هیدرواستاتیک، شیب بستر ملایم (cosθ ≈ 1)، ضریب مانینگ SI برابر ۱.۰ و گذار کوتاه بی‌افت روی پله.', 'Hydrostatic pressure, small bed slope, SI Manning factor 1.0, frictionless short bed transition.')}
            limitations={t('در صورت عبور Δz از Δz_max (انسداد)، جریان بالادست دیگر با y₁ ثابت باقی نمی‌ماند و پروفیل برگشت آب (M1) تشکیل می‌شود.', 'Once Δz > Δz_max (choking), upstream depth cannot stay at y₁ and a backwater profile forms.')}
            prompt={t('وقتی y₁ > y_c (زیربحرانی) است، با افزایش Δz عمق y₂ چه تغییری می‌کند؟ اکنون y₁ را کمتر از y_c قرار دهید و عکس‌العمل سطح آب را مقایسه کنید.', 'Observe y₂ drawdown when y₁ > y_c, then set y₁ < y_c (supercritical) and contrast how the free surface rises.')}
          />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0D1A26] p-3">
                <svg viewBox="0 0 460 245" className="w-full h-auto select-none text-slate-700 dark:text-slate-200" role="img" aria-label={t('شبیه‌ساز پرش هیدرولیکی و اتلاف انرژی', 'Hydraulic jump longitudinal schematic')}>
                  {/* Channel floor */}
                  <line x1="26" y1={bedY} x2="436" y2={bedY} stroke="currentColor" strokeWidth="3" />
                  {/* Upstream sluice gate */}
                  <rect x="64" y="34" width="10" height={bedY - y1Px - 34} fill="#334155" />
                  {/* Water profile through jump */}
                  <path
                    d={`M 26 ${bedY - Math.min(145, y2Px * 1.15)} L 64 ${bedY - Math.min(145, y2Px * 1.15)} L 64 ${bedY - y1Px} L 146 ${bedY - y1Px} C 176 ${bedY - y1Px}, 205 ${bedY - y2Px - 10}, 268 ${bedY - y2Px} L 434 ${bedY - y2Px} L 434 ${bedY} L 26 ${bedY} Z`}
                    fill="#38BDF8"
                    fillOpacity="0.28"
                  />
                  {/* Free surface stroke */}
                  <path
                    d={`M 74 ${bedY - y1Px} L 146 ${bedY - y1Px} C 176 ${bedY - y1Px}, 205 ${bedY - y2Px - 10}, 268 ${bedY - y2Px} L 434 ${bedY - y2Px}`}
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="2.4"
                  />
                  {/* Roller turbulence arcs when jumping */}
                  {res.canJump && (
                    <g stroke="#0369A1" strokeWidth="1.4" fill="none" strokeDasharray="3 2">
                      <path d={`M 164 ${bedY - y1Px - 4} Q 192 ${bedY - y2Px + 4} 224 ${bedY - y2Px + 12}`} />
                      <path d={`M 186 ${bedY - y1Px - 12} Q 214 ${bedY - y2Px + 10} 248 ${bedY - y2Px + 16}`} />
                    </g>
                  )}

                  {/* Energy lines E1 and E2 & Head loss ΔE */}
                  <line x1="74" y1={bedY - e1JumpPx} x2="210" y2={bedY - e1JumpPx} stroke="#D97706" strokeWidth="1.8" strokeDasharray="5 3" />
                  <line x1="210" y1={bedY - e2JumpPx} x2="430" y2={bedY - e2JumpPx} stroke="#D97706" strokeWidth="1.8" strokeDasharray="5 3" />
                  {res.canJump && (
                    <>
                      <line x1="210" y1={bedY - e1JumpPx} x2="210" y2={bedY - e2JumpPx} stroke="#DC2626" strokeWidth="2.2" />
                      <SvgText x={222} y={(bedY - e1JumpPx + bedY - e2JumpPx) / 2 + 3} text={`ΔE=${res.jumpEnergyLossM.toFixed(2)}m`} fill="#DC2626" fontSize={9.5} textAnchor="start" />
                    </>
                  )}

                  <SvgText x={112} y={bedY - y1Px - 8} text={`y_1=${jumpY1.toFixed(2)}m`} fill="#173B59" fontSize={9.5} />
                  <SvgText x={360} y={bedY - y2Px - 8} text={`y_2=${res.jumpSequentDepthM.toFixed(2)}m`} fill="#0284C7" fontSize={9.5} />
                  <SvgText x={230} y={230} text={`Fr_1 = ${res.jumpFr1.toFixed(2)}  |  y_2/y_1 = ${res.jumpDepthRatio.toFixed(2)}  |  L_j ≈ ${res.jumpApproxLengthM.toFixed(1)} m`} fill="#173B59" fontSize={9.5} />
                </svg>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <MetricBox label={t('عدد فرود بالادست (Fr₁)', 'Inflow Fr₁')} value={res.jumpFr1.toFixed(2)} sub={`V₁ = ${res.jumpV1Ms.toFixed(2)} m/s`} tone={res.canJump ? 'ok' : 'warn'} />
                <MetricBox label={t('عمق مزدوج (y₂)', 'Sequent y₂')} value={`${res.jumpSequentDepthM.toFixed(2)} m`} sub={`y₂/y₁ = ${res.jumpDepthRatio.toFixed(2)}`} />
                <MetricBox label={t('اتلاف انرژی (ΔE)', 'Energy Loss ΔE')} value={`${res.jumpEnergyLossM.toFixed(2)} m`} sub={`${res.jumpDissipationPct.toFixed(1)}% of E₁`} tone="ok" />
                <MetricBox label={t('رده پرش هیدرولیکی', 'Jump Class')} value={res.canJump ? `L_j≈${res.jumpApproxLengthM.toFixed(1)}m` : '—'} sub={jumpClassLabel(res.jumpClass)} tone={res.jumpClass === 'steady' ? 'ok' : res.jumpClass === 'oscillating' || res.jumpClass === 'strong' ? 'warn' : 'default'} />
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-3.5">
              <div className="text-xs font-bold text-[#173B59] dark:text-white">
                {t('تنظیم شرایط ورودی پرش هیدرولیکی (مقطع مستطیلی)', 'Hydraulic Jump Inflow Controls (Rectangular)')}
              </div>
              <ParamSlider id="p6-jmp-q" label={t('دبی کل کانال (Q)', 'Total Discharge (Q)')} value={Q} unit="m³/s" min={1} max={35} step={0.5} decimals={1} onChange={setQ} />
              <ParamSlider id="p6-jmp-b" label={t('عرض کانال مستطیلی (b)', 'Channel Width (b)')} value={b} unit="m" min={1} max={8} step={0.25} decimals={2} onChange={setB} />
              <ParamSlider id="p6-jmp-y1" label={t('عمق فوق‌بحرانی اولیه (y₁)', 'Supercritical Inflow y₁')} value={jumpY1} unit="m" min={0.12} max={1.2} step={0.02} decimals={2} onChange={setJumpY1} />

              <div className="rounded-lg border border-slate-200 dark:border-[#243B4E] bg-slate-50 dark:bg-[#0D1A26] p-3 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-[#173B59] dark:text-white">
                  {res.jumpClass === 'steady' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Info className="w-4 h-4 text-[#0284C7] shrink-0" />
                  )}
                  <span>{jumpClassLabel(res.jumpClass)}</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {res.canJump
                    ? t(
                        'بازه ۴.۵ تا ۹ (پرش پایدار) بهترین تعادل بین استهلاک انرژی بالا (۴۵ تا ۷۰٪) و کمترین موج مخرب پایین‌دست در حوضچه‌های آرامش است.',
                        'The 4.5–9.0 Steady Jump range yields optimal energy dissipation (45–70%) with minimal destructive downstream waves.'
                      )
                    : t(
                        'برای تشکیل پرش هیدرولیکی، جریان بالادست باید فوق‌بحرانی (Fr₁ > 1) باشد؛ عمق y₁ را کاهش یا دبی Q را افزایش دهید.',
                        'Inflow must be supercritical (Fr₁ > 1) for a hydraulic jump to form; decrease y₁ or raise Q.'
                      )}
                </p>
              </div>
            </div>
          </div>

          <PedagogyNotesBar
            isFa={isFa}
            assumptions={t('کانال مستطیلی، بستر افقی، بدون اصطکاک قابل توجه در طول کوتاه پرش و بقای مومنتوم ویژه (معادله بلانژه).', 'Horizontal frictionless rectangular channel governed by specific-momentum conservation (Belanger equation).')}
            limitations={t('طول پرش L_j ≈ 6.1·y₂ تقریب تجربی USBR برای پرش‌های پایدار است و طراحی تفصیلی حوضچه آرامش در درس سازه‌های هیدرولیکی (CE-805) انجام می‌شود.', 'Jump length L_j ≈ 6.1·y₂ is an empirical USBR estimate; full stilling basin design belongs to Hydraulic Structures (CE-805).')}
            prompt={t('عمق y₁ را طوری تنظیم کنید که Fr₁ در بازه ۴.۵ تا ۹ قرار گیرد و درصد اتلاف انرژی (ΔE/E₁) را با پرش ضعیف (Fr₁ ≈ 2) مقایسه کنید.', 'Tune y₁ so Fr₁ sits in 4.5–9.0 and compare energy dissipation % against a weak jump (Fr₁ ≈ 2).')}
          />
        </>
      )}
    </div>
  );
};
