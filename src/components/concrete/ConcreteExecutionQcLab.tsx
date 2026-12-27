import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Info,
  RotateCcw,
  ShieldAlert,
  Thermometer,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  analyzeConcreteQcAci214Lab10,
  analyzeCuringAndMaturityLab7,
  analyzeHotColdWeatherPlacement,
  type CuringRegimeId,
  type MaturityCementType,
} from '../../lib/concrete/concrete_tech_labs';

export type ConcreteExecutionQcTab = 'weather_evap' | 'curing_maturity' | 'qc_aci214';

interface ConcreteExecutionQcLabProps {
  langMode: LangMode;
  defaultTab?: ConcreteExecutionQcTab;
}

const QC_PRESETS: Record<
  'excellent' | 'borderline' | 'failing',
  { fc: number; series: string; labelFa: string; labelEn: string }
> = {
  excellent: {
    fc: 30,
    series: '34.2, 35.8, 33.6, 36.1, 34.9, 35.4, 33.8, 36.5, 34.7, 35.1, 33.9, 36.0',
    labelFa: 'بچینگ عالی (قبول)',
    labelEn: 'Excellent Plant (Pass)',
  },
  borderline: {
    fc: 30,
    series: '31.8, 29.4, 32.5, 28.2, 31.0, 33.1, 29.8, 30.6, 28.9, 32.2, 31.4, 30.1',
    labelFa: 'پراکندگی مرزی',
    labelEn: 'Borderline Scatter',
  },
  failing: {
    fc: 35,
    series: '36.2, 33.4, 31.0, 30.2, 34.8, 37.5, 29.5, 33.1, 34.0, 36.4',
    labelFa: 'عدم انطباق (رد)',
    labelEn: 'Non-Conforming (Fail)',
  },
};

function parseStrengthSeries(raw: string): number[] {
  const normalized = raw
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[،؛\n\t]+/g, ',');
  return normalized
    .split(/[\s,]+/)
    .map((tok) => Number(tok.trim()))
    .filter((v) => Number.isFinite(v) && v > 2 && v < 150);
}

export const ConcreteExecutionQcLab: React.FC<ConcreteExecutionQcLabProps> = ({
  langMode,
  defaultTab = 'curing_maturity',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<ConcreteExecutionQcTab>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Tab 1: Hot & Cold Weather Placement (CT-12)
  const [concreteTemp, setConcreteTemp] = useState<number>(31);
  const [airTemp, setAirTemp] = useState<number>(36);
  const [rhPct, setRhPct] = useState<number>(25);
  const [windKmh, setWindKmh] = useState<number>(22);
  const [transitMin, setTransitMin] = useState<number>(75);
  const [memberDimMm, setMemberDimMm] = useState<number>(350);

  // Tab 2: Lab 7 — Curing Regimes & Nurse-Saul Maturity (CT-13)
  const [fc28Ref, setFc28Ref] = useState<number>(32);
  const [curingTemp, setCuringTemp] = useState<number>(20);
  const [curingRegime, setCuringRegime] = useState<CuringRegimeId>('continuous_moist');
  const [ageDays, setAgeDays] = useState<number>(7);
  const [cementType, setCementType] = useState<MaturityCementType>('type_I');

  // Tab 3: Lab 10 — ACI 214R / ACI 318 Statistical QC (CT-14)
  const [fcSpec, setFcSpec] = useState<number>(30);
  const [qcSeriesText, setQcSeriesText] = useState<string>(QC_PRESETS.excellent.series);

  const weatherRes = useMemo(
    () =>
      analyzeHotColdWeatherPlacement({
        concreteTemp_C: concreteTemp,
        airTemp_C: airTemp,
        relativeHumidity_pct: rhPct,
        windSpeed_kmh: windKmh,
        transitTime_min: transitMin,
        memberMinDim_mm: memberDimMm,
      }),
    [concreteTemp, airTemp, rhPct, windKmh, transitMin, memberDimMm]
  );

  const maturityRes = useMemo(
    () =>
      analyzeCuringAndMaturityLab7({
        fc28Ref_MPa: fc28Ref,
        curingTemp_C: curingTemp,
        curingRegime,
        ageDays,
        cementType,
      }),
    [fc28Ref, curingTemp, curingRegime, ageDays, cementType]
  );

  const parsedSeries = useMemo(() => parseStrengthSeries(qcSeriesText), [qcSeriesText]);
  const qcRes = useMemo(
    () =>
      analyzeConcreteQcAci214Lab10({
        fcSpecified_MPa: fcSpec,
        testResults_MPa: parsedSeries,
      }),
    [fcSpec, parsedSeries]
  );

  const t = (fa: string, en: string) =>
    langMode === 'fa' ? fa : langMode === 'en' ? en : `${fa} · ${en}`;

  // Tab 2 SVG coordinates (log-spaced age axis 1..90d)
  const ageToX = (d: number) => 46 + (Math.log10(Math.max(0.5, d) / 0.5) / Math.log10(90 / 0.5)) * 340;
  const pctToY = (pct: number) => 176 - (Math.min(125, Math.max(0, pct)) / 125) * 144;
  const makeCurvePoints = (key: 'continuousMoistPct' | 'moist7dPct' | 'moist3dPct' | 'airDryPct' | 'activeRegimePct') =>
    maturityRes.comparisonCurves
      .map((pt) => `${ageToX(pt.ageDays).toFixed(1)},${pctToY(pt[key]).toFixed(1)}`)
      .join(' ');

  // Tab 3 SVG coordinates (ACI 214/318 control chart)
  const qcAllVals = [
    ...qcRes.series.map((s) => s.value_MPa),
    qcRes.fcSpecified_MPa,
    qcRes.requiredFcr_MPa,
    qcRes.lowIndividualThreshold_MPa,
  ];
  const qcMinY = Math.floor(Math.min(...qcAllVals) - 3);
  const qcMaxY = Math.ceil(Math.max(...qcAllVals) + 3);
  const qcSpanY = Math.max(8, qcMaxY - qcMinY);
  const qcX = (idx0: number) =>
    qcRes.series.length <= 1
      ? 216
      : 48 + (idx0 / (qcRes.series.length - 1)) * 336;
  const qcY = (val: number) => 176 - ((val - qcMinY) / qcSpanY) * 142;

  const avg3Points = qcRes.series
    .filter((s) => s.avg3_MPa !== null)
    .map((s) => `${qcX(s.testIndex - 1).toFixed(1)},${qcY(s.avg3_MPa as number).toFixed(1)}`)
    .join(' ');

  return (
    <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
      {/* Header & Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
              CE-500 · Track A · Phase 6 (Labs #7 & #10)
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t(
                'هوای گرم و سرد (ACI 305/306)، عمل‌آوری و بلوغ بتن (ASTM C1074) و کنترل کیفیت آماری (ACI 214/318)',
                'Hot/Cold Weather (ACI 305/306), Curing Maturity (ASTM C1074) & Statistical QC (ACI 214/318)'
              )}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {t(
              'آزمایشگاه مجازی اجرا، عمل‌آوری، بلوغ و کنترل کیفیت آماری بتن',
              'Concrete Execution, Curing Maturity & Statistical QC Virtual Lab'
            )}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1722] rounded-xl border border-slate-200 dark:border-slate-800">
          {(
            [
              {
                id: 'weather_evap',
                fa: 'بتن‌ریزی گرم و سرد (ACI 305/306)',
                en: 'Hot/Cold Weather (ACI 305/306)',
              },
              {
                id: 'curing_maturity',
                fa: 'آزمایشگاه ۷ · عمل‌آوری و بلوغ بتن',
                en: 'Lab #7 · Curing & Maturity',
              },
              {
                id: 'qc_aci214',
                fa: 'آزمایشگاه ۱۰ · کنترل کیفیت ACI 214/318',
                en: 'Lab #10 · ACI 214/318 QC',
              },
            ] as const
          ).map((tab) => (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
 activeTab === tab.id
 ? 'bg-white dark:bg-[#122333] text-slate-900 dark:text-white shadow-xs'
 : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
              {isFa ? tab.fa : tab.en}
            </button>
          ))}
        </div>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: Hot & Cold Weather Concreting & Evaporation (CT-12)          */}
      {/* =================================================================== */}
      {activeTab === 'weather_evap' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-600" />
                <span>{t('شرایط اقلیمی و تحویل بتن تازه', 'Ambient Weather & Delivery Inputs')}</span>
              </span>
              <button
 type="button"
 onClick={() => {
 setConcreteTemp(31);
 setAirTemp(36);
 setRhPct(25);
 setWindKmh(22);
 setTransitMin(75);
 setMemberDimMm(350);
 }}
 className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
 >
                <RotateCcw className="w-3 h-3" />
                <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
 type="button"
 onClick={() => {
 setConcreteTemp(34);
 setAirTemp(41);
 setRhPct(18);
 setWindKmh(26);
 setTransitMin(95);
 }}
 className="px-2.5 py-1 rounded-md text-[11px] font-semibold border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200 cursor-pointer"
 >
                {isFa ? 'تابستان خشک و بادخیز' : 'Hot Arid Windy'}
              </button>
              <button
 type="button"
 onClick={() => {
 setConcreteTemp(9);
 setAirTemp(-3);
 setRhPct(60);
 setWindKmh(15);
 setTransitMin(55);
 setMemberDimMm(250);
 }}
 className="px-2.5 py-1 rounded-md text-[11px] font-semibold border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 text-sky-800 dark:text-sky-200 cursor-pointer"
 >
                {isFa ? 'زمستان سرد (-۳°C)' : 'Winter Frost (-3°C)'}
              </button>
              <button
 type="button"
 onClick={() => {
 setConcreteTemp(22);
 setAirTemp(24);
 setRhPct(55);
 setWindKmh(8);
 setTransitMin(45);
 }}
 className="px-2.5 py-1 rounded-md text-[11px] font-semibold border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200 cursor-pointer"
 >
                {isFa ? 'شرایط معتدل بهینه' : 'Mild Optimal'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>{isFa ? 'دمای بتن تازه T_c' : 'Concrete T_c'}</span>
                  <span dir="ltr" className="font-mono-tabular text-amber-700 dark:text-amber-400">{concreteTemp} °C</span>
                </span>
                <input type="range" min={4} max={42} step={1} value={concreteTemp} onChange={(e) => setConcreteTemp(Number(e.target.value))} className="w-full accent-amber-600" />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>{isFa ? 'دمای هوا T_a' : 'Air Temp T_a'}</span>
                  <span dir="ltr" className="font-mono-tabular text-sky-700 dark:text-sky-400">{airTemp} °C</span>
                </span>
                <input type="range" min={-12} max={48} step={1} value={airTemp} onChange={(e) => setAirTemp(Number(e.target.value))} className="w-full accent-sky-600" />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>{isFa ? 'رطوبت نسبی RH' : 'Rel. Humidity'}</span>
                  <span dir="ltr" className="font-mono-tabular text-emerald-700 dark:text-emerald-400">{rhPct}%</span>
                </span>
                <input type="range" min={10} max={95} step={5} value={rhPct} onChange={(e) => setRhPct(Number(e.target.value))} className="w-full accent-emerald-600" />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>{isFa ? 'سرعت باد V' : 'Wind Speed V'}</span>
                  <span dir="ltr" className="font-mono-tabular text-slate-800 dark:text-slate-200">{windKmh} km/h</span>
                </span>
                <input type="range" min={0} max={50} step={2} value={windKmh} onChange={(e) => setWindKmh(Number(e.target.value))} className="w-full accent-slate-600" />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>{isFa ? 'زمان حمل (ASTM C94)' : 'Transit Time'}</span>
                  <span dir="ltr" className="font-mono-tabular text-rose-700 dark:text-rose-400">{transitMin} min</span>
                </span>
                <input type="range" min={15} max={150} step={5} value={transitMin} onChange={(e) => setTransitMin(Number(e.target.value))} className="w-full accent-rose-600" />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>{isFa ? 'حداقل بُعد عضو' : 'Min Member Dim'}</span>
                  <span dir="ltr" className="font-mono-tabular">{memberDimMm} mm</span>
                </span>
                <input type="range" min={150} max={1800} step={50} value={memberDimMm} onChange={(e) => setMemberDimMm(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {/* Key Outputs Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500">{isFa ? 'نرخ تبخیر سطحی E' : 'Evaporation Rate E'}</div>
                <div dir="ltr" className={`text-base font-mono-tabular font-bold mt-0.5 ${
                  weatherRes.evaporationRisk === 'high_plastic_shrinkage'
                    ? 'text-rose-700 dark:text-rose-400'
                    : weatherRes.evaporationRisk === 'caution'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                }`}>
                  {weatherRes.evaporationRate_kg_m2_h.toFixed(2)} kg/m²/h
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500">{isFa ? 'حداقل دمای سرد ACI 306' : 'ACI 306 Min T_c'}</div>
                <div dir="ltr" className="text-base font-mono-tabular font-bold text-sky-700 dark:text-sky-400 mt-0.5">
                  ≥ {weatherRes.aci306MinConcreteTemp_C} °C
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500">{isFa ? 'یخ برای ۵°C خنک‌سازی' : 'Ice for −5°C Drop'}</div>
                <div dir="ltr" className="text-base font-mono-tabular font-bold text-teal-700 dark:text-teal-400 mt-0.5">
                  {weatherRes.iceMassFor5CDrop_kg_m3.toFixed(1)} kg/m³
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500">{isFa ? 'کنترل زمان ASTM C94' : 'ASTM C94 Transit'}</div>
                <div className={`text-sm font-bold mt-1 ${weatherRes.exceedsTransit90Min ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  {weatherRes.exceedsTransit90Min
                    ? isFa ? 'تخطی (>۹۰ دقیقه)' : 'Exceeded (>90m)'
                    : isFa ? 'مجاز (≤۹۰ دقیقه)' : 'Within 90 min'}
                </div>
              </div>
            </div>

            {/* Live Evaporation Gauge SVG */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#0B1722] p-3">
              <div className="flex items-center justify-between text-[11px] mb-2">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {isFa ? 'شاخص زنده نرخ تبخیر ACI 305R (مدل Uno 1998)' : 'Live ACI 305R Evaporation Gauge (Uno 1998 Model)'}
                </span>
                <span className="font-mono-tabular text-slate-500">
                  {isFa ? 'مرز بحرانی ترک پلاستیک: 1.00 kg/m²/h' : 'Plastic Crack Threshold: 1.00 kg/m²/h'}
                </span>
              </div>
              <svg viewBox="0 0 420 74" className="w-full h-auto rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                <rect x="20" y="22" width="120" height="18" rx="4" fill="#d1fae5" stroke="#059669" />
                <rect x="140" y="22" width="120" height="18" fill="#F2F8FF" stroke="#007AFF" />
                <rect x="260" y="22" width="140" height="18" rx="4" fill="#fee2e2" stroke="#dc2626" />
                <text x="80" y="34" textAnchor="middle" fill="#065f46" fontSize="8" fontWeight="700">0–0.50 Low</text>
                <text x="200" y="34" textAnchor="middle" fill="#0066D6" fontSize="8" fontWeight="700">0.50–1.00 Caution</text>
                <text x="330" y="34" textAnchor="middle" fill="#991b1b" fontSize="8" fontWeight="700">≥ 1.00 High Risk</text>
                {/* Marker */}
                {(() => {
                  const mx = 20 + (Math.min(1.6, weatherRes.evaporationRate_kg_m2_h) / 1.6) * 380;
                  return (
                    <g>
                      <line x1={mx} y1="12" x2={mx} y2="52" stroke="#0f172a" strokeWidth="2.4" />
                      <circle cx={mx} cy="12" r="4" fill="#0f766e" />
                      <text x={Math.min(370, Math.max(52, mx))} y="65" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f766e" fontFamily="monospace">
                        E = {weatherRes.evaporationRate_kg_m2_h.toFixed(2)} kg/m²/h
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>

            {/* Warnings & Recommendations */}
            <div className="space-y-2 text-xs">
              {(isFa ? weatherRes.warningsFa : weatherRes.warningsEn).map((w, i) => (
                <div key={i} className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{w}</span>
                </div>
              ))}
              {(isFa ? weatherRes.recommendationsFa : weatherRes.recommendationsEn).map((r, i) => (
                <div key={i} className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/20 px-3 py-2 text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{r}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: Lab 7 — Curing Regimes & Nurse-Saul Maturity (ASTM C1074)    */}
      {/* =================================================================== */}
      {activeTab === 'curing_maturity' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-emerald-600" />
                <span>{t('آزمایشگاه ۷ · تنظیمات عمل‌آوری و بلوغ', 'Lab #7 · Curing & Maturity Controls')}</span>
              </span>
              <button
 type="button"
 onClick={() => {
 setFc28Ref(32);
 setCuringTemp(20);
 setCuringRegime('continuous_moist');
 setAgeDays(7);
 setCementType('type_I');
 }}
 className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
 >
                <RotateCcw className="w-3 h-3" />
                <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{isFa ? 'رژیم عمل‌آوری' : 'Curing Regime'}</span>
                <select
                  value={curingRegime}
                  onChange={(e) => setCuringRegime(e.target.value as CuringRegimeId)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                >
                  <option value="continuous_moist">{isFa ? 'مرطوب مداوم (حوضچه/آبپاشی)' : 'Continuous Moist'}</option>
                  <option value="moist_7d">{isFa ? '۷ روز مرطوب سپس هوا' : '7-Day Moist then Air'}</option>
                  <option value="moist_3d">{isFa ? '۳ روز مرطوب سپس هوا' : '3-Day Moist then Air'}</option>
                  <option value="air_dry">{isFa ? 'بدون عمل‌آوری (هوای خشک)' : 'Uncured Air-Dry'}</option>
                  <option value="steam_precast">{isFa ? 'عمل‌آوری بخار پیش‌ساخته' : 'Steam Curing (Precast)'}</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{isFa ? 'تیپ سیمان' : 'Cement Type'}</span>
                <select
                  value={cementType}
                  onChange={(e) => setCementType(e.target.value as MaturityCementType)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                >
                  <option value="type_I">{isFa ? 'تیپ ۱ معمولی (OPC)' : 'Type I (OPC)'}</option>
                  <option value="type_III">{isFa ? 'تیپ ۳ زودگیر' : 'Type III (High Early)'}</option>
                  <option value="scm_pozzolan">{isFa ? 'آمیخته پوزولانی / سرباره' : 'SCM / Pozzolanic'}</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>{isFa ? 'مقاومت مرجع ۲۸روزه' : '28d Ref f\'c'}</span>
                  <span dir="ltr" className="font-mono-tabular font-bold">{fc28Ref} MPa</span>
                </span>
                <input type="range" min={20} max={70} step={2} value={fc28Ref} onChange={(e) => setFc28Ref(Number(e.target.value))} className="w-full accent-emerald-600" />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>{isFa ? 'دمای عمل‌آوری T' : 'Curing Temp T'}</span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400">{curingTemp} °C</span>
                </span>
                <input type="range" min={-2} max={80} step={1} value={curingTemp} onChange={(e) => setCuringTemp(Number(e.target.value))} className="w-full accent-amber-600" />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                  <span>{isFa ? 'سن بتن (روز)' : 'Concrete Age (days)'}</span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">{ageDays} d</span>
                </span>
                <input type="range" min={1} max={90} step={1} value={ageDays} onChange={(e) => setAgeDays(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-500">{isFa ? 'شاخص بلوغ Nurse–Saul' : 'Nurse–Saul Maturity M'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                  {Math.round(maturityRes.maturityIndex_C_hr).toLocaleString()} °C·hr
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-500">{isFa ? 'سن معادل در ۲۰°C' : 'Equiv. Age @ 20°C'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">
                  {maturityRes.equivalentAge20C_days.toFixed(1)} d
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-500">{isFa ? 'مقاومت برآوردی فعلی' : 'Est. Strength'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                  {maturityRes.estimatedStrength_MPa.toFixed(1)} MPa ({maturityRes.strengthPctOf28d.toFixed(0)}%)
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-500">{isFa ? 'کفایت ۷۰٪ بازکردن قالب' : '70% Stripping Check'}</div>
                <div className={`font-bold ${maturityRes.soffitStripping70PctReady ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                  {maturityRes.soffitStripping70PctReady
                    ? isFa ? 'رسیده (≥۷۰٪)' : 'Reached (≥70%)'
                    : isFa ? 'هنوز نرسیده' : 'Not Yet (<70%)'}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#0B1722] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-2">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {isFa ? 'مقایسه منحنی رشد مقاومت بر حسب سن (محور لگاریتمی ۱ تا ۹۰ روز)' : 'Age-Strength Development Across Curing Regimes (Log Age 1–90 d)'}
                </span>
                <span className="font-mono-tabular text-emerald-700 dark:text-emerald-400">
                  T₀ = {maturityRes.datumTemp_C}°C
                </span>
              </div>
              <svg viewBox="0 0 410 202" className="w-full h-auto rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                <line x1="46" y1="176" x2="392" y2="176" stroke="#64748b" strokeWidth="1.3" />
                <line x1="46" y1="24" x2="46" y2="176" stroke="#64748b" strokeWidth="1.3" />
                {/* 100% reference line */}
                <line x1="46" y1={pctToY(100)} x2="392" y2={pctToY(100)} stroke="#cbd5e1" strokeWidth="1.1" strokeDasharray="3 3" />
                <text x="6" y={pctToY(100) + 3} fontSize="8" fill="#475569" fontFamily="monospace">100%</text>
                {/* 70% stripping line */}
                <line x1="46" y1={pctToY(70)} x2="392" y2={pctToY(70)} stroke="#007AFF" strokeWidth="1" strokeDasharray="3 3" />
                <text x="6" y={pctToY(70) + 3} fontSize="8" fill="#0066D6" fontFamily="monospace">70%</text>

                <polyline fill="none" stroke="#10b981" strokeWidth="1.6" strokeDasharray="4 2" points={makeCurvePoints('continuousMoistPct')} />
                <polyline fill="none" stroke="#0284c7" strokeWidth="1.4" points={makeCurvePoints('moist7dPct')} />
                <polyline fill="none" stroke="#007AFF" strokeWidth="1.4" points={makeCurvePoints('moist3dPct')} />
                <polyline fill="none" stroke="#ef4444" strokeWidth="1.4" strokeDasharray="3 2" points={makeCurvePoints('airDryPct')} />
                <polyline fill="none" stroke="#0f766e" strokeWidth="2.8" points={makeCurvePoints('activeRegimePct')} />

                <circle cx={ageToX(ageDays)} cy={pctToY(maturityRes.strengthPctOf28d)} r="4.8" fill="#0f766e" stroke="#fff" strokeWidth="1.6" />

                {[1, 3, 7, 28, 90].map((d) => (
                  <text key={d} x={ageToX(d)} y="191" textAnchor="middle" fontSize="8" fill="#475569" fontFamily="monospace">
                    {d}d
                  </text>
                ))}
                <text x="56" y="16" fontSize="8" fontWeight="700" fill="#0f766e">
                  — Active ({maturityRes.strengthPctOf28d.toFixed(0)}%)  |  -- Moist 20°C  |  -- Air-Dry
                </text>
              </svg>
            </div>

            <div className="space-y-2 text-xs">
              {(isFa ? maturityRes.warningsFa : maturityRes.warningsEn).map((w, i) => (
                <div key={i} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] px-3 py-2 text-slate-700 dark:text-slate-300 flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-teal-600" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: Lab 10 — Statistical QC (ACI 214R / ACI 318)                 */}
      {/* =================================================================== */}
      {activeTab === 'qc_aci214' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                <span>{t('آزمایشگاه ۱۰ · داده‌های ۲۸روزه کارگاه', 'Lab #10 · 28-Day Test Series')}</span>
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['excellent', 'borderline', 'failing'] as const).map((key) => (
                <button
 key={key}
 type="button"
 onClick={() => {
 setFcSpec(QC_PRESETS[key].fc);
 setQcSeriesText(QC_PRESETS[key].series);
 }}
 className="px-2.5 py-1 rounded-md text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 hover:border-emerald-500 cursor-pointer"
 >
                  {isFa ? QC_PRESETS[key].labelFa : QC_PRESETS[key].labelEn}
                </button>
              ))}
            </div>

            <label className="block space-y-1 text-xs">
              <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                <span>{isFa ? 'مقاومت مشخصه طرح f\'c (MPa)' : 'Specified f\'c (MPa)'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{fcSpec} MPa</span>
              </span>
              <input type="range" min={20} max={60} step={5} value={fcSpec} onChange={(e) => setFcSpec(Number(e.target.value))} className="w-full accent-sky-600" />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {isFa
                  ? 'مجموعه نتایج مقاومت ۲۸روزه (MPa، با ویرگول جدا کنید):'
                  : 'Consecutive 28-day test results (MPa, comma-separated):'}
              </span>
              <textarea
                rows={3}
                dir="ltr"
                value={qcSeriesText}
                onChange={(e) => setQcSeriesText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-2 text-xs font-mono-tabular text-slate-900 dark:text-white"
              />
            </label>

            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2">
                <div className="text-[10px] text-slate-500">{isFa ? 'میانگین کل x̄' : 'Sample Mean x̄'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                  {qcRes.mean_MPa.toFixed(2)} MPa (n={qcRes.count})
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2">
                <div className="text-[10px] text-slate-500">{isFa ? 'انحراف معیار s و V' : 'Std Dev s & CoV'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                  {qcRes.stdDev_MPa.toFixed(2)} MPa ({qcRes.cov_pct.toFixed(1)}%)
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2">
                <div className="text-[10px] text-slate-500">{isFa ? 'مقاومت هدف f\'cr' : 'Required f\'cr'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                  {qcRes.requiredFcr_MPa.toFixed(1)} MPa
                </div>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2">
                <div className="text-[10px] text-slate-500">{isFa ? 'رده کنترل ACI 214' : 'ACI 214 Rating'}</div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {isFa ? qcRes.aci214RatingFa : qcRes.aci214RatingEn}
                </div>
              </div>
            </div>

            <div className={`rounded-lg border px-3 py-2.5 text-xs font-semibold flex items-center gap-2 ${
              qcRes.passesAci318Overall
                ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
                : 'border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
            }`}>
              {qcRes.passesAci318Overall ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 shrink-0" />
              )}
              <span>
                {qcRes.passesAci318Overall
                  ? isFa
                    ? `پذیرفته (ACI 318): میانگین ۳تایی ≥ ${qcRes.fcSpecified_MPa} و تک‌آزمون ≥ ${qcRes.lowIndividualThreshold_MPa.toFixed(1)} MPa`
                    : `ACCEPTED (ACI 318): All 3-test avg ≥ ${qcRes.fcSpecified_MPa} & single ≥ ${qcRes.lowIndividualThreshold_MPa.toFixed(1)} MPa`
                  : isFa
                    ? `عدم انطباق ACI 318 (${qcRes.failedAvg3Count} خطای میانگین ۳تایی، ${qcRes.failedIndividualCount} خطای تک‌آزمون)`
                    : `NON-CONFORMING ACI 318 (${qcRes.failedAvg3Count} avg-3 fail, ${qcRes.failedIndividualCount} individual fail)`}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#0B1722] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-2">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {isFa ? 'نمودار کنترل مقاومت ۲۸روزه و میانگین متحرک ۳تایی' : '28-Day Strength Control Chart & 3-Test Moving Average'}
                </span>
                <span className="font-mono-tabular text-slate-500">
                  P(X &lt; f'c) ≈ {qcRes.estimatedLowProbPct.toFixed(1)}%
                </span>
              </div>
              <svg viewBox="0 0 410 202" className="w-full h-auto rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                <line x1="48" y1="176" x2="392" y2="176" stroke="#64748b" strokeWidth="1.3" />
                <line x1="48" y1="24" x2="48" y2="176" stroke="#64748b" strokeWidth="1.3" />

                {/* f'cr target */}
                <line x1="48" y1={qcY(qcRes.requiredFcr_MPa)} x2="392" y2={qcY(qcRes.requiredFcr_MPa)} stroke="#10b981" strokeWidth="1.2" strokeDasharray="5 3" />
                <text x="44" y={qcY(qcRes.requiredFcr_MPa) + 3} textAnchor="end" fontSize="7.5" fill="#059669" fontFamily="monospace">{qcRes.requiredFcr_MPa.toFixed(0)}</text>

                {/* f'c specified */}
                <line x1="48" y1={qcY(qcRes.fcSpecified_MPa)} x2="392" y2={qcY(qcRes.fcSpecified_MPa)} stroke="#0284c7" strokeWidth="1.6" />
                <text x="44" y={qcY(qcRes.fcSpecified_MPa) + 3} textAnchor="end" fontSize="7.5" fontWeight="700" fill="#0284c7" fontFamily="monospace">{qcRes.fcSpecified_MPa}</text>

                {/* Lower single-test limit */}
                <line x1="48" y1={qcY(qcRes.lowIndividualThreshold_MPa)} x2="392" y2={qcY(qcRes.lowIndividualThreshold_MPa)} stroke="#dc2626" strokeWidth="1.3" strokeDasharray="3 3" />
                <text x="44" y={qcY(qcRes.lowIndividualThreshold_MPa) + 3} textAnchor="end" fontSize="7.5" fill="#dc2626" fontFamily="monospace">{qcRes.lowIndividualThreshold_MPa.toFixed(1)}</text>

                {/* Individual test trace */}
                <polyline
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="1.3"
                  points={qcRes.series.map((s, i) => `${qcX(i).toFixed(1)},${qcY(s.value_MPa).toFixed(1)}`).join(' ')}
                />
                {qcRes.series.map((s, i) => (
                  <circle
                    key={s.testIndex}
                    cx={qcX(i)}
                    cy={qcY(s.value_MPa)}
                    r="3.4"
                    fill={s.failsIndividual ? '#dc2626' : s.value_MPa < qcRes.fcSpecified_MPa ? '#007AFF' : '#0f766e'}
                  />
                ))}

                {/* Moving average 3-test polyline */}
                {avg3Points && (
                  <polyline fill="none" stroke="#0f766e" strokeWidth="2.5" points={avg3Points} />
                )}

                <text x="56" y="16" fontSize="8" fontWeight="700" fill="#0f766e">
                  — Avg-3  |  — f'c={qcRes.fcSpecified_MPa}  |  -- Min={qcRes.lowIndividualThreshold_MPa.toFixed(1)} MPa
                </text>
                <text x="220" y="192" textAnchor="middle" fontSize="8" fill="#475569">
                  {isFa ? `شماره آزمون متوالی (۱ تا ${qcRes.count})` : `Consecutive Test # (1 to ${qcRes.count})`}
                </text>
              </svg>
            </div>

            {qcRes.warningsFa.length > 0 && (
              <div className="space-y-2 text-xs">
                {(isFa ? qcRes.warningsFa : qcRes.warningsEn).map((w, i) => (
                  <div key={i} className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-amber-900 dark:text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Honest Educational Assumptions, Limitations & Safety Footer */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
        <div className="font-bold text-slate-800 dark:text-slate-200">
          {t('فرضیات، محدودیت‌ها و ایمنی کارگاه و آزمایشگاه', 'Assumptions, Limitations & Site/Lab Safety')}
        </div>
        <p>
          {isFa
            ? 'رابطه تبخیر Uno (1998)، منحنی بلوغ Nurse–Saul (ASTM C1074) و ارزیابی آماری ACI 214/318 ابزارهای آموزشی هستند؛ تصمیم بازکردن قالب، پذیرش بتن یا مغزه‌گیری در پروژه‌های واقعی نیازمند کالیبراسیون اختصاصی مخلوط، ردیابی شماره بچ و تأیید مهندس ناظر است. در عمل‌آوری بخار و کار با هیترهای زمستانی تهویه مناسب و در آزمایشگاه استفاده از عینک، دستکش مقاوم در برابر قلیائیت سیمان و حفاظ جک فشاری الزامی است.'
            : 'Uno (1998) evaporation, Nurse–Saul maturity (ASTM C1074), and ACI 214/318 statistical calculators are educational tools; actual formwork stripping, lot acceptance, and core investigations require mix-specific calibration, batch-ticket traceability, and licensed engineer approval. Maintain PPE (gloves, goggles) against alkaline cement paste and ventilation around curing heaters.'}
        </p>
      </div>
    </section>
  );
};
