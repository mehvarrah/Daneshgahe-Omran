import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Flame,
  Layers,
  Leaf,
  ShieldAlert,
  Waves,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  analyzeDurabilityServiceLifeLab8,
  analyzeSccMixLab9,
  analyzeSpecialConcreteSustainability,
  type DurabilityBinderType,
  type DurabilityExposureClass,
  type SustainableBinderSystemId,
} from '../../lib/concrete/concrete_tech_labs';

export type ConcreteDurabilitySpecialTab =
  | 'durability_service_life'
  | 'scc_flow_lab9'
  | 'special_carbon_mass';

interface Props {
  langMode: LangMode;
  defaultTab?: ConcreteDurabilitySpecialTab;
}

export const ConcreteDurabilitySpecialLab: React.FC<Props> = ({
  langMode,
  defaultTab = 'durability_service_life',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<ConcreteDurabilitySpecialTab>(defaultTab);

  // --- Tab 1: Lab 8 (`ct_lab_durability`) State ---
  const [wcm, setWcm] = useState<number>(0.42);
  const [binderType, setBinderType] = useState<DurabilityBinderType>('silica_fume_8');
  const [coverMm, setCoverMm] = useState<number>(60);
  const [exposureClass, setExposureClass] = useState<DurabilityExposureClass>('marine_splash');
  const [targetLifeYr, setTargetLifeYr] = useState<number>(50);

  const durRes = useMemo(
    () =>
      analyzeDurabilityServiceLifeLab8({
        wcm,
        binderType,
        cover_mm: coverMm,
        exposureClass,
        targetDesignLife_yr: targetLifeYr,
      }),
    [wcm, binderType, coverMm, exposureClass, targetLifeYr]
  );

  // --- Tab 2: Lab 9 (`ct_lab_scc`) State ---
  const [slumpFlow, setSlumpFlow] = useState<number>(700);
  const [t50Sec, setT50Sec] = useState<number>(2.8);
  const [jRingDelta, setJRingDelta] = useState<number>(18);
  const [lBoxRatio, setLBoxRatio] = useState<number>(0.86);
  const [vsi, setVsi] = useState<0 | 1 | 2 | 3>(0);
  const [pourHeightM, setPourHeightM] = useState<number>(3.6);

  const sccRes = useMemo(
    () =>
      analyzeSccMixLab9({
        slumpFlow_mm: slumpFlow,
        t50_sec: t50Sec,
        jRingDelta_mm: jRingDelta,
        lBoxRatio,
        vsi,
        pourHeight_m: pourHeightM,
      }),
    [slumpFlow, t50Sec, jRingDelta, lBoxRatio, vsi, pourHeightM]
  );

  // --- Tab 3: Special Concretes, Mass Concrete Thermal & Embodied CO2 / LC3 ---
  const [totalBinder, setTotalBinder] = useState<number>(380);
  const [scmSystem, setScmSystem] = useState<SustainableBinderSystemId>('lc3_45');
  const [rcaPct, setRcaPct] = useState<number>(20);
  const [placeTempC, setPlaceTempC] = useState<number>(24);
  const [leastDimM, setLeastDimM] = useState<number>(1.8);
  const [densityKgM3, setDensityKgM3] = useState<number>(2380);

  const specRes = useMemo(
    () =>
      analyzeSpecialConcreteSustainability({
        totalBinder_kg_m3: totalBinder,
        scmSystem,
        rcaReplacementPct: rcaPct,
        placementTemp_C: placeTempC,
        leastDimension_m: leastDimM,
        density_kg_m3: densityKgM3,
      }),
    [totalBinder, scmSystem, rcaPct, placeTempC, leastDimM, densityKgM3]
  );

  const applySccPreset = (preset: 'sf2_col' | 'sf3_seismic' | 'blocking' | 'segregating') => {
    if (preset === 'sf2_col') {
      setSlumpFlow(700);
      setT50Sec(2.8);
      setJRingDelta(18);
      setLBoxRatio(0.86);
      setVsi(0);
    } else if (preset === 'sf3_seismic') {
      setSlumpFlow(790);
      setT50Sec(2.2);
      setJRingDelta(16);
      setLBoxRatio(0.90);
      setVsi(1);
    } else if (preset === 'blocking') {
      setSlumpFlow(670);
      setT50Sec(4.2);
      setJRingDelta(62);
      setLBoxRatio(0.64);
      setVsi(1);
    } else {
      setSlumpFlow(840);
      setT50Sec(1.1);
      setJRingDelta(38);
      setLBoxRatio(0.78);
      setVsi(3);
    }
  };

  return (
    <div
      dir={isFa ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-[#0F1E2C] shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-l from-emerald-900 via-teal-900 to-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            {isFa
              ? 'آزمایشگاه مجازی فاز ۷ · دوام، بتن خودتراکم (SCC) و بتن‌های ویژه'
              : 'Phase 7 Virtual Lab · Durability, SCC & Special Sustainable Concretes'}
          </div>
          <h3 className="text-base sm:text-lg font-extrabold mt-0.5">
            {isFa
              ? 'آزمایشگاه ۸ (دوام و عمر مفید) · آزمایشگاه ۹ (SCC) · بتن حجیم و کربن نهفته'
              : 'Lab 8 (Durability & Service Life) · Lab 9 (SCC) · Mass Concrete & Embodied CO₂'}
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            {
              id: 'durability_service_life' as const,
              fa: 'آزمایشگاه ۸: دوام و کلرید',
              en: 'Lab 8: Durability & Cl⁻',
              icon: ShieldAlert,
            },
            {
              id: 'scc_flow_lab9' as const,
              fa: 'آزمایشگاه ۹: بتن خودتراکم SCC',
              en: 'Lab 9: SCC Flow & J-Ring',
              icon: Waves,
            },
            {
              id: 'special_carbon_mass' as const,
              fa: 'بتن حجیم، سبک و کربن (LC3)',
              en: 'Mass Thermal, LW & CO₂',
              icon: Leaf,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
 active
 ? 'bg-emerald-400 text-slate-950 shadow'
 : 'bg-white/10 text-slate-100 hover:bg-white/20'
 }`}
 >
                <Icon className="w-3.5 h-3.5" />
                <span>{isFa ? tab.fa : tab.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: LAB 8 — DURABILITY, CHLORIDE DIFFUSION & CARBONATION */}
      {activeTab === 'durability_service_life' && (
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Controls */}
            <div className="lg:col-span-5 space-y-3.5 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isFa ? 'رده محیطی (Exposure Class)' : 'Exposure Environment'}
                </label>
                <select
                  value={exposureClass}
                  onChange={(e) => setExposureClass(e.target.value as DurabilityExposureClass)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option value="marine_splash">
                    {isFa ? 'دریایی / ناحیه پاشش جزرومد (خلیج فارس — XS3)' : 'Marine Splash / Tidal Zone (XS3)'}
                  </option>
                  <option value="deicing_salts">
                    {isFa ? 'نمک‌های یخ‌زدا و پارکینگ (XD3 / C2)' : 'Deicing Salts / Bridge Deck (XD3 / C2)'}
                  </option>
                  <option value="urban_carbonation">
                    {isFa ? 'شهری و کربناسیون (XC3/XC4)' : 'Urban Sheltered Carbonation (XC3/XC4)'}
                  </option>
                  <option value="severe_sulfate">
                    {isFa ? 'خاک و آب سولفاتی شدید (S3 / XA3)' : 'Severe Sulfate Soil/Groundwater (S3)'}
                  </option>
                  <option value="indoor_dry">
                    {isFa ? 'داخلی خشک (XC1 / C0)' : 'Indoor Dry Protected (XC1 / C0)'}
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isFa ? 'سیستم سیمانی و مکمل‌ها (Binder / SCM)' : 'Cementitious Binder System'}
                </label>
                <select
                  value={binderType}
                  onChange={(e) => setBinderType(e.target.value as DurabilityBinderType)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option value="opc">{isFa ? 'سیمان پرتلند خالص (100% OPC)' : 'Plain Portland Cement (100% OPC)'}</option>
                  <option value="flyash_25">{isFa ? 'پرتلند + ۲۵٪ خاکستر بادی (Fly Ash)' : 'OPC + 25% Fly Ash (Class F)'}</option>
                  <option value="slag_35">{isFa ? 'پرتلند + ۳۵٪ سرباره کوره بلند (GGBFS)' : 'OPC + 35% Slag (GGBFS)'}</option>
                  <option value="silica_fume_8">{isFa ? 'پرتلند + ۸٪ دوده سیلیسی (Silica Fume)' : 'OPC + 8% Silica Fume'}</option>
                  <option value="lc3">{isFa ? 'سیمان کم‌کربن LC3 (رس کلسینه + آهک)' : 'LC3 Limestone Calcined Clay Cement'}</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'نسبت آب به سیمان (w/cm)' : 'Water-to-Binder Ratio (w/cm)'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{wcm.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.30}
                  max={0.62}
                  step={0.01}
                  value={wcm}
                  onChange={(e) => setWcm(Number(e.target.value))}
                  className="w-full accent-emerald-600 mt-1"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'ضخامت پوشش بتنی میلگرد (Cover)' : 'Concrete Cover Depth (c)'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{coverMm} mm</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={90}
                  step={5}
                  value={coverMm}
                  onChange={(e) => setCoverMm(Number(e.target.value))}
                  className="w-full accent-emerald-600 mt-1"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'عمر طرح هدف سازه' : 'Target Design Service Life'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{targetLifeYr} yr</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={100}
                  step={10}
                  value={targetLifeYr}
                  onChange={(e) => setTargetLifeYr(Number(e.target.value))}
                  className="w-full accent-emerald-600 mt-1"
                />
              </div>
            </div>

            {/* Live Chart & KPIs */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className={`rounded-xl border p-3 ${durRes.meetsTargetLife ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800' : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800'}`}>
                  <div className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                    {isFa ? 'عمر مفید برآوردی (t_i+t_p)' : 'Est. Service Life'}
                  </div>
                  <div dir="ltr" className={`text-lg font-extrabold mt-0.5 ${durRes.meetsTargetLife ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
                    {durRes.estimatedServiceLife_yr >= 299 ? '>300' : durRes.estimatedServiceLife_yr.toFixed(1)} yr
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3">
                  <div className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                    {isFa ? 'ضریب انتشار کلرید D_app' : 'Chloride D_app'}
                  </div>
                  <div dir="ltr" className="text-base font-extrabold text-sky-700 dark:text-sky-300 mt-0.5">
                    {durRes.apparentDiffusivity_1e12_m2s.toFixed(2)}×10⁻¹²
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3">
                  <div className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                    {isFa ? `عمق کربناسیون در ${targetLifeYr} سال` : `Carbonation @ ${targetLifeYr}yr`}
                  </div>
                  <div dir="ltr" className="text-base font-extrabold text-amber-700 dark:text-amber-300 mt-0.5">
                    {durRes.carbonationDepthAtTarget_mm.toFixed(1)} mm
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3">
                  <div className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                    {isFa ? 'پوشش / w/cm پیشنهادی' : 'Min Cover / Max w/cm'}
                  </div>
                  <div dir="ltr" className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-1">
                    ≥{durRes.recommendedMinCover_mm}mm / ≤{durRes.recommendedMaxWcm.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Live SVG Fickian Chloride Profile vs Rebar Cover */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
                  {isFa
                    ? `پروفیل نفوذ کلرید (قانون دوم فیک) در سال ${targetLifeYr} نسبت به موقعیت میلگرد (c = ${coverMm} mm)`
                    : `Fick’s 2nd Law Chloride Profile at Year ${targetLifeYr} vs. Rebar Cover (c = ${coverMm} mm)`}
                </div>
                <svg viewBox="0 0 420 175" className="w-full h-auto" role="img" aria-label="Chloride Diffusion Depth Profile">
                  <rect x="0" y="0" width="420" height="175" rx="8" className="fill-white dark:fill-slate-900" />
                  <line x1="46" y1="145" x2="396" y2="145" stroke="#64748b" strokeWidth="1.2" />
                  <line x1="46" y1="18" x2="46" y2="145" stroke="#64748b" strokeWidth="1.2" />

                  {/* Critical threshold C_crit horizontal line */}
                  {(() => {
                    const yMax = Math.max(3.5, durRes.surfaceChloride_pct * 1.1);
                    const yCrit = 145 - (durRes.chlorideThreshold_pct / yMax) * 120;
                    const xCover = 46 + (coverMm / 100) * 340;
                    const xCarb = 46 + (Math.min(100, durRes.carbonationDepthAtTarget_mm) / 100) * 340;
                    const pts = durRes.profilePoints
                      .map((p) => {
                        const x = 46 + (p.depth_mm / 100) * 340;
                        const y = 145 - (p.chlorideAtTarget_pct / yMax) * 120;
                        return `${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(' ');
                    return (
                      <>
                        {/* Carbonated zone tint */}
                        <rect x="46" y="18" width={Math.max(0, xCarb - 46)} height="127" fill="#007AFF" opacity="0.12" />
                        <line x1={xCarb} y1="18" x2={xCarb} y2="145" stroke="#007AFF" strokeWidth="1.3" strokeDasharray="3 3" />
                        <text x={Math.min(380, xCarb + 4)} y="30" fill="#0066D6" className="text-[7.5px] font-bold">
                          CO₂: {durRes.carbonationDepthAtTarget_mm.toFixed(0)}mm
                        </text>

                        {/* Critical threshold line */}
                        <line x1="46" y1={yCrit} x2="396" y2={yCrit} stroke="#dc2626" strokeWidth="1.4" strokeDasharray="5 3" />
                        <text x="394" y={yCrit - 4} textAnchor="end" fill="#dc2626" className="text-[7.5px] font-bold">
                          C_crit = {durRes.chlorideThreshold_pct.toFixed(2)}%
                        </text>

                        {/* Rebar cover vertical line */}
                        <line x1={xCover} y1="18" x2={xCover} y2="145" stroke="#0f766e" strokeWidth="2" />
                        <circle cx={xCover} cy="135" r="5" fill="#475569" stroke="#0f766e" strokeWidth="1.5" />
                        <text x={Math.min(378, xCover + 5)} y="138" fill="#0f766e" className="text-[7.5px] font-bold">
                          Rebar c={coverMm}mm
                        </text>

                        {/* Chloride profile polyline */}
                        <polyline fill="none" stroke="#0284c7" strokeWidth="2.5" points={pts} />
                      </>
                    );
                  })()}
                  <text x="220" y="166" textAnchor="middle" className="fill-slate-500 text-[8px]">
                    {isFa ? 'عمق از سطح بتن x (0 تا 100 mm)' : 'Depth from Concrete Surface x (0 to 100 mm)'}
                  </text>
                </svg>
              </div>
            </div>
          </div>

          {/* Alerts & Scientific Honesty */}
          <div className="space-y-2">
            {(isFa ? durRes.warningsFa : durRes.warningsEn).map((w, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-950 dark:text-amber-100"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: LAB 9 — SELF-CONSOLIDATING CONCRETE (SCC) */}
      {activeTab === 'scc_flow_lab9' && (
        <div className="p-5 space-y-5">
          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {isFa ? 'سناریوهای آماده SCC:' : 'SCC Presets:'}
            </span>
            {[
              { id: 'sf2_col' as const, fa: 'ستون/دیوار متعادل (SF2)', en: 'Balanced Column (SF2)' },
              { id: 'sf3_seismic' as const, fa: 'گره لرزه‌ای متراکم (SF3)', en: 'Congested Seismic Joint (SF3)' },
              { id: 'blocking' as const, fa: 'خطای انسداد شن (Blocking)', en: 'Rebar Blocking Failure' },
              { id: 'segregating' as const, fa: 'خطای جداشدگی (VSI=3)', en: 'Severe Segregation (VSI=3)' },
            ].map((p) => (
              <button
 key={p.id}
 type="button"
 onClick={() => applySccPreset(p.id)}
 className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-500"
 >
                {isFa ? p.fa : p.en}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Sliders */}
            <div className="lg:col-span-5 space-y-3 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'قطر اسلامپ جریان (ASTM C1611)' : 'Slump Flow Diameter (C1611)'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{slumpFlow} mm</span>
                </div>
                <input type="range" min={480} max={880} step={10} value={slumpFlow} onChange={(e) => setSlumpFlow(Number(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'زمان رسیدن به قطر ۵۰۰mm (T₅₀)' : 'T₅₀ Viscosity Time'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{t50Sec.toFixed(1)} s</span>
                </div>
                <input type="range" min={1.0} max={9.0} step={0.2} value={t50Sec} onChange={(e) => setT50Sec(Number(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'اختلاف J-Ring (ASTM C1621 Δ)' : 'J-Ring Blocking Delta (C1621)'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{jRingDelta} mm</span>
                </div>
                <input type="range" min={0} max={80} step={2} value={jRingDelta} onChange={(e) => setJRingDelta(Number(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'نسبت ارتفاع جعبه L (H₂/H₁)' : 'L-Box Passing Ratio (H₂/H₁)'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{lBoxRatio.toFixed(2)}</span>
                </div>
                <input type="range" min={0.50} max={1.00} step={0.02} value={lBoxRatio} onChange={(e) => setLBoxRatio(Number(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isFa ? 'شاخص پایداری چشمی (VSI)' : 'Visual Stability (VSI)'}
                  </label>
                  <select
                    value={vsi}
                    onChange={(e) => setVsi(Number(e.target.value) as 0 | 1 | 2 | 3)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100"
                  >
                    <option value={0}>VSI 0 — {isFa ? 'کاملاً پایدار' : 'Highly Stable'}</option>
                    <option value={1}>VSI 1 — {isFa ? 'پایدار' : 'Stable'}</option>
                    <option value={2}>VSI 2 — {isFa ? 'هاله ملات (ناپایدار)' : 'Mortar Halo'}</option>
                    <option value={3}>VSI 3 — {isFa ? 'جداشدگی شدید' : 'Severe Segregation'}</option>
                  </select>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'ارتفاع بتن‌ریزی' : 'Pour Height'}</span>
                    <span dir="ltr">{pourHeightM.toFixed(1)} m</span>
                  </div>
                  <input type="range" min={1.0} max={8.0} step={0.2} value={pourHeightM} onChange={(e) => setPourHeightM(Number(e.target.value))} className="w-full accent-emerald-600 mt-2" />
                </div>
              </div>
            </div>

            {/* Diagnostic Panel */}
            <div className="lg:col-span-7 space-y-4">
              <div className={`rounded-xl border p-4 flex items-start gap-3 ${sccRes.overallSccPass ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800' : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800'}`}>
                {sccRes.overallSccPass ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="text-xs space-y-1">
                  <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                    {sccRes.overallSccPass
                      ? isFa
                        ? `پذیرفته شده در رده ${sccRes.flowClass} (موازنه پرکنندگی، عبورپذیری و پایداری)`
                        : `PASS — Qualified ${sccRes.flowClass} SCC Mix`
                      : isFa
                        ? 'مردود — نیازمند اصلاح طرح اختلاط SCC پیش از بتن‌ریزی'
                        : 'FAIL — SCC Mix Adjustment Required Before Placement'}
                  </div>
                  <p className="text-slate-700 dark:text-slate-200">
                    {isFa ? sccRes.applicationFa : sccRes.applicationEn}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                  <div className="text-[10px] font-bold text-slate-500">{isFa ? 'رده جریان' : 'Flow Class'}</div>
                  <div className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">{sccRes.flowClass}</div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                  <div className="text-[10px] font-bold text-slate-500">{isFa ? 'ویسکوزیته' : 'Viscosity'}</div>
                  <div className="text-sm font-extrabold text-sky-700 dark:text-sky-300 mt-0.5">{sccRes.viscosityClass.replace('_', ' ')}</div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-2.5">
                  <div className="text-[10px] font-bold text-slate-500">{isFa ? 'عبورپذیری L-Box' : 'L-Box Class'}</div>
                  <div className="text-sm font-extrabold text-indigo-700 dark:text-indigo-300 mt-0.5">{sccRes.lBoxClass.replace('_', ' ')}</div>
                </div>
                <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-2.5">
                  <div className="text-[10px] font-bold text-amber-800 dark:text-amber-300">{isFa ? 'فشار هیدرواستاتیک قالب' : 'Full Form Pressure'}</div>
                  <div dir="ltr" className="text-sm font-extrabold text-amber-900 dark:text-amber-200 mt-0.5">
                    {sccRes.hydrostaticFormPressure_kPa.toFixed(1)} kPa
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3.5 space-y-2">
                <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-teal-600" />
                  <span>{isFa ? 'راهنمای مهندسی اصلاح طرح اختلاط SCC:' : 'Actionable SCC Mix Adjustment Guidance:'}</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {(isFa ? sccRes.adjustmentAdviceFa : sccRes.adjustmentAdviceEn).map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {(isFa ? sccRes.warningsFa : sccRes.warningsEn).map((w, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-950 dark:text-amber-100"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SPECIAL CONCRETES, MASS CONCRETE THERMAL & EMBODIED CO2 / LC3 */}
      {activeTab === 'special_carbon_mass' && (
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-3 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isFa ? 'سیستم چسباننده (سیمان و مکمل‌های کم‌کربن)' : 'Binder & Low-Carbon SCM System'}
                </label>
                <select
                  value={scmSystem}
                  onChange={(e) => setScmSystem(e.target.value as SustainableBinderSystemId)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option value="opc_100">{isFa ? 'سیمان پرتلند خالص (100% OPC — مبنا)' : '100% OPC Baseline'}</option>
                  <option value="flyash_25">{isFa ? '۲۵٪ خاکستر بادی (Fly Ash)' : '25% Fly Ash Blend'}</option>
                  <option value="slag_40">{isFa ? '۴۰٪ سرباره کوره بلند (GGBFS — کم‌حرارت)' : '40% GGBFS Slag (Low Heat)'}</option>
                  <option value="lc3_45">{isFa ? 'سیمان LC3 (رس کلسینه + پودر آهک ~۴۵٪)' : 'LC3 Limestone Calcined Clay (~45%)'}</option>
                  <option value="uhpc_sf">{isFa ? 'ماتریس پرعیار HPC/UHPC + دوده سیلیسی' : 'High-Binder HPC/UHPC + Silica Fume'}</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'کل مواد سیمانی (Binder)' : 'Total Binder Content'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{totalBinder} kg/m³</span>
                </div>
                <input type="range" min={260} max={600} step={10} value={totalBinder} onChange={(e) => setTotalBinder(Number(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'حداقل بُعد عضو بتن حجیم' : 'Mass Member Least Dimension'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{leastDimM.toFixed(1)} m</span>
                </div>
                <input type="range" min={0.4} max={4.0} step={0.1} value={leastDimM} onChange={(e) => setLeastDimM(Number(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'دمای اولیه بتن‌ریزی' : 'Initial Placement Temp'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{placeTempC} °C</span>
                </div>
                <input type="range" min={12} max={36} step={1} value={placeTempC} onChange={(e) => setPlaceTempC(Number(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'درصد سنگ‌دانه بتنی بازیافتی (RCA)' : 'Recycled Concrete Aggregate (RCA)'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{rcaPct}%</span>
                </div>
                <input type="range" min={0} max={100} step={5} value={rcaPct} onChange={(e) => setRcaPct(Number(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span>{isFa ? 'جرم مخصوص بتن (سبک / معمولی / سنگین)' : 'Concrete Unit Weight (LW / NW / HW)'}</span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">{densityKgM3} kg/m³</span>
                </div>
                <input type="range" min={1500} max={3800} step={50} value={densityKgM3} onChange={(e) => setDensityKgM3(Number(e.target.value))} className="w-full accent-emerald-600 mt-1" />
              </div>
            </div>

            {/* Results */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 p-3">
                  <div className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                    {isFa ? 'کربن نهفته (CO₂e)' : 'Embodied CO₂e'}
                  </div>
                  <div dir="ltr" className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
                    {specRes.embodiedCo2_kg_m3.toFixed(0)} kg/m³
                  </div>
                  <div className="text-[10px] font-bold text-emerald-800 dark:text-emerald-200">
                    {isFa ? `صرفه‌جویی ${specRes.co2SavingsPct.toFixed(0)}٪` : `${specRes.co2SavingsPct.toFixed(0)}% vs OPC`}
                  </div>
                </div>

                <div className={`rounded-xl border p-3 ${specRes.exceedsDef70C ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800' : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800'}`}>
                  <div className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                    {isFa ? 'دمای اوج هسته T_max' : 'Peak Core Temp'}
                  </div>
                  <div dir="ltr" className={`text-lg font-extrabold mt-0.5 ${specRes.exceedsDef70C ? 'text-rose-700 dark:text-rose-300' : 'text-slate-800 dark:text-slate-100'}`}>
                    {specRes.peakCoreTemp_C.toFixed(1)} °C
                  </div>
                  <div className="text-[10px] text-slate-500">DEF Cap: 70°C</div>
                </div>

                <div className={`rounded-xl border p-3 ${specRes.exceedsMassDelta20C ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800' : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800'}`}>
                  <div className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                    {isFa ? 'اختلاف هسته-سطح ΔT' : 'Core-Surface ΔT'}
                  </div>
                  <div dir="ltr" className={`text-lg font-extrabold mt-0.5 ${specRes.exceedsMassDelta20C ? 'text-amber-800 dark:text-amber-300' : 'text-slate-800 dark:text-slate-100'}`}>
                    {specRes.coreSurfaceDeltaT_C.toFixed(1)} °C
                  </div>
                  <div className="text-[10px] text-slate-500">ACI 207: ≤20°C</div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3">
                  <div className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                    {isFa ? 'ضریب سبک‌دانه λ' : 'ACI 318 λ Factor'}
                  </div>
                  <div dir="ltr" className="text-lg font-extrabold text-indigo-700 dark:text-indigo-300 mt-0.5">
                    {specRes.aciLambdaFactor.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {specRes.densityClass === 'lightweight_structural'
                      ? isFa ? 'سبک سازه‌ای' : 'Lightweight'
                      : specRes.densityClass === 'heavyweight_shielding'
                        ? isFa ? 'سنگین پرتوی' : 'Heavyweight'
                        : isFa ? 'وزن معمولی' : 'Normalweight'}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-amber-600" />
                    {isFa ? 'مقایسه کربن نهفته با مخلوط مرجع 100% OPC' : 'Embodied CO₂ vs. 100% OPC Benchmark'}
                  </span>
                  <span dir="ltr" className="text-emerald-700 dark:text-emerald-300">
                    {specRes.embodiedCo2_kg_m3.toFixed(0)} / {specRes.opcBaselineCo2_kg_m3.toFixed(0)} kg CO₂e/m³
                  </span>
                </div>
                <div className="w-full h-3.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-[width]"
                    style={{
                      width: `${Math.min(100, (specRes.embodiedCo2_kg_m3 / Math.max(1, specRes.opcBaselineCo2_kg_m3)) * 100).toFixed(1)}%`,
                    }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-slate-600 dark:text-slate-300">
                  <div>
                    <Layers className="w-3.5 h-3.5 inline me-1 text-slate-500" />
                    {isFa ? `کلینکر: ${specRes.clinker_kg_m3.toFixed(0)} kg` : `Clinker: ${specRes.clinker_kg_m3.toFixed(0)} kg`}
                  </div>
                  <div>
                    {isFa ? `مکمل SCM: ${specRes.scm_kg_m3.toFixed(0)} kg` : `SCM: ${specRes.scm_kg_m3.toFixed(0)} kg`}
                  </div>
                  <div>
                    {isFa ? `جذب اضافه RCA: +${specRes.rcaExtraAbsorptionPct.toFixed(1)}%` : `RCA Extra Abs: +${specRes.rcaExtraAbsorptionPct.toFixed(1)}%`}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {specRes.warningsFa.length > 0 && (
            <div className="space-y-2">
              {(isFa ? specRes.warningsFa : specRes.warningsEn).map((w, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-950 dark:text-amber-100"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
