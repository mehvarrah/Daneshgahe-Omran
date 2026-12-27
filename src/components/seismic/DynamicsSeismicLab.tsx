import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, RotateCcw } from 'lucide-react';
import {
  solveMdofShearBuildingModal,
  solveNewmarkAndSpectrum,
  solveSdofDynamicsDamping,
  type GroundMotionPresetId,
  type NewmarkSchemeId,
} from '../../lib/structural/dynamics_seismic_engine';
import { RichMathText } from '../lesson/TextbookMath';

export type DynamicsSeismicTab = 'sdof_freq_damping' | 'mdof_modal_rayleigh' | 'spectrum_newmark';

interface DynamicsSeismicLabProps {
  langMode: 'fa' | 'en' | 'bi';
  defaultTab?: DynamicsSeismicTab;
}

function normalizeNumInput(raw: string): number {
  const map: Record<string, string> = {
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '٫': '.', '،': '.', '−': '-',
  };
  const norm = raw.replace(/[۰-۹٠-٩٫،−]/g, (c) => map[c] ?? c).trim();
  return Number(norm);
}

export const DynamicsSeismicLab: React.FC<DynamicsSeismicLabProps> = ({
  langMode,
  defaultTab = 'sdof_freq_damping',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<DynamicsSeismicTab>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Tab 1: Labs #16 & #17 (SDOF Mass, Stiffness, Damping, Harmonic DAF & Free Vibration)
  const [sdofM, setSdofM] = useState<number>(45);
  const [sdofK, setSdofK] = useState<number>(8000);
  const [sdofZetaPct, setSdofZetaPct] = useState<number>(5);
  const [sdofU0, setSdofU0] = useState<number>(20);
  const [sdofV0, setSdofV0] = useState<number>(0.15);
  const [sdofF0, setSdofF0] = useState<number>(120);
  const [sdofOmega, setSdofOmega] = useState<number>(11.0);
  const [studentTnInput, setStudentTnInput] = useState<string>('');

  // Tab 2: Lab #15 (MDOF 3-Story Modal, Rayleigh Damping & SRSS/CQC)
  const [m1, setM1] = useState<number>(80);
  const [m2, setM2] = useState<number>(80);
  const [m3, setM3] = useState<number>(60);
  const [k1, setK1] = useState<number>(45000);
  const [k2, setK2] = useState<number>(36000);
  const [k3, setK3] = useState<number>(24000);
  const [mdofZetaPct, setMdofZetaPct] = useState<number>(5);
  const [mdofPga, setMdofPga] = useState<number>(0.35);

  // Tab 3: Labs #18 & #19 (Newmark-Beta Time History & Elastic Response Spectrum)
  const [thPreset, setThPreset] = useState<GroundMotionPresetId>('synthetic_eq');
  const [thScheme, setThScheme] = useState<NewmarkSchemeId>('average_accel');
  const [thTn, setThTn] = useState<number>(0.6);
  const [thZetaPct, setThZetaPct] = useState<number>(5);
  const [thDt, setThDt] = useState<number>(0.02);
  const [thPeakG, setThPeakG] = useState<number>(0.35);
  const [thPulseDur, setThPulseDur] = useState<number>(0.4);
  const [spectrumMetric, setSpectrumMetric] = useState<'Sa' | 'Sd'>('Sa');

  const sdofRes = useMemo(
    () =>
      solveSdofDynamicsDamping({
        mass_t: sdofM,
        stiffness_kNm: sdofK,
        zetaRatio: sdofZetaPct / 100,
        u0_mm: sdofU0,
        v0_mps: sdofV0,
        forceAmp_kN: sdofF0,
        forceOmega_rads: sdofOmega,
        impulse_kNs: 15,
      }),
    [sdofM, sdofK, sdofZetaPct, sdofU0, sdofV0, sdofF0, sdofOmega]
  );

  const mdofRes = useMemo(
    () =>
      solveMdofShearBuildingModal({
        masses_t: [m1, m2, m3],
        stiffnesses_kNm: [k1, k2, k3],
        zetaTarget12: mdofZetaPct / 100,
        pga_g: mdofPga,
        Ts_s: 0.5,
      }),
    [m1, m2, m3, k1, k2, k3, mdofZetaPct, mdofPga]
  );

  const thRes = useMemo(
    () =>
      solveNewmarkAndSpectrum({
        preset: thPreset,
        scheme: thScheme,
        periodTn_s: thTn,
        zetaRatio: thZetaPct / 100,
        dt_s: thDt,
        peakAccel_g: thPeakG,
        pulseDuration_s: thPulseDur,
      }),
    [thPreset, thScheme, thTn, thZetaPct, thDt, thPeakG, thPulseDur]
  );

  const studentTnVal = normalizeNumInput(studentTnInput);
  const studentTnChecked = studentTnInput.trim().length > 0 && Number.isFinite(studentTnVal);
  const studentTnCorrect =
    studentTnChecked && Math.abs(studentTnVal - sdofRes.Tn_s) <= Math.max(0.02, 0.03 * sdofRes.Tn_s);

  const t = (fa: string, en: string) =>
    langMode === 'fa' ? fa : langMode === 'en' ? en : `${fa} · ${en}`;

  // Plot helpers for Tab 1 SVG charts
  const maxFreeAbs = Math.max(
    1,
    ...sdofRes.timeHistory.map((p) => Math.max(Math.abs(p.uFree_mm), Math.abs(p.uZeroDamp_mm)))
  );
  const tEndSdof = sdofRes.timeHistory[sdofRes.timeHistory.length - 1]?.t_s || 2;
  const freePoly = sdofRes.timeHistory
    .map((p) => {
      const x = 44 + (p.t_s / tEndSdof) * 340;
      const y = 104 - (p.uFree_mm / maxFreeAbs) * 76;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const undampedPoly = sdofRes.timeHistory
    .map((p) => {
      const x = 44 + (p.t_s / tEndSdof) * 340;
      const y = 104 - (p.uZeroDamp_mm / maxFreeAbs) * 76;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const dafPolyFor = (key: 'dafCurrent' | 'daf0' | 'daf2' | 'daf5' | 'daf20') =>
    sdofRes.dafCurves
      .map((p) => {
        const x = 44 + ((p.beta - 0.05) / 2.45) * 340;
        const val = Math.min(8, p[key]);
        const y = 186 - (val / 8) * 150;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const currBetaX = 44 + ((Math.min(2.5, Math.max(0.05, sdofRes.betaRatio)) - 0.05) / 2.45) * 340;
  const currDafY = 186 - (Math.min(8, sdofRes.dafHarmonic) / 8) * 150;

  // Plot helpers for Tab 3 (Time-History & Elastic Response Spectrum)
  const thMaxT = thRes.timeSeries[thRes.timeSeries.length - 1]?.t_s || 4;
  const thMaxU = Math.max(1, ...thRes.timeSeries.map((s) => Math.abs(s.u_mm)));
  const thDispPoly = thRes.timeSeries
    .map((s) => {
      const x = 44 + (s.t_s / thMaxT) * 344;
      const clampedU = Math.max(-thMaxU, Math.min(thMaxU, s.u_mm));
      const y = 106 - (clampedU / thMaxU) * 76;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const maxSpecVal = Math.max(
    0.2,
    ...thRes.spectrumCurve.map((pt) =>
      spectrumMetric === 'Sa'
        ? Math.max(pt.Sa_z2_g, pt.Sa_z5_g, pt.Sa_z10_g)
        : Math.max(pt.Sd_z2_mm, pt.Sd_z5_mm, pt.Sd_z10_mm)
    )
  );
  const specPolyFor = (zetaIdx: 2 | 5 | 10) =>
    thRes.spectrumCurve
      .map((pt) => {
        const x = 44 + ((pt.T_s - 0.08) / 2.92) * 344;
        const val =
          spectrumMetric === 'Sa'
            ? zetaIdx === 2
              ? pt.Sa_z2_g
              : zetaIdx === 5
              ? pt.Sa_z5_g
              : pt.Sa_z10_g
            : zetaIdx === 2
            ? pt.Sd_z2_mm
            : zetaIdx === 5
            ? pt.Sd_z5_mm
            : pt.Sd_z10_mm;
        const y = 186 - (val / (maxSpecVal * 1.08)) * 150;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const structMarkerX = 44 + ((Math.min(3.0, Math.max(0.08, thTn)) - 0.08) / 2.92) * 344;
  const structMarkerVal = spectrumMetric === 'Sa' ? thRes.structSpectrumSa_g : thRes.structSpectrumSd_mm;
  const structMarkerY = 186 - (Math.min(maxSpecVal * 1.08, structMarkerVal) / (maxSpecVal * 1.08)) * 150;

  return (
    <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
      {/* Header & Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
              CE-200 · Phase 10 Labs #15–#19
            </span>
            <span aria-hidden="true">·</span>
            <span>{t('دینامیک SDOF/MDOF، میرایی رایلی، نیومارک-بتا و طیف پاسخ', 'SDOF/MDOF Dynamics, Rayleigh Damping, Newmark-β & Spectra')}</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {t('آزمایشگاه مجازی دینامیک سازه‌ها و تحلیل لرزه‌ای (شماره‌های ۱۵ تا ۱۹)', 'Virtual Dynamics & Seismic Analysis Lab (#15–#19)')}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1722] rounded-xl border border-slate-200 dark:border-slate-800">
          {(
            [
              {
                id: 'sdof_freq_damping',
                fa: 'آزمایشگاه ۱۶ و ۱۷ · فرکانس و میرایی SDOF',
                en: 'Labs #16–#17 · SDOF Freq & Damping',
              },
              {
                id: 'mdof_modal_rayleigh',
                fa: 'آزمایشگاه ۱۵ · مودهای MDOF و رایلی',
                en: 'Lab #15 · MDOF Modes & SRSS/CQC',
              },
              {
                id: 'spectrum_newmark',
                fa: 'آزمایشگاه ۱۸ و ۱۹ · طیف پاسخ و نیومارک',
                en: 'Labs #18–#19 · Spectrum & Newmark',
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

      {/* ===================================================================== */}
      {/* TAB 1: Labs #16 & #17 — SDOF Natural Period, Free Vibration & DAF     */}
      {/* ===================================================================== */}
      {activeTab === 'sdof_freq_damping' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Controls */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {t('پارامترهای نوسانگر یک درجه آزادی (SDOF)', 'SDOF Mass–Spring–Damper Controls')}
                </span>
                <button
 type="button"
 onClick={() => {
 setSdofM(45);
 setSdofK(8000);
 setSdofZetaPct(5);
 setSdofU0(20);
 setSdofV0(0.15);
 setSdofF0(120);
 setSdofOmega(11.0);
 setStudentTnInput('');
 }}
 className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
 >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
                </button>
              </div>

              {/* Presets */}
              <div className="flex flex-wrap gap-1.5">
                <button
 type="button"
 onClick={() => {
 setSdofM(45);
 setSdofK(8000);
 setSdofZetaPct(5);
 setSdofOmega(11.0);
 }}
 className="px-2.5 py-1 rounded-md text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 hover:border-teal-500 cursor-pointer"
 >
                  {isFa ? 'ساختمان ۵٪ میرایی' : '5% Building Frame'}
                </button>
                <button
 type="button"
 onClick={() => {
 setSdofM(45);
 setSdofK(8000);
 setSdofZetaPct(2);
 setSdofOmega(13.3);
 }}
 className="px-2.5 py-1 rounded-md text-[11px] font-semibold border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200 hover:border-rose-500 cursor-pointer"
 >
                  {isFa ? 'سناریوی تشدید (β≈1.0)' : 'Resonance (β≈1.0)'}
                </button>
                <button
 type="button"
 onClick={() => {
 setSdofZetaPct(100);
 }}
 className="px-2.5 py-1 rounded-md text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 hover:border-teal-500 cursor-pointer"
 >
                  {isFa ? 'میرایی بحرانی (ζ=100٪)' : 'Critical (ζ=100%)'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{isFa ? 'جرم m (ton)' : 'Mass m (t)'}</span>
                    <span dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-400">{sdofM} t</span>
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={250}
                    step={5}
                    value={sdofM}
                    onChange={(e) => setSdofM(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{isFa ? 'سختی k (kN/m)' : 'Stiffness k (kN/m)'}</span>
                    <span dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-400">{sdofK}</span>
                  </span>
                  <input
                    type="range"
                    min={1000}
                    max={30000}
                    step={500}
                    value={sdofK}
                    onChange={(e) => setSdofK(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{isFa ? 'نسبت میرایی ζ (%)' : 'Damping ζ (%)'}</span>
                    <span dir="ltr" className="font-mono-tabular text-rose-700 dark:text-rose-400">{sdofZetaPct}%</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={115}
                    step={1}
                    value={sdofZetaPct}
                    onChange={(e) => setSdofZetaPct(Number(e.target.value))}
                    className="w-full accent-rose-600"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{isFa ? 'فرکانس بار ω (rad/s)' : 'Forcing ω (rad/s)'}</span>
                    <span dir="ltr" className="font-mono-tabular text-sky-700 dark:text-sky-400">{sdofOmega.toFixed(1)}</span>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={35}
                    step={0.5}
                    value={sdofOmega}
                    onChange={(e) => setSdofOmega(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{isFa ? 'جابه‌جایی اولیه u₀' : 'Initial u₀'}</span>
                    <span dir="ltr" className="font-mono-tabular">{sdofU0} mm</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    step={2}
                    value={sdofU0}
                    onChange={(e) => setSdofU0(Number(e.target.value))}
                    className="w-full accent-slate-600"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{isFa ? 'دامنه بار هارمونیک F₀' : 'Harmonic Amp F₀'}</span>
                    <span dir="ltr" className="font-mono-tabular">{sdofF0} kN</span>
                  </span>
                  <input
                    type="range"
                    min={20}
                    max={300}
                    step={10}
                    value={sdofF0}
                    onChange={(e) => setSdofF0(Number(e.target.value))}
                    className="w-full accent-slate-600"
                  />
                </label>
              </div>

              {/* Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">{isFa ? 'فرکانس طبیعی ωₙ' : 'Natural ωₙ'}</div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                    {sdofRes.wn_rads.toFixed(2)} rad/s
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">
                    <RichMathText text={isFa ? 'دوره تناوب $T_n$' : 'Period $T_n$'} />
                  </div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                    {sdofRes.Tn_s.toFixed(3)} s
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">
                    <RichMathText text={isFa ? 'میرایی بحرانی $c_{\\text{cr}}$' : 'Critical $c_{\\text{cr}}$'} />
                  </div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                    {sdofRes.cCritical_kNsm.toFixed(1)} kN·s/m
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">
                    <RichMathText text={isFa ? 'نسبت فرکانس $\\beta$' : 'Freq Ratio $\\beta$'} />
                  </div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">
                    {sdofRes.betaRatio.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">{isFa ? 'ضریب تقویت DAF' : 'Harmonic DAF'}</div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">
                    {sdofRes.dafHarmonic.toFixed(2)}×
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">
                    <RichMathText text={isFa ? 'کاهش لگاریتمی $\\delta$' : 'Log Decr $\\delta$'} />
                  </div>
                  <div dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                    {sdofRes.logDecrement.toFixed(3)}
                  </div>
                </div>
              </div>

              {sdofRes.nearResonance && (
                <div className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-3 py-2 text-[11px] text-rose-800 dark:text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    {isFa
                      ? '▲ هشدار تشدید (Resonance Zone): نسبت بسامد β نزدیک به ۱.۰ است و میرایی ζ مستقیماً سقف تغییرمکان را کنترل می‌کند.'
                      : '▲ Resonance Zone: β ≈ 1.0 amplifies dynamic response sharply; damping ζ governs the peak.'}
                  </span>
                </div>
              )}

              {/* Student Self-Check for Period Tn */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  <RichMathText
                    text={
                      isFa
                        ? 'خودآزمایی زنده: دوره تناوب طبیعی $T_n = 2\\pi\\sqrt{m/k}$ را بر حسب ثانیه وارد کنید:'
                        : 'Live Check: Compute natural period $T_n = 2\\pi\\sqrt{m/k}$ in seconds:'
                    }
                  />
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={studentTnInput}
                    onChange={(e) => setStudentTnInput(e.target.value)}
                    placeholder={isFa ? 'مثلاً 0.471' : 'e.g. 0.471'}
                    dir="ltr"
                    className="w-32 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] text-xs font-mono-tabular text-slate-900 dark:text-white"
                  />
                  {studentTnChecked && (
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        studentTnCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {studentTnCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isFa ? 'دقیق است' : 'Exact Match'}</span>
                        </>
                      ) : (
                        <>
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span dir="ltr">
                            <RichMathText
                              text={`$T_n = 2\\pi/\\sqrt{${sdofK}/${sdofM}} = ${sdofRes.Tn_s.toFixed(3)}\\text{ s}$`}
                            />
                          </span>
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Dual Visual SVG Charts (Free Vibration Damping Overlay + DAF Curves) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Top SVG: Free Vibration Response u(t) Comparing Damped vs Undamped */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#0B1722] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    <RichMathText
                      text={
                        isFa
                          ? 'نمودار ارتعاش آزاد $u(t)$ (میرا در برابر نامیرا)'
                          : 'Free Vibration Response $u(t)$: Damped vs. Undamped'
                      }
                    />
                  </span>
                  <span dir="ltr" className="text-slate-500 dark:text-slate-400 font-mono-tabular">
                    <RichMathText
                      text={`${sdofRes.dampingRegime.toUpperCase()} · $u_{\\text{st}}(F_0) = ${sdofRes.uStatic_mm.toFixed(2)}\\text{ mm}$ · $u_{\\text{amp}} = ${sdofRes.uHarmonicAmp_mm.toFixed(2)}\\text{ mm}$`}
                    />
                  </span>
                </div>
                <svg viewBox="0 0 410 198" className="w-full h-auto rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                  <line x1="44" y1="104" x2="390" y2="104" stroke="#cbd5e1" strokeWidth="1.2" />
                  <line x1="44" y1="22" x2="44" y2="184" stroke="#64748b" strokeWidth="1.3" />
                  <polyline fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" points={undampedPoly} />
                  <polyline fill="none" stroke="#0f766e" strokeWidth="2.4" points={freePoly} />
                  <text x="50" y="16" fontSize="8.5" fontWeight="700" fill="#0f766e">
                    — ζ={sdofZetaPct}%  |  --- Undamped (ζ=0%)
                  </text>
                  <text x="6" y="32" fontSize="8" fill="#475569" fontFamily="monospace">+{maxFreeAbs.toFixed(0)}mm</text>
                  <text x="6" y="180" fontSize="8" fill="#475569" fontFamily="monospace">−{maxFreeAbs.toFixed(0)}mm</text>
                  <text x="348" y="192" fontSize="8" fill="#475569" fontFamily="monospace">t ({tEndSdof.toFixed(1)}s)</text>
                </svg>
              </div>

              {/* Bottom SVG: Harmonic DAF Resonance Overlay for zeta = 0%, 2%, 5%, 20% + Active */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#0B1722] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {isFa ? 'آزمایشگاه ۱۷ · هم‌پوشانی منحنی تشدید DAF (ζ = 0%, 2%, 5%, 20%)' : 'Lab #17 · Resonance Amplification Curves (ζ = 0%, 2%, 5%, 20%)'}
                  </span>
                  <span className="font-mono-tabular text-rose-700 dark:text-rose-400">
                    β = {sdofRes.betaRatio.toFixed(2)} → DAF = {sdofRes.dafHarmonic.toFixed(2)} · φ = {sdofRes.phaseAngleDeg.toFixed(0)}°
                  </span>
                </div>
                <svg viewBox="0 0 410 206" className="w-full h-auto rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                  <line x1="44" y1="186" x2="392" y2="186" stroke="#475569" strokeWidth="1.4" />
                  <line x1="44" y1="24" x2="44" y2="186" stroke="#475569" strokeWidth="1.4" />
                  {/* beta = 1.0 resonance vertical line */}
                  <line x1="176" y1="24" x2="176" y2="186" stroke="#e2e8f0" strokeWidth="1.2" strokeDasharray="3 3" />
                  <text x="176" y="198" textAnchor="middle" fontSize="8" fontWeight="700" fill="#be123c">β=1.0</text>
                  <text x="380" y="198" textAnchor="end" fontSize="8" fill="#475569">β = ω/ωₙ →</text>
                  <text x="8" y="34" fontSize="8" fill="#475569" fontFamily="monospace">8×</text>
                  <text x="8" y="167" fontSize="8" fill="#475569" fontFamily="monospace">1×</text>

                  <polyline fill="none" stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="4 3" points={dafPolyFor('daf0')} />
                  <polyline fill="none" stroke="#0284c7" strokeWidth="1.6" points={dafPolyFor('daf2')} />
                  <polyline fill="none" stroke="#0f766e" strokeWidth="1.8" points={dafPolyFor('daf5')} />
                  <polyline fill="none" stroke="#007AFF" strokeWidth="1.6" points={dafPolyFor('daf20')} />
                  <polyline fill="none" stroke="#e11d48" strokeWidth="2.5" points={dafPolyFor('dafCurrent')} />
                  <circle cx={currBetaX} cy={currDafY} r="4.5" fill="#e11d48" stroke="#fff" strokeWidth="1.5" />

                  <text x="218" y="38" fontSize="8" fontWeight="700" fill="#0284c7">ζ=2%</text>
                  <text x="260" y="38" fontSize="8" fontWeight="700" fill="#0f766e">ζ=5%</text>
                  <text x="302" y="38" fontSize="8" fontWeight="700" fill="#007AFF">ζ=20%</text>
                  <text x="348" y="38" fontSize="8" fontWeight="700" fill="#e11d48">Active</text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: Lab #15 — 3-Story MDOF Modal Shapes, Rayleigh & SRSS vs CQC    */}
      {/* ===================================================================== */}
      {activeTab === 'mdof_modal_rayleigh' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {t('مشخصات قاب برشی سه‌طبقه [M] و [K]', '3-Story Shear Building [M] & [K] Inputs')}
                </span>
                <button
 type="button"
 onClick={() => {
 setM1(80); setM2(80); setM3(60);
 setK1(45000); setK2(36000); setK3(24000);
 setMdofZetaPct(5); setMdofPga(0.35);
 }}
 className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
 >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="flex justify-between"><span>m₁ (t)</span><span dir="ltr" className="font-mono-tabular font-bold">{m1}</span></span>
                  <input type="range" min={30} max={200} step={5} value={m1} onChange={(e) => setM1(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between"><span>k₁ (kN/m)</span><span dir="ltr" className="font-mono-tabular font-bold">{k1}</span></span>
                  <input type="range" min={10000} max={90000} step={2000} value={k1} onChange={(e) => setK1(Number(e.target.value))} className="w-full accent-sky-600" />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between"><span>m₂ (t)</span><span dir="ltr" className="font-mono-tabular font-bold">{m2}</span></span>
                  <input type="range" min={30} max={200} step={5} value={m2} onChange={(e) => setM2(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between"><span>k₂ (kN/m)</span><span dir="ltr" className="font-mono-tabular font-bold">{k2}</span></span>
                  <input type="range" min={10000} max={90000} step={2000} value={k2} onChange={(e) => setK2(Number(e.target.value))} className="w-full accent-sky-600" />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between"><span>m₃ (t)</span><span dir="ltr" className="font-mono-tabular font-bold">{m3}</span></span>
                  <input type="range" min={20} max={180} step={5} value={m3} onChange={(e) => setM3(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between"><span>k₃ (kN/m)</span><span dir="ltr" className="font-mono-tabular font-bold">{k3}</span></span>
                  <input type="range" min={8000} max={80000} step={2000} value={k3} onChange={(e) => setK3(Number(e.target.value))} className="w-full accent-sky-600" />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between"><span>{isFa ? 'میرایی رایلی ζ₁,₂' : 'Rayleigh ζ₁,₂'}</span><span dir="ltr" className="font-mono-tabular font-bold">{mdofZetaPct}%</span></span>
                  <input type="range" min={1} max={15} step={0.5} value={mdofZetaPct} onChange={(e) => setMdofZetaPct(Number(e.target.value))} className="w-full accent-rose-600" />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between"><span>PGA (g)</span><span dir="ltr" className="font-mono-tabular font-bold">{mdofPga.toFixed(2)} g</span></span>
                  <input type="range" min={0.1} max={0.6} step={0.05} value={mdofPga} onChange={(e) => setMdofPga(Number(e.target.value))} className="w-full accent-amber-600" />
                </label>
              </div>

              {/* Rayleigh Coefficients & SRSS vs CQC Comparison */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-3 space-y-2 text-xs">
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  {t('ضرایب میرایی رایلی [C] = α[M] + β[K] و ترکیب مودها', 'Rayleigh Damping & Modal Combination (SRSS vs. CQC)')}
                </div>
                <div dir="ltr" className="grid grid-cols-2 gap-2 font-mono-tabular text-[11px]">
                  <div>α = {mdofRes.rayleighAlpha_1s.toFixed(3)} s⁻¹</div>
                  <div>β = {mdofRes.rayleighBeta_s.toFixed(5)} s</div>
                  <div className="text-teal-700 dark:text-teal-400">SRSS V_b = {mdofRes.srssBaseShear_kN.toFixed(1)} kN</div>
                  <div className="text-sky-700 dark:text-sky-400">CQC V_b = {mdofRes.cqcBaseShear_kN.toFixed(1)} kN</div>
                  <div>SRSS u_roof = {mdofRes.srssTopDisp_mm.toFixed(1)} mm</div>
                  <div>ABS V_b = {mdofRes.absSumBaseShear_kN.toFixed(1)} kN</div>
                </div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isFa
                      ? `مجموع جرم مؤثر ۳ مود = ${mdofRes.cumulativeMassPct.toFixed(2)}% (خطای تعامد φᵢᵀMφⱼ < ${mdofRes.orthogonalityMaxErr.toExponential(1)})`
                      : `Cumulative Modal Mass = ${mdofRes.cumulativeMassPct.toFixed(2)}% (Max M-orthogonality error ${mdofRes.orthogonalityMaxErr.toExponential(1)})`}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Side-by-Side 3 Mode Shapes SVG + Modal Parameters Table */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#0B1722] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {isFa ? 'مقایسه هم‌زمان شکل مودهای ارتعاشی ۱، ۲ و ۳ (نرمال‌شده در بام = ±1.0)' : 'Natural Mode Shapes Φ₁, Φ₂, Φ₃ (Roof Normalized = 1.0)'}
                  </span>
                  <span className="font-mono-tabular text-slate-500">
                    T₁={mdofRes.modes[0].period_s.toFixed(3)}s · T₂={mdofRes.modes[1].period_s.toFixed(3)}s · T₃={mdofRes.modes[2].period_s.toFixed(3)}s
                  </span>
                </div>
                <svg viewBox="0 0 420 198" className="w-full h-auto rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                  {mdofRes.modes.map((mInfo, idx) => {
                    const cx = 75 + idx * 135;
                    const baseY = 172;
                    const hStep = 42;
                    const scaleX = 38;
                    const pts: [number, number][] = [
                      [cx, baseY],
                      [cx + mInfo.shapeTopNorm[0] * scaleX, baseY - hStep],
                      [cx + mInfo.shapeTopNorm[1] * scaleX, baseY - 2 * hStep],
                      [cx + mInfo.shapeTopNorm[2] * scaleX, baseY - 3 * hStep],
                    ];
                    const colors = ['#0f766e', '#0284c7', '#e11d48'];
                    const col = colors[idx];
                    return (
                      <g key={mInfo.modeIndex}>
                        <line x1={cx - 46} y1={baseY} x2={cx + 46} y2={baseY} stroke="#475569" strokeWidth="1.6" />
                        <line x1={cx} y1={baseY} x2={cx} y2={baseY - 3 * hStep - 8} stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="3 3" />
                        <polyline
                          fill="none"
                          stroke={col}
                          strokeWidth="2.8"
                          points={pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}
                        />
                        {pts.slice(1).map((p, sIdx) => (
                          <g key={sIdx}>
                            <circle cx={p[0]} cy={p[1]} r="4" fill={col} />
                            <text x={p[0] + (mInfo.shapeTopNorm[sIdx] >= 0 ? 7 : -25)} y={p[1] + 3} fontSize="7.8" fontFamily="monospace" fill={col}>
                              {mInfo.shapeTopNorm[sIdx].toFixed(2)}
                            </text>
                          </g>
                        ))}
                        <text x={cx} y="20" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={col}>
                          Mode {mInfo.modeIndex} (T={mInfo.period_s.toFixed(2)}s)
                        </text>
                        <text x={cx} y="188" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#475569">
                          M*={mInfo.massParticipationPct.toFixed(1)}% · ζ={mInfo.rayleighZetaPct.toFixed(1)}%
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-[#0B1722] text-slate-600 dark:text-slate-300">
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="py-2 px-3 text-start">{isFa ? 'مود' : 'Mode'}</th>
                      <th className="py-2 px-2 text-end">ωₙ (rad/s)</th>
                      <th className="py-2 px-2 text-end">Tₙ (s)</th>
                      <th className="py-2 px-2 text-end">Γₙ</th>
                      <th className="py-2 px-2 text-end">Mₙ* (%)</th>
                      <th className="py-2 px-2 text-end">ζₙ (%)</th>
                      <th className="py-2 px-3 text-end">V_b,n (kN)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mdofRes.modes.map((m) => (
                      <tr key={m.modeIndex} className="border-b border-slate-100 dark:border-slate-800/70 last:border-b-0 font-mono-tabular">
                        <td className="py-2 px-3 font-bold text-slate-900 dark:text-white">#{m.modeIndex}</td>
                        <td className="py-2 px-2 text-end">{m.omega_rads.toFixed(2)}</td>
                        <td className="py-2 px-2 text-end text-teal-700 dark:text-teal-400 font-semibold">{m.period_s.toFixed(3)}</td>
                        <td className="py-2 px-2 text-end">{m.gammaFactor.toFixed(3)}</td>
                        <td className="py-2 px-2 text-end font-semibold">{m.massParticipationPct.toFixed(1)}%</td>
                        <td className="py-2 px-2 text-end">{m.rayleighZetaPct.toFixed(2)}%</td>
                        <td className="py-2 px-3 text-end font-semibold">{m.modalBaseShear_kN.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: Labs #18 & #19 — Newmark-Beta Time History & Response Spectrum */}
      {/* ===================================================================== */}
      {activeTab === 'spectrum_newmark' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {t('تنظیمات تحریک، گام زمانی نیومارک و سازه', 'Excitation, Newmark-β & Structure Controls')}
                </span>
                <button
 type="button"
 onClick={() => {
 setThPreset('synthetic_eq');
 setThScheme('average_accel');
 setThTn(0.6);
 setThZetaPct(5);
 setThDt(0.02);
 setThPeakG(0.35);
 setThPulseDur(0.4);
 }}
 className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
 >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{isFa ? 'تحریک ورودی' : 'Excitation Signal'}</span>
                  <select
                    value={thPreset}
                    onChange={(e) => setThPreset(e.target.value as GroundMotionPresetId)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="synthetic_eq">{isFa ? 'موجک لرزه‌ای آموزشی (مصنوعی)' : 'Educational Seismic Wavelet'}</option>
                    <option value="half_sine_pulse">{isFa ? 'پالس نیم‌سینوسی ضربه‌ای' : 'Half-Sine Impulse Pulse'}</option>
                    <option value="harmonic_sine">{isFa ? 'شتاب سینوسی هارمونیک' : 'Harmonic Base Sine'}</option>
                    <option value="step_load">{isFa ? 'پله ناگهانی (Step Load)' : 'Sudden Step Base Load'}</option>
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{isFa ? 'الگوریتم نیومارک' : 'Newmark Method'}</span>
                  <select
                    value={thScheme}
                    onChange={(e) => setThScheme(e.target.value as NewmarkSchemeId)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="average_accel">{isFa ? 'شتاب متوسط (β=1/4، همواره پایدار)' : 'Avg Accel (β=1/4, Uncond. Stable)'}</option>
                    <option value="linear_accel">{isFa ? 'شتاب خطی (β=1/6، شرط Δt/Tn≤0.551)' : 'Linear Accel (β=1/6, Δt/Tn≤0.551)'}</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="flex justify-between"><span>Tₙ (s)</span><span dir="ltr" className="font-mono-tabular font-bold">{thTn.toFixed(2)} s</span></span>
                  <input type="range" min={0.12} max={2.8} step={0.04} value={thTn} onChange={(e) => setThTn(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between"><span>{isFa ? 'گام Δt (s)' : 'Step Δt (s)'}</span><span dir="ltr" className="font-mono-tabular font-bold">{thDt.toFixed(3)} s</span></span>
                  <input type="range" min={0.005} max={0.3} step={0.005} value={thDt} onChange={(e) => setThDt(Number(e.target.value))} className="w-full accent-rose-600" />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between"><span>{isFa ? 'میرایی ζ (%)' : 'Damping ζ (%)'}</span><span dir="ltr" className="font-mono-tabular font-bold">{thZetaPct}%</span></span>
                  <input type="range" min={1} max={20} step={1} value={thZetaPct} onChange={(e) => setThZetaPct(Number(e.target.value))} className="w-full accent-sky-600" />
                </label>
                <label className="space-y-1">
                  <span className="flex justify-between"><span>{isFa ? 'اوج شتاب ورودی' : 'Peak Input (g)'}</span><span dir="ltr" className="font-mono-tabular font-bold">{thPeakG.toFixed(2)} g</span></span>
                  <input type="range" min={0.1} max={0.8} step={0.05} value={thPeakG} onChange={(e) => setThPeakG(Number(e.target.value))} className="w-full accent-amber-600" />
                </label>
              </div>

              {!thRes.isNumericallyStable ? (
                <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-2.5 text-[11px] text-rose-800 dark:text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    {isFa
                      ? `▲ ناپایداری عددی! نسبت Δt/Tₙ = ${thRes.dtRatioDtOverTn.toFixed(3)} از حد 0.551 روش شتاب خطی عبور کرده است؛ Δt را کاهش دهید یا شتاب متوسط (β=1/4) را انتخاب کنید.`
                      : `▲ Numerical Instability! Δt/Tₙ = ${thRes.dtRatioDtOverTn.toFixed(3)} > 0.551 limit for Linear Acceleration.`}
                  </span>
                </div>
              ) : (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-2.5 text-[11px] space-y-1 font-mono-tabular">
                  <div className="flex justify-between">
                    <span className="text-slate-500">{isFa ? 'بیشینه تغییرمکان تاریخچه:' : 'Time-History u_max:'}</span>
                    <span className="font-bold text-teal-700 dark:text-teal-400">{thRes.peakDisplacement_mm.toFixed(2)} mm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{isFa ? 'شبه‌شتاب طیفی Sₐ(Tₙ):' : 'Spectral Sₐ(Tₙ):'}</span>
                    <span className="font-bold text-sky-700 dark:text-sky-400">{thRes.structSpectrumSa_g.toFixed(3)} g</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{isFa ? 'نسبت Δt/Tₙ و خطای گام:' : 'Δt/Tₙ & Step Error:'}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {thRes.dtRatioDtOverTn.toFixed(3)} ({thRes.timeStepErrorPct.toFixed(2)}% vs Δt_fine)
                    </span>
                  </div>
                </div>
              )}

              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {t(
                  'تذکر علمی: رکوردهای این آزمایشگاه برای آموزش عددی طراحی شده‌اند؛ در پروژه‌های واقعی از شتاب‌نگاشت‌ها و طیف آیین‌نامه محل پروژه استفاده کنید.',
                  'Educational notice: Synthesized signals teach Newmark integration and spectral construction; real design requires code-specified ground motions.'
                )}
              </p>
            </div>

            {/* Right: Newmark u(t) + Elastic Response Spectrum Sa(T)/Sd(T) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#0B1722] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {isFa ? 'آزمایشگاه ۱۹ · پاسخ تاریخچه زمانی نیومارک u(t)' : 'Lab #19 · Newmark-β Displacement Time-History u(t)'}
                  </span>
                  <span className="font-mono-tabular text-slate-500">
                    v_max = {thRes.peakVelocity_mps.toFixed(2)} m/s · a_tot,max = {thRes.peakTotalAccel_g.toFixed(2)} g
                  </span>
                </div>
                <svg viewBox="0 0 410 198" className="w-full h-auto rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                  <line x1="44" y1="106" x2="392" y2="106" stroke="#cbd5e1" strokeWidth="1.2" />
                  <line x1="44" y1="22" x2="44" y2="184" stroke="#64748b" strokeWidth="1.3" />
                  <polyline fill="none" stroke={thRes.isNumericallyStable ? '#0284c7' : '#e11d48'} strokeWidth="2.2" points={thDispPoly} />
                  <text x="6" y="32" fontSize="8" fill="#475569" fontFamily="monospace">+{thMaxU.toFixed(0)}mm</text>
                  <text x="6" y="180" fontSize="8" fill="#475569" fontFamily="monospace">−{thMaxU.toFixed(0)}mm</text>
                  <text x="386" y="192" textAnchor="end" fontSize="8" fill="#475569" fontFamily="monospace">t = 0 → {thMaxT.toFixed(1)} s</text>
                </svg>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#0B1722] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {isFa ? 'آزمایشگاه ۱۸ · طیف پاسخ الاستیک (ζ = 2%, 5%, 10%)' : 'Lab #18 · Computed Elastic Response Spectrum (ζ = 2%, 5%, 10%)'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
 type="button"
 onClick={() => setSpectrumMetric('Sa')}
 className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
 spectrumMetric === 'Sa' ? 'bg-teal-700 text-white' : 'bg-white dark:bg-[#122333] text-slate-600 dark:text-slate-300'
 }`}
 >
                      Sₐ (g)
                    </button>
                    <button
 type="button"
 onClick={() => setSpectrumMetric('Sd')}
 className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
 spectrumMetric === 'Sd' ? 'bg-teal-700 text-white' : 'bg-white dark:bg-[#122333] text-slate-600 dark:text-slate-300'
 }`}
 >
                      S_d (mm)
                    </button>
                  </div>
                </div>
                <svg viewBox="0 0 410 206" className="w-full h-auto rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                  <line x1="44" y1="186" x2="392" y2="186" stroke="#475569" strokeWidth="1.4" />
                  <line x1="44" y1="24" x2="44" y2="186" stroke="#475569" strokeWidth="1.4" />
                  <polyline fill="none" stroke="#e11d48" strokeWidth="1.6" points={specPolyFor(2)} />
                  <polyline fill="none" stroke="#0f766e" strokeWidth="2.3" points={specPolyFor(5)} />
                  <polyline fill="none" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="4 2" points={specPolyFor(10)} />
                  <line x1={structMarkerX} y1="28" x2={structMarkerX} y2="186" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
                  <circle cx={structMarkerX} cy={structMarkerY} r="4.5" fill="#007AFF" stroke="#fff" strokeWidth="1.5" />
                  <text x="235" y="38" fontSize="8" fontWeight="700" fill="#e11d48">ζ=2%</text>
                  <text x="278" y="38" fontSize="8" fontWeight="700" fill="#0f766e">ζ=5%</text>
                  <text x="320" y="38" fontSize="8" fontWeight="700" fill="#0284c7">ζ=10%</text>
                  <text x="386" y="198" textAnchor="end" fontSize="8" fill="#475569">T (0.08 → 3.0 s) · ★ Tₙ={thTn.toFixed(2)}s</text>
                  <text x="6" y="34" fontSize="8" fill="#475569" fontFamily="monospace">
                    {(maxSpecVal * 1.08).toFixed(spectrumMetric === 'Sa' ? 2 : 0)}{spectrumMetric === 'Sa' ? 'g' : 'mm'}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
