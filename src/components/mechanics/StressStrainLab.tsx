import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowDownUp,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  TENSILE_MATERIALS,
  MaterialCurveId,
  CurveRegimeId,
  evalStressStrain,
  computeMaterialEnergies,
} from '../../lib/mechanics/stress_strain_engine';
import type { LangMode } from '../../contracts/app';
import { TextbookMath, RichMathText } from '../lesson/TextbookMath';

interface StressStrainLabProps {
  langMode: LangMode;
  compact?: boolean;
}

const REGIME_EXPLANATIONS: Record<
  CurveRegimeId,
  {
    badgeFa: string;
    badgeEn: string;
    titleFa: string;
    titleEn: string;
    descFa: string;
    descEn: string;
    eq: string;
  }
> = {
  elastic: {
    badgeFa: 'ناحیه ۱: الاستیک خطی',
    badgeEn: 'Regime 1: Linear Elastic',
    titleFa: 'قانون هوک، مدول یانگ E و مدول تاب‌آوری (u_r)',
    titleEn: "Hooke's Law, Young's Modulus E & Resilience",
    descFa:
      'پیوندهای اتمی به‌صورت کشسان کشیده می‌شوند؛ تنش با کرنش نسبت خطی دارد (σ = E·ε). با برداشتن بار در این ناحیه، نمونه ۱۰۰٪ به طول و قطر اولیه بازمی‌گردد. سطح زیر این مثلث همان مدول تاب‌آوری u_r است.',
    descEn:
      'Atomic bonds stretch reversibly so stress is linear with strain (σ = E·ε). Unloading recovers 100% of elongation. The shaded triangle area equals the Modulus of Resilience u_r.',
    eq: '\\sigma = E\\,\\varepsilon \\;,\\quad u_r = \\frac{\\sigma_{\\text{PL}}^2}{2E}',
  },
  yield: {
    badgeFa: 'ناحیه ۲: تسلیم پلاستیک',
    badgeEn: 'Regime 2: Yielding',
    titleFa: 'شروع لغزش نابه‌جایی‌ها، پله تسلیم یا روش آفست ۰.۲٪',
    titleEn: 'Dislocation Slip, Yield Plateau & 0.2% Offset',
    descFa:
      'با عبور از حد الاستیک، صفحات کریستالی روی هم می‌لغزند و تغییرشکل دائمی پلاستیک آغاز می‌شود. در فولاد نرم، پله تسلیم لودرز ظاهر می‌شود؛ در آلومینیوم و آلیاژها، خط موازی شیب E از کرنش ۰.۰۰۲ (۰.۲٪) نقطه تسلیم را تعریف می‌کند.',
    descEn:
      'Permanent slip begins. Low-carbon steel displays an upper/lower yield plateau (Lüders bands); aluminum and alloys use the 0.2% (ε = 0.002) parallel offset intersection to define σ_Y.',
    eq: '\\varepsilon_{\\text{total}} = \\varepsilon_e + \\varepsilon_p = \\frac{\\sigma}{E} + \\varepsilon_p',
  },
  hardening: {
    badgeFa: 'ناحیه ۳: سخت‌شدگی کرنشی',
    badgeEn: 'Regime 3: Strain Hardening',
    titleFa: 'افزایش مقاومت با تغییرشکل پلاستیک یکنواخت تا UTS',
    titleEn: 'Strain Hardening up to Ultimate Tensile Strength',
    descFa:
      'تراکم نابه‌جایی‌ها افزایش یافته و مانع حرکت یکدیگر می‌شوند؛ لذا ماده برای ادامه تغییرشکل به تنش بیشتری نیاز دارد. تغییرشکل همچنان در کل طول سنجه L₀ به‌طور یکنواخت توزیع است و قطر به‌آرامی با نسبت حجم ثابت (ν_p ≈ 0.5) کم می‌شود.',
    descEn:
      'Dislocation tangling increases resistance to slip so stress climbs to Ultimate Strength σ_U. Elongation and lateral Poisson/plastic contraction remain uniform across gauge length L₀.',
    eq: '\\sigma_{\\text{true}} = \\sigma_{\\text{eng}}(1 + \\varepsilon_{\\text{eng}}) \\;,\\quad \\varepsilon_{\\text{true}} = \\ln(1 + \\varepsilon_{\\text{eng}})',
  },
  necking: {
    badgeFa: 'ناحیه ۴: گلویی‌شدن موضعی',
    badgeEn: 'Regime 4: Localized Necking',
    titleFa: 'ناپایداری موضعی پس از σ_U و واگرایی تنش واقعی',
    titleEn: 'Necking Instability Past UTS & True Stress Divergence',
    descFa:
      'در قله σ_U، افزایش سخت‌شدگی دیگر کاهش سطح مقطع را جبران نمی‌کند؛ تغییرشکل در یک ناحیه باریک متمرکز می‌شود (گلویی‌شدن). نیروی کششی P و تنش مهندسی (P/A₀) کاهش می‌یابد، اما تنش واقعی (P/A_instant) همچنان صعود می‌کند!',
    descEn:
      'Past σ_U, localized cross-section narrowing begins at the weakest zone. Load P and engineering stress (P/A₀) drop, whereas true stress (P/A_actual) keeps rising until rupture.',
    eq: '\\sigma_{\\text{eng}} = \\frac{P}{A_0} < \\sigma_{\\text{true}} = \\frac{P}{A_{\\text{neck}}}',
  },
  fracture: {
    badgeFa: 'ناحیه ۵: گسیختگی نهایی',
    badgeEn: 'Regime 5: Fracture',
    titleFa: 'شکست فنجان-مخروط (شکل‌پذیر) در برابر شکست تخت (ترد) و چقرمگی',
    titleEn: 'Cup-and-Cone vs Brittle Cleavage & Modulus of Toughness',
    descFa:
      'نمونه در کرنش شکست ε_f پاره می‌شود. مواد شکل‌پذیر سطح شکست ۴۵° فنجان-مخروط و مواد ترد سطح تخت عمود بر کشش دارند. کل مساحت زیر منحنی (u_T) انرژی جذب‌شده تا گسیختگی یا چقرمگی است.',
    descEn:
      'Specimen ruptures at ε_f. Ductile metals form a 45° cup-and-cone fracture; brittle iron fractures on a flat transverse plane. Total area under the σ–ε curve is Modulus of Toughness u_T.',
    eq: 'u_T = \\int_0^{\\varepsilon_f} \\sigma(\\varepsilon)\\,d\\varepsilon \\;,\\quad \\%\\text{EL} = \\frac{L_f - L_0}{L_0}\\times 100',
  },
};

export const StressStrainLab: React.FC<StressStrainLabProps> = ({ langMode, compact = false }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [matId, setMatId] = useState<MaterialCurveId>('structural_steel');
  const [zoomElastic, setZoomElastic] = useState<boolean>(false);
  const [showTrueCurve, setShowTrueCurve] = useState<boolean>(true);
  const [showOffsetLine, setShowOffsetLine] = useState<boolean>(true);
  const [showToughnessArea, setShowToughnessArea] = useState<boolean>(true);
  const [isUnloaded, setIsUnloaded] = useState<boolean>(false);
  const [unloadProg, setUnloadProg] = useState<number>(0); // 0 = loaded at eps, 1 = unloaded along E to eps_p

  const [eps, setEps] = useState<number>(0.06);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const epsRef = useRef<number>(eps);
  epsRef.current = eps;

  const mat = TENSILE_MATERIALS[matId];
  const energies = useMemo(() => computeMaterialEnergies(mat), [mat]);

  // Reset cursor nicely when switching materials
  const handleSelectMaterial = (nextId: MaterialCurveId) => {
    setMatId(nextId);
    setIsPlaying(false);
    setIsUnloaded(false);
    setUnloadProg(0);
    const nextMat = TENSILE_MATERIALS[nextId];
    setEps(nextMat.behavior === 'brittle' ? nextMat.epsF * 0.6 : Math.min(0.06, nextMat.epsF * 0.45));
  };

  // Playback loop along material curve
  useEffect(() => {
    if (!isPlaying) return;
    setIsUnloaded(false);
    setUnloadProg(0);
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      const speed = zoomElastic ? 0.0022 : mat.epsF * 0.13;
      const next = epsRef.current + dt * speed;
      const cap = zoomElastic ? Math.min(mat.epsF, 0.01) : mat.epsF;
      if (next >= cap) {
        setEps(cap);
        setIsPlaying(false);
        return;
      }
      setEps(next);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, mat.epsF, zoomElastic]);

  // Smooth elastic unloading animation along slope E
  useEffect(() => {
    if (!isUnloaded) {
      setUnloadProg(0);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let p = 0;
    const step = (now: number) => {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      p = Math.min(1, p + dt * 1.9);
      setUnloadProg(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isUnloaded]);

  const loadedState = useMemo(() => evalStressStrain(mat, eps), [mat, eps]);

  // Instantaneous strain/stress considering partial or complete unloading
  const activeEps = isUnloaded
    ? eps - unloadProg * loadedState.elasticStrain
    : eps;
  const activeSigma = isUnloaded
    ? loadedState.sigmaEng_MPa * (1 - unloadProg)
    : loadedState.sigmaEng_MPa;
  const activeSpecimenState = useMemo(() => {
    // When unloaded, specimen retains plastic strain & permanent thinning/necking!
    if (!isUnloaded) return loadedState;
    const recoveredFrac = unloadProg;
    const currentElastic = loadedState.elasticStrain * (1 - recoveredFrac);
    const netEps = loadedState.plasticStrain + currentElastic;
    const latE = mat.nu * currentElastic;
    const latP = 0.5 * Math.min(loadedState.plasticStrain, mat.epsU);
    return {
      ...loadedState,
      epsEng: netEps,
      sigmaEng_MPa: activeSigma,
      lateralContractRatio: Math.min(0.45, latE + latP + loadedState.neckFactor * 0.22),
    };
  }, [isUnloaded, unloadProg, loadedState, activeSigma, mat.nu, mat.epsU]);

  // Plot Coordinate Geometry
  const xMaxPlot = zoomElastic
    ? Math.min(Math.max(mat.epsF, 0.008), 0.014)
    : mat.behavior === 'brittle'
    ? Math.max(0.008, Math.ceil(mat.epsF * 1150) / 1000)
    : Math.max(0.14, Math.ceil(mat.epsF * 11) / 10);

  const yMaxPlot = useMemo(() => {
    const peakTrue = showTrueCurve && mat.behavior !== 'brittle'
      ? mat.sigmaU_MPa * (1 + mat.epsU) * 1.25
      : mat.sigmaU_MPa * 1.15;
    return Math.ceil(peakTrue / 100) * 100;
  }, [mat, showTrueCurve]);

  const PX0 = 56;
  const PX1 = 420;
  const PY0 = 240;
  const PY1 = 30;
  const mapX = (e: number) => PX0 + (Math.min(xMaxPlot, Math.max(0, e)) / xMaxPlot) * (PX1 - PX0);
  const mapY = (s: number) => PY0 - (Math.min(yMaxPlot, Math.max(0, s)) / yMaxPlot) * (PY0 - PY1);

  // Sample engineering & true curve paths
  const { engPath, truePath, resiliencePoly, toughnessPoly, offsetLineCoords, keyMarkers } = useMemo(() => {
    const steps = 160;
    const maxSampleEps = Math.min(mat.epsF, xMaxPlot);
    const engPts: string[] = [];
    const truePts: string[] = [];
    const toughPts: string[] = [`${mapX(0).toFixed(1)},${mapY(0).toFixed(1)}`];

    for (let i = 0; i <= steps; i++) {
      const e = (i / steps) * maxSampleEps;
      const st = evalStressStrain(mat, e);
      const px = mapX(e).toFixed(1);
      const py = mapY(st.sigmaEng_MPa).toFixed(1);
      engPts.push(`${i === 0 ? 'M' : 'L'} ${px},${py}`);
      toughPts.push(`${px},${py}`);
      truePts.push(`${i === 0 ? 'M' : 'L'} ${mapX(st.epsTrue).toFixed(1)},${mapY(st.sigmaTrue_MPa).toFixed(1)}`);
    }
    toughPts.push(`${mapX(maxSampleEps).toFixed(1)},${mapY(0).toFixed(1)}`);

    const E_MPa = mat.E_GPa * 1000;
    const epsPL = mat.sigmaPL_MPa / E_MPa;
    const resPoly = `${mapX(0).toFixed(1)},${mapY(0).toFixed(1)} ${mapX(Math.min(epsPL, xMaxPlot)).toFixed(1)},${mapY(mat.sigmaPL_MPa).toFixed(1)} ${mapX(Math.min(epsPL, xMaxPlot)).toFixed(1)},${mapY(0).toFixed(1)}`;

    // 0.2% offset line starting at eps = 0.002 with slope E
    const offStart = 0.002;
    const offTopSig = Math.min(yMaxPlot * 0.95, mat.sigmaU_MPa * 1.05);
    const offEnd = offStart + offTopSig / E_MPa;
    const offsetCoords =
      offStart < xMaxPlot
        ? {
            x1: mapX(offStart),
            y1: mapY(0),
            x2: mapX(Math.min(xMaxPlot, offEnd)),
            y2: mapY(Math.min(offTopSig, (xMaxPlot - offStart) * E_MPa)),
          }
        : null;

    const epsYMarker = mat.behavior === 'ductile_plateau' ? epsPL * 1.25 : mat.sigmaY_MPa / E_MPa + 0.002;
    const markers = [
      { id: 'PL', eps: epsPL, sig: mat.sigmaPL_MPa, label: 'σ_PL', color: '#0d9488' },
      { id: 'Y', eps: epsYMarker, sig: mat.sigmaY_MPa, label: 'σ_Y', color: '#007AFF' },
      { id: 'U', eps: mat.epsU, sig: mat.sigmaU_MPa, label: 'σ_U', color: '#e11d48' },
      { id: 'F', eps: mat.epsF, sig: mat.sigmaF_MPa, label: 'σ_f', color: '#64748b' },
    ].filter((m) => m.eps <= xMaxPlot * 1.01);

    return {
      engPath: engPts.join(' '),
      truePath: truePts.join(' '),
      resiliencePoly: resPoly,
      toughnessPoly: toughPts.join(' '),
      offsetLineCoords: offsetCoords,
      keyMarkers: markers,
    };
  }, [mat, xMaxPlot, yMaxPlot]);

  // Jump to canonical educational regime presets
  const jumpToStage = (stage: CurveRegimeId) => {
    setIsPlaying(false);
    setIsUnloaded(false);
    setUnloadProg(0);
    const E_MPa = mat.E_GPa * 1000;
    const epsPL = mat.sigmaPL_MPa / E_MPa;
    if (stage === 'elastic') setEps(epsPL * 0.72);
    else if (stage === 'yield') setEps(mat.behavior === 'brittle' ? epsPL * 1.3 : Math.min(mat.epsF, epsPL + 0.0045));
    else if (stage === 'hardening') setEps(mat.behavior === 'brittle' ? mat.epsF * 0.75 : mat.epsU * 0.55);
    else if (stage === 'necking') setEps(mat.behavior === 'brittle' ? mat.epsF * 0.92 : mat.epsU + (mat.epsF - mat.epsU) * 0.55);
    else setEps(mat.epsF);
  };

  const regimeInfo = REGIME_EXPLANATIONS[loadedState.regime];
  const isFractured = activeSpecimenState.regime === 'fracture' && !isUnloaded && eps >= mat.epsF * 0.99;

  // Specimen visual geometry (vertical ASTM dog-bone inside crossheads or horizontal precision rig)
  const stretchPx = Math.min(62, (activeSpecimenState.epsEng / Math.max(0.006, mat.epsF)) * 58);
  const uniformThinPx = Math.min(7.5, activeSpecimenState.lateralContractRatio * 24);
  const neckDipPx = activeSpecimenState.neckFactor * 8.5;
  const gTopY = 58;
  const gBotY = 178 + stretchPx;
  const gMidY = (gTopY + gBotY) / 2;
  const halfW = 19 - uniformThinPx;
  const neckHalfW = Math.max(5.5, halfW - neckDipPx);

  return (
    <div className="space-y-5">
      {/* Material Selector + Interactive Toggles Bar */}
      <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {langMode === 'en'
                ? 'Interactive Tensile Testing Machine & Stress-Strain Laboratory'
                : 'آزمایشگاه جامع کشش استاندارد و تحلیل عمیق نمودار تنش-کرنش (σ–ε)'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
 type="button"
 onClick={() => setZoomElastic((z) => !z)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition-colors ${
 zoomElastic
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
 }`}
 >
              {zoomElastic ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
              <span>
                {uiLang === 'fa'
                  ? zoomElastic
                    ? 'نمایش کل نمودار تا شکست'
                    : 'زوم ناحیه الاستیک و آفست ۰.۲٪'
                  : zoomElastic
                  ? 'Show Full Curve'
                  : 'Zoom Elastic & 0.2% Offset'}
              </span>
            </button>

            <button
 type="button"
 onClick={() => setIsUnloaded((u) => !u)}
 disabled={eps <= 0.0001}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-40 ${
 isUnloaded
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white border-amber-500 font-bold'
 : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-500'
 }`}
 >
              <ArrowDownUp className="w-3.5 h-3.5" />
              <span>
                {uiLang === 'fa'
                  ? isUnloaded
                    ? 'بارگذاری مجدد'
                    : 'شبیه‌سازی باربرداری (بازیابی الاستیک)'
                  : isUnloaded
                  ? 'Reload Specimen'
                  : 'Unload & Measure Plastic Set'}
              </span>
            </button>
          </div>
        </div>

        {/* Material Selection Strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(TENSILE_MATERIALS) as MaterialCurveId[]).map((id) => {
            const m = TENSILE_MATERIALS[id];
            const active = matId === id;
            return (
              <button
 key={id}
 type="button"
 onClick={() => handleSelectMaterial(id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
 active
 ? 'bg-teal-700 text-white'
 : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
 }`}
 >
                {uiLang === 'fa' ? m.nameFa : m.nameEn}
              </button>
            );
          })}
        </div>

        {/* Material Note & Curve Overlays */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-1 max-w-3xl">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {langMode === 'en' ? mat.descEn : mat.descFa}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold">
                {uiLang === 'fa' ? 'مدل پارامتریک آموزشی' : 'Parametric Educational Model'}
              </span>
              <span>{uiLang === 'fa' ? mat.referenceRangeNoteFa : mat.referenceRangeNoteEn}</span>
              {activeSpecimenState.isPostNeckingApprox && (
                <span className="text-amber-700 dark:text-amber-400 font-medium">
                  {uiLang === 'fa'
                    ? '· پس از گلویی‌شدن، منحنی تنش حقیقی تقریبی/نمایشی است (نیازمند اندازه‌گیری قطر لحظه‌ای و تصحیح بریجمن).'
                    : '· Post-necking true stress is an educational approximation (requires instantaneous diameter tracking + Bridgman correction).'}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-700 dark:text-slate-300">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showOffsetLine}
                onChange={(e) => setShowOffsetLine(e.target.checked)}
                className="accent-teal-700"
              />
              <span>{uiLang === 'fa' ? 'خط آفست ۰.۲٪' : '0.2% Offset'}</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showTrueCurve}
                onChange={(e) => setShowTrueCurve(e.target.checked)}
                className="accent-rose-600"
              />
              <span>{uiLang === 'fa' ? 'منحنی تنش واقعی' : 'True Stress Curve'}</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showToughnessArea}
                onChange={(e) => setShowToughnessArea(e.target.checked)}
                className="accent-amber-600"
              />
              <span>{uiLang === 'fa' ? 'هاشور تاب‌آوری و چقرمگی' : 'Resilience & Toughness'}</span>
            </label>
          </div>
        </div>
      </div>

      {/* Main Two-Zone Synchronized Stage: ASTM Tensile Machine + Precision Sigma-Epsilon Plot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Zone 1: Synchronized Tensile Specimen & Crosshead Rig (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="font-bold text-slate-800 dark:text-slate-100">
              {uiLang === 'fa' ? 'نمونه استاندارد ASTM تحت کشش محوری' : 'Live Tensile Specimen & Extensometer'}
            </span>
            <span dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-400 font-semibold">
              A/A₀ = {(activeSpecimenState.areaRatio * 100).toFixed(1)}%
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center py-2">
            <svg viewBox="0 0 260 285" className="w-full max-w-[280px] h-auto select-none">
              <defs>
                <marker id="ssArrUp" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" className="fill-amber-600 dark:fill-amber-400" />
                </marker>
                <linearGradient id="specMetal" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={matId === 'annealed_copper' ? '#007AFF' : matId === 'gray_cast_iron' ? '#475569' : '#0f766e'} stopOpacity="0.45" />
                  <stop offset="50%" stopColor={matId === 'annealed_copper' ? '#64B5FF' : matId === 'gray_cast_iron' ? '#94a3b8' : '#2dd4bf'} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={matId === 'annealed_copper' ? '#0066D6' : matId === 'gray_cast_iron' ? '#334155' : '#0f766e'} stopOpacity="0.5" />
                </linearGradient>
              </defs>

              {/* Fixed Upper Crosshead */}
              <rect x="64" y="10" width="112" height="18" rx="3" className="fill-slate-300 dark:fill-slate-700 stroke-slate-500" strokeWidth="1.5" />
              <rect x="92" y="28" width="56" height="24" rx="2" className="fill-slate-400 dark:fill-slate-600 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />

              {/* Undeformed ghost outline */}
              <rect
                x={120 - 19}
                y={gTopY}
                width="38"
                height="120"
                fill="none"
                strokeDasharray="4 3"
                className="stroke-slate-400/70 dark:stroke-slate-600"
                strokeWidth="1.2"
              />

              {/* Dog-bone Specimen Body (intact vs fractured) */}
              {!isFractured ? (
                <path
                  d={`
                    M ${120 - 25},52 L ${120 + 25},52
                    Q ${120 + 25},58 ${120 + halfW},${gTopY + 8}
                    Q ${120 + neckHalfW},${gMidY} ${120 + halfW},${gBotY - 8}
                    Q ${120 + 25},${gBotY} ${120 + 25},${gBotY + 6}
                    L ${120 - 25},${gBotY + 6}
                    Q ${120 - 25},${gBotY} ${120 - halfW},${gBotY - 8}
                    Q ${120 - neckHalfW},${gMidY} ${120 - halfW},${gTopY + 8}
                    Q ${120 - 25},58 ${120 - 25},52 Z
                  `}
                  fill="url(#specMetal)"
                  className={
                    activeSpecimenState.neckFactor > 0.15
                      ? 'stroke-rose-600 dark:stroke-rose-400'
                      : 'stroke-teal-700 dark:stroke-teal-400'
                  }
                  strokeWidth="2.2"
                />
              ) : (
                <>
                  {/* Upper half */}
                  <path
                    d={
                      mat.behavior === 'brittle'
                        ? `M ${120 - 25},52 L ${120 + 25},52 L ${120 + halfW},${gTopY + 8} L ${120 + halfW},${gMidY - 5} L ${120 - halfW},${gMidY - 5} L ${120 - halfW},${gTopY + 8} Z`
                        : `M ${120 - 25},52 L ${120 + 25},52 L ${120 + halfW},${gTopY + 8} Q ${120 + neckHalfW + 1},${gMidY - 10} ${120 + neckHalfW},${gMidY - 7} L ${120 + neckHalfW - 3},${gMidY - 2} L ${120 - neckHalfW + 3},${gMidY - 2} L ${120 - neckHalfW},${gMidY - 7} Q ${120 - neckHalfW - 1},${gMidY - 10} ${120 - halfW},${gTopY + 8} Z`
                    }
                    fill="url(#specMetal)"
                    className="stroke-rose-600 dark:stroke-rose-400"
                    strokeWidth="2"
                  />
                  {/* Lower half separated */}
                  <path
                    d={
                      mat.behavior === 'brittle'
                        ? `M ${120 - halfW},${gMidY + 6} L ${120 + halfW},${gMidY + 6} L ${120 + halfW},${gBotY - 6} L ${120 + 25},${gBotY + 6} L ${120 - 25},${gBotY + 6} L ${120 - halfW},${gBotY - 6} Z`
                        : `M ${120 - neckHalfW},${gMidY + 6} L ${120 - neckHalfW + 3},${gMidY + 11} L ${120 + neckHalfW - 3},${gMidY + 11} L ${120 + neckHalfW},${gMidY + 6} Q ${120 + halfW},${gBotY - 14} ${120 + halfW},${gBotY - 6} L ${120 + 25},${gBotY + 6} L ${120 - 25},${gBotY + 6} L ${120 - halfW},${gBotY - 6} Q ${120 - halfW},${gBotY - 14} ${120 - neckHalfW},${gMidY + 6} Z`
                    }
                    fill="url(#specMetal)"
                    className="stroke-rose-600 dark:stroke-rose-400"
                    strokeWidth="2"
                  />
                  <text x="198" y={gMidY + 3} className="fill-rose-600 dark:fill-rose-400 text-[10px] font-bold">
                    {mat.behavior === 'brittle'
                      ? uiLang === 'fa'
                        ? 'شکست تخت (ترد)'
                        : 'Flat Cleavage'
                      : uiLang === 'fa'
                      ? 'فنجان و مخروط ۴۵°'
                      : 'Cup & Cone 45°'}
                  </text>
                </>
              )}

              {/* Gauge length marks & Extensometer jaws */}
              <line x1={120 - halfW - 14} y1={gTopY + 10} x2={120 + halfW + 4} y2={gTopY + 10} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.5" strokeDasharray="3 2" />
              <line x1={120 - halfW - 14} y1={gBotY - 10} x2={120 + halfW + 4} y2={gBotY - 10} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.5" strokeDasharray="3 2" />
              <line x1="66" y1={gTopY + 10} x2="66" y2={gBotY - 10} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.5" />
              <text x="58" y={gMidY + 3} textAnchor="end" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[10px] font-bold">
                L₀+ΔL
              </text>

              {/* Moving Bottom Grip + Pulling Force Vector */}
              <rect x="92" y={gBotY + 6} width="56" height="22" rx="2" className="fill-slate-400 dark:fill-slate-600 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
              <line
                x1="120"
                y1={gBotY + 28}
                x2="120"
                y2={Math.min(276, gBotY + 52)}
                className="stroke-amber-600 dark:stroke-amber-400"
                strokeWidth="3"
                markerEnd="url(#ssArrUp)"
              />
              <text x="134" y={Math.min(274, gBotY + 48)} className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                σ = {activeSigma.toFixed(0)} MPa
              </text>

              {/* Necking Indicator */}
              {activeSpecimenState.neckFactor > 0.08 && !isFractured && (
                <text x="184" y={gMidY + 3} className="fill-rose-600 dark:fill-rose-400 text-[10px] font-bold">
                  ← {uiLang === 'fa' ? 'گلویی‌شدن' : 'Necking'}
                </text>
              )}
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-center text-[11px]">
            <div className="bg-slate-50 dark:bg-[#0B1722] rounded-lg p-2">
              <div className="text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'کرنش کل ε' : 'Total Strain ε'}</div>
              <div dir="ltr" className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                {(activeEps * 100).toFixed(2)}%
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#0B1722] rounded-lg p-2">
              <div className="text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'بازیابی الاستیک ε_e' : 'Elastic ε_e'}</div>
              <div dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                {(loadedState.elasticStrain * 100).toFixed(3)}%
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#0B1722] rounded-lg p-2">
              <div className="text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'مانده پلاستیک ε_p' : 'Plastic Set ε_p'}</div>
              <div dir="ltr" className="font-mono-tabular font-bold text-amber-600 dark:text-amber-400">
                {(loadedState.plasticStrain * 100).toFixed(2)}%
              </div>
            </div>
          </div>
        </div>

        {/* Zone 2: Precision Interactive Sigma-Epsilon Diagram (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {uiLang === 'fa'
                ? zoomElastic
                  ? 'نمودار بزرگ‌نمایی‌شده (ناحیه الاستیک و تعیین تسلیم ۰.۲٪)'
                  : 'نمودار کامل تنش مهندسی و واقعی بر حسب کرنش (σ–ε)'
                : zoomElastic
                ? 'Zoomed Elastic Slope E & 0.2% Offset Yield Construction'
                : 'Engineering & True Stress–Strain Diagram (σ vs ε)'}
            </span>
            <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60">
              {uiLang === 'fa' ? regimeInfo.badgeFa : regimeInfo.badgeEn}
            </span>
          </div>

          <svg viewBox="0 0 450 272" className="w-full h-auto select-none">
            {/* Coordinate grid */}
            {[0.25, 0.5, 0.75, 1].map((frac) => {
              const gx = PX0 + frac * (PX1 - PX0);
              const gy = PY0 - frac * (PY0 - PY1);
              return (
                <g key={frac}>
                  <line x1={gx} y1={PY1} x2={gx} y2={PY0} className="stroke-slate-200/70 dark:stroke-slate-800" strokeWidth="1" />
                  <line x1={PX0} y1={gy} x2={PX1} y2={gy} className="stroke-slate-200/70 dark:stroke-slate-800" strokeWidth="1" />
                  <text x={gx} y={PY0 + 14} textAnchor="middle" className="fill-slate-400 font-mono-tabular text-[9px]">
                    {(frac * xMaxPlot * 100).toFixed(zoomElastic ? 2 : 0)}%
                  </text>
                  <text x={PX0 - 6} y={gy + 3} textAnchor="end" className="fill-slate-400 font-mono-tabular text-[9px]">
                    {Math.round(frac * yMaxPlot)}
                  </text>
                </g>
              );
            })}

            {/* Shaded Toughness & Resilience Areas */}
            {showToughnessArea && (
              <>
                <polygon points={toughnessPoly} className="fill-amber-500/12 dark:fill-amber-400/10" />
                <polygon points={resiliencePoly} className="fill-teal-600/28 dark:fill-teal-400/25" />
              </>
            )}

            {/* Axes */}
            <line x1={PX0} y1={PY0} x2={PX1 + 10} y2={PY0} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
            <line x1={PX0} y1={PY0} x2={PX0} y2={PY1 - 10} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
            <text x={PX0 - 8} y={PY1 - 12} textAnchor="end" className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[11px] font-bold">
              σ (MPa)
            </text>
            <text x={PX1 + 12} y={PY0 + 16} textAnchor="end" className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[11px] font-bold">
              ε (%)
            </text>

            {/* 0.2% Offset Parallel Line */}
            {showOffsetLine && offsetLineCoords && mat.behavior !== 'brittle' && (
              <>
                <line
                  x1={offsetLineCoords.x1}
                  y1={offsetLineCoords.y1}
                  x2={offsetLineCoords.x2}
                  y2={offsetLineCoords.y2}
                  strokeDasharray="4 3"
                  className="stroke-amber-600 dark:stroke-amber-400"
                  strokeWidth="1.6"
                />
                {zoomElastic && (
                  <text x={offsetLineCoords.x1 + 4} y={PY0 - 8} className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[9px] font-bold">
                    0.2% offset
                  </text>
                )}
              </>
            )}

            {/* True Stress Curve Overlay */}
            {showTrueCurve && mat.behavior !== 'brittle' && (
              <path
                d={truePath}
                fill="none"
                strokeDasharray="6 3"
                className="stroke-rose-500/80 dark:stroke-rose-400/80"
                strokeWidth="2"
              />
            )}

            {/* Engineering Stress Curve */}
            <path
              d={engPath}
              fill="none"
              className="stroke-teal-700 dark:stroke-teal-400"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Elastic Unloading Slope Line (parallel to E) */}
            {isUnloaded && loadedState.epsEng <= xMaxPlot && (
              <>
                <line
                  x1={mapX(loadedState.epsEng)}
                  y1={mapY(loadedState.sigmaEng_MPa)}
                  x2={mapX(loadedState.plasticStrain)}
                  y2={mapY(0)}
                  strokeDasharray="5 3"
                  className="stroke-amber-500"
                  strokeWidth="2.2"
                />
                {unloadProg > 0.9 && (
                  <circle cx={mapX(loadedState.plasticStrain)} cy={mapY(0)} r="4.5" className="fill-amber-500 stroke-white" strokeWidth="1.5" />
                )}
              </>
            )}

            {/* Key Material Threshold Markers */}
            {keyMarkers.map((mk) => {
              const cx = mapX(mk.eps);
              const cy = mapY(mk.sig);
              return (
                <g key={mk.id}>
                  <circle cx={cx} cy={cy} r="3.6" fill={mk.color} className="stroke-white dark:stroke-slate-900" strokeWidth="1.2" />
                  <text x={cx + 4} y={Math.max(PY1 + 8, cy - 6)} fill={mk.color} className="font-mono-tabular text-[9.5px] font-bold">
                    {mk.label.replace('_', '')}
                  </text>
                </g>
              );
            })}

            {/* Live Active Cursor */}
            {activeEps <= xMaxPlot && (
              <>
                <line
                  x1={mapX(activeEps)}
                  y1={mapY(activeSigma)}
                  x2={mapX(activeEps)}
                  y2={PY0}
                  strokeDasharray="3 3"
                  className="stroke-slate-400"
                  strokeWidth="1.2"
                />
                <line
                  x1={PX0}
                  y1={mapY(activeSigma)}
                  x2={mapX(activeEps)}
                  y2={mapY(activeSigma)}
                  strokeDasharray="3 3"
                  className="stroke-slate-400"
                  strokeWidth="1.2"
                />
                <circle
                  cx={mapX(activeEps)}
                  cy={mapY(activeSigma)}
                  r="6"
                  className="fill-amber-500 stroke-white dark:stroke-slate-900"
                  strokeWidth="2"
                />
              </>
            )}

            {/* Legend */}
            <g transform="translate(270, 22)">
              <line x1="0" y1="6" x2="18" y2="6" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.8" />
              <text x="24" y="9" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-semibold">
                {uiLang === 'fa' ? 'تنش مهندسی (P/A₀)' : 'Engineering σ'}
              </text>
              {showTrueCurve && mat.behavior !== 'brittle' && (
                <>
                  <line x1="0" y1="20" x2="18" y2="20" strokeDasharray="4 2" className="stroke-rose-500" strokeWidth="2" />
                  <text x="24" y="23" className="fill-rose-600 dark:fill-rose-400 text-[9.5px] font-semibold">
                    {uiLang === 'fa' ? 'تنش واقعی (P/A)' : 'True σ_true'}
                  </text>
                </>
              )}
            </g>
          </svg>

          {/* Scrubbable Strain Timeline + Step-to-Regime Jump Buttons */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
 type="button"
 onClick={() => {
 if (!isPlaying && eps >= mat.epsF * 0.98) setEps(0);
 setIsPlaying((p) => !p);
 }}
 className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white flex items-center gap-1.5 cursor-pointer"
 >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? (uiLang === 'fa' ? 'توقف' : 'Pause') : uiLang === 'fa' ? 'پخش آزمایش کشش' : 'Run Test'}</span>
              </button>

              <button
 type="button"
 onClick={() => {
 setIsPlaying(false);
 setIsUnloaded(false);
 setUnloadProg(0);
 setEps(0);
 }}
 className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 cursor-pointer"
 title={uiLang === 'fa' ? 'بازگشت به صفر' : 'Reset'}
 >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <input
                type="range"
                min={0}
                max={mat.epsF}
                step={mat.epsF / 250}
                value={eps}
                onChange={(e) => {
                  setIsPlaying(false);
                  setIsUnloaded(false);
                  setUnloadProg(0);
                  setEps(parseFloat(e.target.value));
                }}
                aria-label="Applied tensile strain"
                className="flex-1 accent-teal-700 h-1.5 cursor-pointer"
              />

              <span dir="ltr" className="font-mono-tabular text-xs font-bold text-slate-800 dark:text-slate-100 w-16 text-end">
                {(eps * 100).toFixed(2)}%
              </span>
            </div>

            {/* Regime Stage Quick-Jump Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'elastic', fa: '۱. الاستیک خطی', en: '1. Elastic' },
                  { id: 'yield', fa: '۲. تسلیم / آفست ۰.۲٪', en: '2. Yield' },
                  { id: 'hardening', fa: '۳. سخت‌شدگی کرنشی', en: '3. Hardening' },
                  { id: 'necking', fa: '۴. گلویی‌شدن (UTS)', en: '4. Necking' },
                  { id: 'fracture', fa: '۵. گسیختگی', en: '5. Fracture' },
                ] as { id: CurveRegimeId; fa: string; en: string }[]
              ).map((st) => (
                <button
 key={st.id}
 type="button"
 onClick={() => jumpToStage(st.id)}
 className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
 loadedState.regime === st.id
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold'
 : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? st.fa : st.en}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Engineering Readouts + Synchronized Regime Pedagogy Card */}
      {!compact && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
              <Layers className="w-4 h-4" />
              <span>{uiLang === 'fa' ? regimeInfo.titleFa : regimeInfo.titleEn}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <RichMathText text={langMode === 'en' ? regimeInfo.descEn : regimeInfo.descFa} />
            </p>
            {langMode === 'bi' && (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-2" dir="ltr">
                <RichMathText text={regimeInfo.descEn} />
              </p>
            )}
            <div dir="ltr" className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 flex justify-center text-teal-800 dark:text-teal-300 overflow-x-auto">
              <TextbookMath expr={regimeInfo.eq} displayMode size="sm" />
            </div>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-3 gap-3 content-start">
            <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500">{uiLang === 'fa' ? 'تنش مهندسی σ_eng' : 'Eng. Stress σ_eng'}</div>
              <div dir="ltr" className="text-base font-bold font-mono-tabular text-teal-700 dark:text-teal-300 mt-0.5">
                {activeSigma.toFixed(1)} MPa
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500">{uiLang === 'fa' ? 'تنش واقعی σ_true' : 'True Stress σ_true'}</div>
              <div dir="ltr" className="text-base font-bold font-mono-tabular text-rose-600 dark:text-rose-400 mt-0.5">
                {(isUnloaded ? activeSigma : loadedState.sigmaTrue_MPa).toFixed(1)} MPa
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500">{uiLang === 'fa' ? 'مدول یانگ E' : "Young's E"}</div>
              <div dir="ltr" className="text-base font-bold font-mono-tabular text-slate-900 dark:text-white mt-0.5">
                {mat.E_GPa} GPa
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500">{uiLang === 'fa' ? 'مقاومت تسلیم σ_Y' : 'Yield σ_Y'}</div>
              <div dir="ltr" className="text-base font-bold font-mono-tabular text-amber-600 dark:text-amber-400 mt-0.5">
                {mat.sigmaY_MPa} MPa
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500">{uiLang === 'fa' ? 'مدول تاب‌آوری u_r' : 'Resilience u_r'}</div>
              <div dir="ltr" className="text-base font-bold font-mono-tabular text-teal-700 dark:text-teal-300 mt-0.5">
                {energies.resilience_kJ_m3.toFixed(1)} kJ/m³
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <div className="text-[11px] text-slate-500">{uiLang === 'fa' ? 'مدول چقرمگی u_T' : 'Toughness u_T'}</div>
              <div dir="ltr" className="text-base font-bold font-mono-tabular text-amber-600 dark:text-amber-400 mt-0.5">
                {energies.toughness_MJ_m3.toFixed(1)} MJ/m³
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
