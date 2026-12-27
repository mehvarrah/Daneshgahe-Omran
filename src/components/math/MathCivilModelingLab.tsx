import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Layers,
  RotateCcw,
  Ruler,
  Sigma,
  SlidersHorizontal,
  Waves,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath } from '../lesson/TextbookMath';
import {
  solveBeamModeling,
  solveChannelModeling,
  solveConsolidationModeling,
  type CivilModelingTabId,
} from '../../lib/math/math_civil_modeling_engine';

export type MathCivilModelingLabTab = CivilModelingTabId;

interface MathCivilModelingLabProps {
  langMode: LangMode;
  defaultTab?: MathCivilModelingLabTab;
}

export const MathCivilModelingLab: React.FC<MathCivilModelingLabProps> = ({
  langMode,
  defaultTab = 'beam_modeling',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [tab, setTab] = useState<MathCivilModelingLabTab>(defaultTab);
  const [showEqs, setShowEqs] = useState<boolean>(false);

  // Tab 1: Euler-Bernoulli Beam inputs (SI)
  const [spanL, setSpanL] = useState<number>(6.0);
  const [loadW, setLoadW] = useState<number>(20.0);
  const [rigidityEI, setRigidityEI] = useState<number>(25.0);
  const [beamMeshN, setBeamMeshN] = useState<number>(8);

  // Tab 2: Trapezoidal Open Channel inputs (SI)
  const [dischargeQ, setDischargeQ] = useState<number>(18.0);
  const [bedWidthB, setBedWidthB] = useState<number>(4.0);
  const [sideSlopeZ, setSideSlopeZ] = useState<number>(1.5);
  const [bedSlopeS0, setBedSlopeS0] = useState<number>(0.0015);
  const [manningN, setManningN] = useState<number>(0.015);

  // Tab 3: 1D Terzaghi Clay Consolidation inputs (SI)
  const [surchargeU0, setSurchargeU0] = useState<number>(120);
  const [drainageHdr, setDrainageHdr] = useState<number>(4.0);
  const [coeffCv, setCoeffCv] = useState<number>(2.5);
  const [timeYr, setTimeYr] = useState<number>(1.5);
  const [meshNz, setMeshNz] = useState<number>(12);

  const beamRes = useMemo(
    () =>
      solveBeamModeling({
        spanL,
        loadW,
        rigidityEI,
        meshN: beamMeshN,
      }),
    [spanL, loadW, rigidityEI, beamMeshN]
  );

  const channelRes = useMemo(
    () =>
      solveChannelModeling({
        dischargeQ,
        bedWidthB,
        sideSlopeZ,
        bedSlopeS0,
        manningN,
      }),
    [dischargeQ, bedWidthB, sideSlopeZ, bedSlopeS0, manningN]
  );

  const consRes = useMemo(
    () =>
      solveConsolidationModeling({
        surchargeU0,
        drainageHdr,
        coeffCv,
        timeYr,
        meshNz,
      }),
    [surchargeU0, drainageHdr, coeffCv, timeYr, meshNz]
  );

  const handleReset = () => {
    if (tab === 'beam_modeling') {
      setSpanL(6.0);
      setLoadW(20.0);
      setRigidityEI(25.0);
      setBeamMeshN(8);
    } else if (tab === 'channel_modeling') {
      setDischargeQ(18.0);
      setBedWidthB(4.0);
      setSideSlopeZ(1.5);
      setBedSlopeS0(0.0015);
      setManningN(0.015);
    } else {
      setSurchargeU0(120);
      setDrainageHdr(4.0);
      setCoeffCv(2.5);
      setTimeYr(1.5);
      setMeshNz(12);
    }
  };

  // Pipeline steps per selected engineering system
  const pipelineStages = useMemo(() => {
    if (tab === 'beam_modeling') {
      return [
        {
          step: '01',
          titleFa: 'فیزیک و فرض‌ها',
          titleEn: 'Physics & Assumptions',
          descFa: 'تیر الاستیک خطی لاغر، تکیه‌گاه ساده ($y=0$)',
          descEn: 'Slender linear-elastic beam, simple supports ($y=0$)',
        },
        {
          step: '02',
          titleFa: 'معادله حاکم (BVP)',
          titleEn: 'Governing BVP',
          descFa: 'ODE مرتبه ۴: $EI\\,y^{(4)}=w$ و $M(x)=\\frac{w}{2}x(L-x)$',
          descEn: '4th-order ODE $EI\\,y^{(4)}=w$ with $M(x)=\\frac{w}{2}x(L-x)$',
        },
        {
          step: '03',
          titleFa: 'تحلیلی در برابر عددی',
          titleEn: 'Exact vs. Numerical',
          descFa: `خطای FDM ($N=${beamMeshN}$): ${beamRes.fdmRelErrorPct.toFixed(2)}% | ریتز: ${beamRes.ritzRelErrorPct.toFixed(2)}%`,
          descEn: `FDM error ($N=${beamMeshN}$): ${beamRes.fdmRelErrorPct.toFixed(2)}% | Ritz: ${beamRes.ritzRelErrorPct.toFixed(2)}%`,
        },
        {
          step: '04',
          titleFa: 'کنترل ابعادی SI',
          titleEn: 'SI Unit Audit',
          descFa: '[kN/m · m⁴ / (kN·m²)] = m ✓',
          descEn: '[kN/m · m⁴ / (kN·m²)] = m ✓',
        },
      ];
    }
    if (tab === 'channel_modeling') {
      return [
        {
          step: '01',
          titleFa: 'فیزیک و فرض‌ها',
          titleEn: 'Physics & Assumptions',
          descFa: 'جریان یکنواخت ماندگار در کانال ذوزنقه‌ای باز',
          descEn: 'Steady uniform free-surface trapezoidal flow',
        },
        {
          step: '02',
          titleFa: 'معادله غیرخطی حاکم',
          titleEn: 'Nonlinear Equation',
          descFa: 'مانینگ: $F(y)=\\frac{1}{n}A(y)R(y)^{2/3}S_0^{1/2}-Q=0$',
          descEn: 'Manning: $F(y)=\\frac{1}{n}A(y)R(y)^{2/3}S_0^{1/2}-Q=0$',
        },
        {
          step: '03',
          titleFa: 'ریشه‌یابی نیوتن–رافسون',
          titleEn: 'Newton-Raphson Solve',
          descFa: `همگرایی در ${channelRes.iterations.length} تکرار با دقت نسبی < 10⁻⁷`,
          descEn: `Converged in ${channelRes.iterations.length} iterations (< 10⁻⁷ rel. tol)`,
        },
        {
          step: '04',
          titleFa: 'تحلیل ابعادی و فرود',
          titleEn: 'Dimensional & Froude',
          descFa: `Fr = ${channelRes.froudeFr.toFixed(2)} (بی‌بعد ✓) · مدل 1:25`,
          descEn: `Fr = ${channelRes.froudeFr.toFixed(2)} (dimensionless ✓) · 1:25 scale`,
        },
      ];
    }
    return [
      {
        step: '01',
        titleFa: 'فیزیک و فرض‌ها',
        titleEn: 'Physics & Assumptions',
        descFa: 'لایه رس اشباع دوطرف‌زهکش ($H=2H_{dr}$)، جریان قائم',
        descEn: 'Double-drained saturated clay ($H=2H_{dr}$), 1D flow',
      },
      {
        step: '02',
        titleFa: 'معادله حاکم (PDE)',
        titleEn: 'Governing PDE',
        descFa: 'انتشار ترزاقی: $\\partial u/\\partial t = c_v\\,\\partial^2 u/\\partial z^2$',
        descEn: 'Terzaghi diffusion: $\\partial u/\\partial t = c_v\\,\\partial^2 u/\\partial z^2$',
      },
      {
        step: '03',
        titleFa: 'فوریه در برابر کرانک–نیکلسون',
        titleEn: 'Fourier vs. Crank-Nicolson',
        descFa: `حداکثر اختلاف پروفیل: ${consRes.maxProfileErrorKpa.toFixed(2)} kPa`,
        descEn: `Max profile discrepancy: ${consRes.maxProfileErrorKpa.toFixed(2)} kPa`,
      },
      {
        step: '04',
        titleFa: 'کنترل ابعادی SI',
        titleEn: 'SI Unit Audit',
        descFa: `Tv = cv·t / Hdr² = ${consRes.timeFactorTv.toFixed(3)} (بی‌بعد ✓)`,
        descEn: `Tv = cv·t / Hdr² = ${consRes.timeFactorTv.toFixed(3)} (dimensionless ✓)`,
      },
    ];
  }, [tab, beamMeshN, beamRes, channelRes, consRes]);

  // SVG Paths for Tab 1 (Beam Deflection & Moment)
  const beamSvg = useMemo(() => {
    const w = 400;
    const h = 235;
    const padL = 46;
    const padR = 18;
    const padT = 22;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxY = Math.max(1e-3, beamRes.maxDeflectionExactMm, beamRes.maxDeflectionNumMm, beamRes.maxDeflectionRitzMm) * 1.15;
    const toX = (x: number) => padL + (x / beamRes.input.spanL) * plotW;
    const toY = (mm: number) => padT + (mm / maxY) * plotH;

    // Smooth analytical curve (48 samples)
    const exactSamples: string[] = [];
    const ritzSamples: string[] = [];
    const eiKnm2 = beamRes.input.rigidityEI * 1000;
    const L = beamRes.input.spanL;
    const wLoad = beamRes.input.loadW;
    const ritzAmpMm = ((4 * wLoad * Math.pow(L, 4)) / (Math.pow(Math.PI, 5) * eiKnm2)) * 1000;
    for (let i = 0; i <= 48; i++) {
      const x = (L * i) / 48;
      const yExMm = ((wLoad * x * (Math.pow(L, 3) - 2 * L * x * x + Math.pow(x, 3))) / (24 * eiKnm2)) * 1000;
      const yRzMm = ritzAmpMm * Math.sin((Math.PI * x) / L);
      exactSamples.push(`${toX(x).toFixed(1)},${toY(yExMm).toFixed(1)}`);
      ritzSamples.push(`${toX(x).toFixed(1)},${toY(yRzMm).toFixed(1)}`);
    }
    const fdmPoly = beamRes.points.map((p) => `${toX(p.x).toFixed(1)},${toY(p.yNumMm).toFixed(1)}`).join(' ');

    // Moment diagram SVG (compact 400x120)
    const mh = 120;
    const mPadT = 18;
    const mPadB = 26;
    const mPlotH = mh - mPadT - mPadB;
    const maxM = Math.max(1, beamRes.maxMomentKnm) * 1.15;
    const toMY = (m: number) => mPadT + (m / maxM) * mPlotH;
    const mSamples: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const x = (L * i) / 40;
      const mVal = 0.5 * wLoad * x * (L - x);
      mSamples.push(`${toX(x).toFixed(1)},${toMY(mVal).toFixed(1)}`);
    }
    const mArea = `${toX(0).toFixed(1)},${mPadT} ${mSamples.join(' ')} ${toX(L).toFixed(1)},${mPadT}`;

    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      maxY,
      toX,
      toY,
      exactPoly: exactSamples.join(' '),
      ritzPoly: ritzSamples.join(' '),
      fdmPoly,
      mh,
      mPadT,
      mPadB,
      mArea,
      mLine: mSamples.join(' '),
    };
  }, [beamRes]);

  // SVG Geometry for Tab 2 (Trapezoidal Cross Section)
  const channelSvg = useMemo(() => {
    const w = 390;
    const h = 230;
    const maxDepth = Math.max(channelRes.normalDepthY, channelRes.criticalDepthYc, 1.0) * 1.35;
    const maxTopWidth = channelRes.input.bedWidthB + 2 * channelRes.input.sideSlopeZ * maxDepth;
    const padX = 42;
    const padTop = 26;
    const padBot = 36;
    const scaleX = (w - 2 * padX) / Math.max(2, maxTopWidth);
    const scaleY = (h - padTop - padBot) / Math.max(1, maxDepth);
    const scale = Math.min(scaleX, scaleY);
    const cx = w / 2;
    const bedY = h - padBot;

    const halfB = (channelRes.input.bedWidthB / 2) * scale;
    const bankTopY = bedY - maxDepth * scale;
    const bankHalfTop = halfB + channelRes.input.sideSlopeZ * maxDepth * scale;

    const waterY = bedY - channelRes.normalDepthY * scale;
    const waterHalfTop = halfB + channelRes.input.sideSlopeZ * channelRes.normalDepthY * scale;

    const critY = bedY - channelRes.criticalDepthYc * scale;
    const critHalfTop = halfB + channelRes.input.sideSlopeZ * channelRes.criticalDepthYc * scale;

    const channelOutline = `${(cx - bankHalfTop).toFixed(1)},${bankTopY.toFixed(1)} ${(cx - halfB).toFixed(1)},${bedY.toFixed(1)} ${(cx + halfB).toFixed(1)},${bedY.toFixed(1)} ${(cx + bankHalfTop).toFixed(1)},${bankTopY.toFixed(1)}`;
    const waterPolygon = `${(cx - waterHalfTop).toFixed(1)},${waterY.toFixed(1)} ${(cx - halfB).toFixed(1)},${bedY.toFixed(1)} ${(cx + halfB).toFixed(1)},${bedY.toFixed(1)} ${(cx + waterHalfTop).toFixed(1)},${waterY.toFixed(1)}`;

    return {
      w,
      h,
      cx,
      bedY,
      bankTopY,
      halfB,
      bankHalfTop,
      waterY,
      waterHalfTop,
      critY,
      critHalfTop,
      channelOutline,
      waterPolygon,
    };
  }, [channelRes]);

  // SVG Geometry for Tab 3 (Terzaghi Isochrone & U(Tv) Curve)
  const consSvg = useMemo(() => {
    // Left chart: Depth z (vertical downward) vs Excess Pore Pressure u(z,t) (horizontal)
    const w = 360;
    const h = 250;
    const padL = 48;
    const padR = 20;
    const padT = 26;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const uMax = Math.max(10, consRes.input.surchargeU0);
    const H = consRes.totalThicknessH;
    const toUX = (u: number) => padL + (u / uMax) * plotW;
    const toZY = (z: number) => padT + (z / H) * plotH;

    const exactLine = consRes.profile
      .map((p) => `${toUX(p.uExactKpa).toFixed(1)},${toZY(p.z).toFixed(1)}`)
      .join(' ');
    const numLine = consRes.profile
      .map((p) => `${toUX(p.uNumKpa).toFixed(1)},${toZY(p.z).toFixed(1)}`)
      .join(' ');
    const fillArea = `${toUX(0).toFixed(1)},${toZY(0).toFixed(1)} ${exactLine} ${toUX(0).toFixed(1)},${toZY(H).toFixed(1)}`;

    // Right chart: U(%) vs Tv in [0, 2.0]
    const uw = 300;
    const uh = 250;
    const uPadL = 42;
    const uPadR = 16;
    const uPadT = 26;
    const uPadB = 34;
    const uPlotW = uw - uPadL - uPadR;
    const uPlotH = uh - uPadT - uPadB;
    const toTvX = (tv: number) => uPadL + (Math.min(2.0, tv) / 2.0) * uPlotW;
    const toUPctY = (uPct: number) => uh - uPadB - (uPct / 100) * uPlotH;
    const uCurveLine = consRes.uCurvePoints
      .map((p) => `${toTvX(p.tv).toFixed(1)},${toUPctY(p.uPct).toFixed(1)}`)
      .join(' ');

    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      uMax,
      H,
      toUX,
      toZY,
      exactLine,
      numLine,
      fillArea,
      uw,
      uh,
      uPadL,
      uPadR,
      uPadT,
      uPadB,
      toTvX,
      toUPctY,
      uCurveLine,
    };
  }, [consRes]);

  return (
    <section
      aria-label={t('آزمایشگاه مجازی ۱۵: مدل‌سازی ریاضی مهندسی عمران', 'Virtual Lab 15: Civil Mathematical Modeling')}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] overflow-hidden shadow-sm"
    >
      {/* Header */}
      <div className="bg-gradient-to-l from-[#173B59] via-[#1C496D] to-[#0F2A40] px-5 py-4 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#64B5FF]">
            <Layers className="w-4 h-4" />
            <span>{t('آزمایشگاه مجازی ۱۵ · مسیر K (پل جامع به ۱۱ دانشکده عمران)', 'Virtual Lab 15 · Track K (Unified Bridge to All 11 Civil Faculties)')}</span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
            {t('آزمایشگاه مدل‌سازی عمران: تبدیل مسئله واقعی به مدل ریاضی، حل و کنترل ابعادی', 'Civil Mathematical Modeling Lab: Physical System → Equation → Exact vs. Numerical → SI Check')}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
 type="button"
 onClick={() => setShowEqs((v) => !v)}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition-colors"
 >
            <Sigma className="w-3.5 h-3.5 text-[#64B5FF]" />
            <span>{showEqs ? t('بستن معادلات', 'Hide Equations') : t('معادلات و کنترل SI', 'Equations & SI Audit')}</span>
          </button>
          <button
 type="button"
 onClick={handleReset}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition-colors"
 >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('بازنشانی', 'Reset')}</span>
          </button>
        </div>
      </div>

      {/* System Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0B1722] px-4 pt-3 flex flex-wrap gap-2">
        {[
          {
            id: 'beam_modeling' as const,
            icon: Ruler,
            fa: '۱. تیر اویلر–برنولی (ODE / FDM)',
            en: '1. Euler-Bernoulli Beam (ODE / FDM)',
          },
          {
            id: 'channel_modeling' as const,
            icon: Waves,
            fa: '۲. کانال باز مانینگ (نیوتن / فرود)',
            en: '2. Open Channel Manning (Newton / Froude)',
          },
          {
            id: 'consolidation_modeling' as const,
            icon: Layers,
            fa: '۳. تحکیم رس ترزاقی (PDE / کرانک–نیکلسون)',
            en: '3. Terzaghi Clay PDE (Fourier / Crank-Nicolson)',
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
 key={item.id}
 type="button"
 onClick={() => setTab(item.id)}
 className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-t-xl border-x border-t transition-colors ${
 active
 ? 'bg-white dark:bg-[#122333] text-[#173B59] dark:text-[#64B5FF] border-slate-200 dark:border-slate-700 -mb-px'
 : 'bg-transparent text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
 }`}
 >
              <Icon className="w-3.5 h-3.5" />
              <span>{uiLang === 'fa' ? item.fa : item.en}</span>
            </button>
          );
        })}
      </div>

      <div className="p-5 space-y-5">
        {/* 4-Stage Mathematical Modeling Pipeline Ribbon */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {pipelineStages.map((stage) => (
            <div
              key={stage.step}
              className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {uiLang === 'fa' ? stage.titleFa : stage.titleEn}
                </span>
                <span className="text-[10px] font-mono-tabular px-1.5 py-0.5 rounded bg-[#173B59]/10 dark:bg-[#64B5FF]/15 text-[#173B59] dark:text-[#64B5FF] font-bold">
                  {stage.step}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-mono-tabular">
                {uiLang === 'fa' ? stage.descFa : stage.descEn}
              </p>
            </div>
          ))}
        </div>

        {/* Expandable Equations & SI Dimensional Verification Drawer */}
        {showEqs && (
          <div className="rounded-xl border border-teal-200 dark:border-teal-900/60 bg-teal-50/40 dark:bg-teal-950/20 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-teal-900 dark:text-teal-300">
              <CheckCircle2 className="w-4 h-4" />
              <span>{t('معادلات حاکم و کنترل سازگاری ابعادی SI', 'Governing Equations & SI Dimensional Consistency')}</span>
            </div>
            {tab === 'beam_modeling' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 text-center overflow-x-auto">
                  <TextbookMath expr="EI\frac{d^4 y}{dx^4} = w \implies \delta_{\text{exact}} = \frac{5\,w\,L^4}{384\,EI}" displayMode size="sm" />
                </div>
                <div className="rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 text-center overflow-x-auto">
                  <TextbookMath expr="\frac{y_{i-1}-2y_i+y_{i+1}}{h^2} = -\frac{M(x_i)}{EI}, \quad \left[\frac{wL^4}{EI}\right] = \frac{\text{kN/m}\cdot\text{m}^4}{\text{kN}\cdot\text{m}^2} = \text{m}" displayMode size="sm" />
                </div>
              </div>
            )}
            {tab === 'channel_modeling' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 text-center overflow-x-auto">
                  <TextbookMath expr="Q = \frac{1}{n} A(y)\,R(y)^{2/3} S_0^{1/2}, \qquad y_{k+1} = y_k - \frac{F(y_k)}{F'(y_k)}" displayMode size="sm" />
                </div>
                <div className="rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 text-center overflow-x-auto">
                  <TextbookMath expr="\text{Fr} = \frac{V}{\sqrt{g\,A/T}}, \qquad Q_{m,1:25} = Q_p \cdot (1/25)^{5/2} = \frac{Q_p}{3125}" displayMode size="sm" />
                </div>
              </div>
            )}
            {tab === 'consolidation_modeling' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 text-center overflow-x-auto">
                  <TextbookMath expr="\frac{\partial u}{\partial t} = c_v \frac{\partial^2 u}{\partial z^2}, \qquad T_v = \frac{c_v\,t}{H_{dr}^2} \;(\text{dimensionless})" displayMode size="sm" />
                </div>
                <div className="rounded-lg bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 text-center overflow-x-auto">
                  <TextbookMath expr="u(z,t) = \sum_{m=0}^{\infty}\frac{4u_0}{(2m+1)\pi}\sin\!\left(\frac{(2m+1)\pi z}{2H_{dr}}\right)e^{-M^2 T_v}" displayMode size="sm" />
                </div>
              </div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 1: EULER-BERNOULLI BEAM MODELING                            */}
        {/* =============================================================== */}
        {tab === 'beam_modeling' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Controls */}
            <div className="lg:col-span-5 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                <SlidersHorizontal className="w-4 h-4" />
                <span>{t('پارامترهای فیزیکی تیر و گسسته‌سازی عددی (SI)', 'Physical Beam & Numerical Mesh Parameters (SI)')}</span>
              </div>

              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('دهانه تیر L', 'Beam Span L')}</span>
                    <span dir="ltr" className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{spanL.toFixed(1)} m</span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={12}
                    step={0.5}
                    value={spanL}
                    onChange={(e) => setSpanL(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('بار گسترده یکنواخت w', 'Uniform Load w')}</span>
                    <span dir="ltr" className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{loadW.toFixed(0)} kN/m</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={60}
                    step={1}
                    value={loadW}
                    onChange={(e) => setLoadW(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('سختی خمشی EI', 'Flexural Rigidity EI')}</span>
                    <span dir="ltr" className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{rigidityEI.toFixed(0)} MN·m²</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={120}
                    step={5}
                    value={rigidityEI}
                    onChange={(e) => setRigidityEI(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('تعداد المان‌های شبکه عددی N (همگرایی h²)', 'Numerical Mesh Elements N (O(h²) Convergence)')}</span>
                    <span dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-300">
                      N = {beamMeshN} (h = {beamRes.stepH.toFixed(2)} m)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={24}
                    step={2}
                    value={beamMeshN}
                    onChange={(e) => setBeamMeshN(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </label>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('خیز دقیق وسط دهانه', 'Exact Midspan δ')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-[#173B59] dark:text-white">
                    {beamRes.maxDeflectionExactMm.toFixed(2)} mm
                  </div>
                  <div dir="ltr" className="text-[10px] font-mono-tabular text-slate-500">
                    L / {Math.round(beamRes.spanOverDelta)}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('خیز عددی FDM (و خطا)', 'FDM Numerical δ (Error)')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-teal-700 dark:text-teal-300">
                    {beamRes.maxDeflectionNumMm.toFixed(2)} mm
                  </div>
                  <div dir="ltr" className="text-[10px] font-mono-tabular text-amber-700 dark:text-amber-300">
                    err: {beamRes.fdmRelErrorPct.toFixed(2)}%
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('حداکثر لنگر خمشی M_max', 'Max Bending Moment')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                    {beamRes.maxMomentKnm.toFixed(1)} kN·m
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('تقریب ۱جمله‌ای ریلی–ریتز', '1-Term Rayleigh-Ritz')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                    {beamRes.maxDeflectionRitzMm.toFixed(2)} mm
                  </div>
                  <div dir="ltr" className="text-[10px] font-mono-tabular text-slate-500">
                    err: {beamRes.ritzRelErrorPct.toFixed(2)}%
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Charts */}
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1722] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px]">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {t('مقایسه خط الاستیک: تحلیلی دقیق (آبی) · عددی FDM (فیروزه‌ای) · ریلی–ریتز (طلایی)', 'Elastic Curve: Exact ODE (Navy) · FDM Nodes (Teal) · Rayleigh-Ritz (Gold)')}
                  </span>
                </div>
                <svg viewBox={`0 0 ${beamSvg.w} ${beamSvg.h}`} className="w-full h-auto" role="img" aria-label="Beam deflection exact vs FDM vs Rayleigh-Ritz">
                  {/* Horizontal grid */}
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const y = beamSvg.padT + frac * beamSvg.plotH;
                    const mm = frac * beamSvg.maxY;
                    return (
                      <g key={frac}>
                        <line x1={beamSvg.padL} y1={y} x2={beamSvg.w - beamSvg.padR} y2={y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray={frac === 0 ? undefined : '3 3'} />
                        <text x={beamSvg.padL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono-tabular">
                          {mm.toFixed(1)}
                        </text>
                      </g>
                    );
                  })}
                  {/* Undeformed beam axis & pin/roller triangles */}
                  <line x1={beamSvg.padL} y1={beamSvg.padT} x2={beamSvg.w - beamSvg.padR} y2={beamSvg.padT} stroke="#173B59" strokeWidth={2.5} />
                  <polygon points={`${beamSvg.padL},${beamSvg.padT} ${beamSvg.padL - 6},${beamSvg.padT + 10} ${beamSvg.padL + 6},${beamSvg.padT + 10}`} fill="#173B59" />
                  <polygon points={`${beamSvg.w - beamSvg.padR},${beamSvg.padT} ${beamSvg.w - beamSvg.padR - 6},${beamSvg.padT + 10} ${beamSvg.w - beamSvg.padR + 6},${beamSvg.padT + 10}`} fill="#173B59" />

                  {/* Exact analytical curve */}
                  <polyline points={beamSvg.exactPoly} fill="none" stroke="#173B59" strokeWidth={2.6} />
                  {/* 1-term Rayleigh-Ritz dashed curve */}
                  <polyline points={beamSvg.ritzPoly} fill="none" stroke="#007AFF" strokeWidth={1.8} strokeDasharray="5 3" />
                  {/* FDM piecewise polyline + nodes */}
                  <polyline points={beamSvg.fdmPoly} fill="none" stroke="#0D9488" strokeWidth={1.6} />
                  {beamRes.points.map((pt, i) => (
                    <circle key={i} cx={beamSvg.toX(pt.x)} cy={beamSvg.toY(pt.yNumMm)} r={3.2} fill="#0D9488" stroke="#ffffff" strokeWidth={1} />
                  ))}

                  <text x={beamSvg.padL + beamSvg.plotW / 2} y={beamSvg.h - 8} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono-tabular">
                    {`x (m): 0 → ${spanL.toFixed(1)} m   |   y (mm downward)`}
                  </text>
                </svg>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1722] p-3.5">
                <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t(`نمودار لنگر خمشی M(x) — بیشینه M_max = ${beamRes.maxMomentKnm.toFixed(1)} kN·m`, `Bending Moment Diagram M(x) — M_max = ${beamRes.maxMomentKnm.toFixed(1)} kN·m`)}
                </div>
                <svg viewBox={`0 0 ${beamSvg.w} ${beamSvg.mh}`} className="w-full h-auto" role="img" aria-label="Bending moment diagram">
                  <line x1={beamSvg.padL} y1={beamSvg.mPadT} x2={beamSvg.w - beamSvg.padR} y2={beamSvg.mPadT} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth={1.5} />
                  <polygon points={beamSvg.mArea} fill="#007AFF" fillOpacity={0.2} />
                  <polyline points={beamSvg.mLine} fill="none" stroke="#0066D6" strokeWidth={2.2} />
                  <text x={beamSvg.padL + beamSvg.plotW / 2} y={beamSvg.mh - 6} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono-tabular">
                    {`M(L/2) = wL²/8 = ${beamRes.maxMomentKnm.toFixed(1)} kN·m   |   V_max = ${beamRes.maxShearKn.toFixed(1)} kN`}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 2: TRAPEZOIDAL OPEN CHANNEL (MANNING + NEWTON + FROUDE)     */}
        {/* =============================================================== */}
        {tab === 'channel_modeling' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Controls */}
            <div className="lg:col-span-5 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                <SlidersHorizontal className="w-4 h-4" />
                <span>{t('پارامترهای کانال باز ذوزنقه‌ای (SI)', 'Trapezoidal Open-Channel Parameters (SI)')}</span>
              </div>

              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('دبی طراحی Q', 'Design Discharge Q')}</span>
                    <span dir="ltr" className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{dischargeQ.toFixed(1)} m³/s</span>
                  </div>
                  <input type="range" min={2} max={60} step={1} value={dischargeQ} onChange={(e) => setDischargeQ(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('عرض کف کانال b', 'Bed Width b')}</span>
                    <span dir="ltr" className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{bedWidthB.toFixed(1)} m</span>
                  </div>
                  <input type="range" min={1.5} max={10} step={0.5} value={bedWidthB} onChange={(e) => setBedWidthB(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('شیب جانبی z (افقی به قائم)', 'Side Slope z (H:1V)')}</span>
                    <span dir="ltr" className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{sideSlopeZ.toFixed(2)} : 1</span>
                  </div>
                  <input type="range" min={0} max={2.5} step={0.25} value={sideSlopeZ} onChange={(e) => setSideSlopeZ(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('شیب طولی کف S₀', 'Longitudinal Slope S₀')}</span>
                    <span dir="ltr" className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{(bedSlopeS0 * 1000).toFixed(2)} ‰</span>
                  </div>
                  <input type="range" min={0.0005} max={0.01} step={0.0005} value={bedSlopeS0} onChange={(e) => setBedSlopeS0(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('ضریب زبری مانینگ n', 'Manning Roughness n')}</span>
                    <span dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-300">{manningN.toFixed(3)}</span>
                  </div>
                  <input type="range" min={0.012} max={0.035} step={0.001} value={manningN} onChange={(e) => setManningN(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('عمق نرمال y_n (نیوتن)', 'Normal Depth y_n')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-[#173B59] dark:text-white">
                    {channelRes.normalDepthY.toFixed(3)} m
                  </div>
                  <div dir="ltr" className="text-[10px] font-mono-tabular text-slate-500">
                    y_c = {channelRes.criticalDepthYc.toFixed(3)} m
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('عدد فرود Fr و رژیم جریان', 'Froude Fr & Regime')}</div>
                  <div dir="ltr" className={`text-sm font-extrabold font-mono-tabular ${channelRes.regime === 'supercritical' ? 'text-rose-600 dark:text-rose-400' : 'text-teal-700 dark:text-teal-300'}`}>
                    Fr = {channelRes.froudeFr.toFixed(3)}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                    {channelRes.regime === 'subcritical'
                      ? t('زیربحرانی (آرام)', 'Subcritical')
                      : channelRes.regime === 'supercritical'
                      ? t('فوق‌بحرانی (تند)', 'Supercritical')
                      : t('بحرانی', 'Critical')}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('سرعت V و شعاع هیدرولیکی R', 'Velocity V & Hyd. Radius R')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                    {channelRes.velocityV.toFixed(2)} m/s
                  </div>
                  <div dir="ltr" className="text-[10px] font-mono-tabular text-slate-500">
                    R = {channelRes.hydraulicRadiusR.toFixed(2)} m
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('دبی مدل آزمایشگاهی 1:25 (باکینگهام)', '1:25 Froude Model Q_m')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                    {channelRes.modelScale1To25QmLs.toFixed(2)} L/s
                  </div>
                  <div dir="ltr" className="text-[10px] font-mono-tabular text-slate-500">
                    λ_Q = 1 / 3125
                  </div>
                </div>
              </div>
            </div>

            {/* Channel SVG + Newton Iteration Table */}
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1722] p-3.5">
                <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mb-2">
                  {t('مقطع عرضی کانال ذوزنقه‌ای: سطح آب نرمال y_n (آبی) در برابر عمق بحرانی y_c (خط‌چین قرمز)', 'Trapezoidal Cross Section: Normal Depth y_n (Blue) vs. Critical Depth y_c (Dashed Red)')}
                </div>
                <svg viewBox={`0 0 ${channelSvg.w} ${channelSvg.h}`} className="w-full h-auto" role="img" aria-label="Trapezoidal open channel cross section">
                  {/* Water polygon */}
                  <polygon
                    points={channelSvg.waterPolygon}
                    fill={channelRes.regime === 'supercritical' ? '#007AFF' : '#0EA5E9'}
                    fillOpacity={0.28}
                  />
                  {/* Water surface line */}
                  <line
                    x1={channelSvg.cx - channelSvg.waterHalfTop}
                    y1={channelSvg.waterY}
                    x2={channelSvg.cx + channelSvg.waterHalfTop}
                    y2={channelSvg.waterY}
                    stroke={channelRes.regime === 'supercritical' ? '#007AFF' : '#0284C7'}
                    strokeWidth={2.4}
                  />
                  {/* Critical depth dashed line */}
                  <line
                    x1={channelSvg.cx - channelSvg.critHalfTop}
                    y1={channelSvg.critY}
                    x2={channelSvg.cx + channelSvg.critHalfTop}
                    y2={channelSvg.critY}
                    stroke="#E11D48"
                    strokeWidth={1.6}
                    strokeDasharray="5 3"
                  />
                  {/* Channel concrete lining outline */}
                  <polyline points={channelSvg.channelOutline} fill="none" stroke="#173B59" strokeWidth={3.2} strokeLinejoin="round" />

                  {/* Labels */}
                  <text x={channelSvg.cx} y={channelSvg.waterY - 6} textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold font-mono-tabular">
                    {`y_n = ${channelRes.normalDepthY.toFixed(2)} m  (T = ${channelRes.topWidthT.toFixed(2)} m)`}
                  </text>
                  <text x={channelSvg.cx + channelSvg.critHalfTop + 6} y={channelSvg.critY + 3} className="fill-rose-600 text-[9.5px] font-mono-tabular font-bold">
                    {`y_c=${channelRes.criticalDepthYc.toFixed(2)}`}
                  </text>
                  <text x={channelSvg.cx} y={channelSvg.bedY + 18} textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono-tabular">
                    {`b = ${bedWidthB.toFixed(1)} m   |   A = ${channelRes.areaA.toFixed(2)} m²   |   E = ${channelRes.specificEnergyE.toFixed(2)} m`}
                  </text>
                </svg>
              </div>

              {/* Newton-Raphson Quadratic Convergence Log */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1722] p-3.5 overflow-x-auto">
                <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-2">
                  {t('جدول همگرایی درجه‌دوم نیوتن–رافسون برای حل F(y) = 0', 'Newton-Raphson Quadratic Convergence Log for F(y) = 0')}
                </div>
                <table className="w-full text-[11px] font-mono-tabular" dir="ltr">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-1 px-2 text-left">iter k</th>
                      <th className="py-1 px-2 text-right">y_k (m)</th>
                      <th className="py-1 px-2 text-right">Q(y_k) (m³/s)</th>
                      <th className="py-1 px-2 text-right">|Q(y_k) - Q|</th>
                    </tr>
                  </thead>
                  <tbody>
                    {channelRes.iterations.slice(0, 6).map((row) => (
                      <tr key={row.iter} className="border-b border-slate-100 dark:border-slate-800/70">
                        <td className="py-1 px-2 font-bold text-[#173B59] dark:text-[#64B5FF]">{row.iter}</td>
                        <td className="py-1 px-2 text-right text-slate-800 dark:text-slate-200">{row.y.toFixed(5)}</td>
                        <td className="py-1 px-2 text-right text-slate-700 dark:text-slate-300">{row.qEst.toFixed(5)}</td>
                        <td className="py-1 px-2 text-right text-teal-700 dark:text-teal-300">{row.residual.toExponential(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 3: 1D TERZAGHI CLAY CONSOLIDATION PDE                       */}
        {/* =============================================================== */}
        {tab === 'consolidation_modeling' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Controls */}
            <div className="lg:col-span-5 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                <SlidersHorizontal className="w-4 h-4" />
                <span>{t('پارامترهای لایه رس اشباع و شبکه PDE (SI)', 'Saturated Clay Layer & PDE Mesh Parameters (SI)')}</span>
              </div>

              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('سربار اولیه u₀ = Δσ', 'Initial Surcharge u₀ = Δσ')}</span>
                    <span dir="ltr" className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{surchargeU0} kPa</span>
                  </div>
                  <input type="range" min={40} max={250} step={10} value={surchargeU0} onChange={(e) => setSurchargeU0(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('طول مسیر زهکشی H_dr (ضخامت کل 2H_dr)', 'Drainage Path H_dr (Thickness 2H_dr)')}</span>
                    <span dir="ltr" className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{drainageHdr.toFixed(1)} m</span>
                  </div>
                  <input type="range" min={1.5} max={8.0} step={0.5} value={drainageHdr} onChange={(e) => setDrainageHdr(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('ضریب تحکیم c_v', 'Consolidation Coeff. c_v')}</span>
                    <span dir="ltr" className="font-mono-tabular text-[#173B59] dark:text-[#64B5FF]">{coeffCv.toFixed(1)} m²/yr</span>
                  </div>
                  <input type="range" min={0.5} max={6.0} step={0.5} value={coeffCv} onChange={(e) => setCoeffCv(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('زمان پس از بارگذاری t', 'Elapsed Time t')}</span>
                    <span dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-300">{timeYr.toFixed(2)} yr</span>
                  </div>
                  <input type="range" min={0.1} max={10.0} step={0.1} value={timeYr} onChange={(e) => setTimeYr(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{t('تعداد سلول‌های عمقی شبکه N_z', 'Depth Mesh Cells N_z')}</span>
                    <span dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-300">N_z = {meshNz}</span>
                  </div>
                  <input type="range" min={8} max={24} step={2} value={meshNz} onChange={(e) => setMeshNz(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('فاکتور زمان بی‌بعد T_v', 'Time Factor T_v')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-[#173B59] dark:text-white">
                    {consRes.timeFactorTv.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('درجه تحکیم میانگین U%', 'Avg. Consolidation U%')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-teal-700 dark:text-teal-300">
                    {consRes.avgConsolidationExactPct.toFixed(1)}%
                  </div>
                  <div dir="ltr" className="text-[10px] font-mono-tabular text-slate-500">
                    CN: {consRes.avgConsolidationNumPct.toFixed(1)}%
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('فشار آب میانه‌لایه u(H_dr)', 'Midplane Pore Pressure')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                    {consRes.midplaneUExactKpa.toFixed(1)} kPa
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{t('حد پایداری صریح Δt_max', 'Explicit FTCS Δt_max')}</div>
                  <div dir="ltr" className="text-sm font-extrabold font-mono-tabular text-[#0066D6] dark:text-[#64B5FF]">
                    {consRes.explicitStableDtYr.toFixed(3)} yr
                  </div>
                  <div dir="ltr" className="text-[10px] font-mono-tabular text-slate-500">
                    CN: stable ∀Δt
                  </div>
                </div>
              </div>
            </div>

            {/* Dual Charts: Isochrone u(z,t) + U(Tv) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  {t('هم‌زمان فشار آب حفره‌ای u(z,t): فوریه (آبی) · CN (فیروزه‌ای)', 'Isochrone u(z,t): Fourier (Navy) · CN (Teal)')}
                </div>
                <svg viewBox={`0 0 ${consSvg.w} ${consSvg.h}`} className="w-full h-auto" role="img" aria-label="Consolidation excess pore pressure isochrone">
                  {/* Top & bottom drainage borders */}
                  <line x1={consSvg.padL} y1={consSvg.padT} x2={consSvg.w - consSvg.padR} y2={consSvg.padT} stroke="#0D9488" strokeWidth={2} strokeDasharray="4 2" />
                  <line x1={consSvg.padL} y1={consSvg.h - consSvg.padB} x2={consSvg.w - consSvg.padR} y2={consSvg.h - consSvg.padB} stroke="#0D9488" strokeWidth={2} strokeDasharray="4 2" />
                  {/* Initial u0 reference line */}
                  <line x1={consSvg.toUX(consSvg.uMax)} y1={consSvg.padT} x2={consSvg.toUX(consSvg.uMax)} y2={consSvg.h - consSvg.padB} stroke="#007AFF" strokeWidth={1.4} strokeDasharray="4 3" />
                  {/* Left axis (u=0) */}
                  <line x1={consSvg.padL} y1={consSvg.padT} x2={consSvg.padL} y2={consSvg.h - consSvg.padB} stroke="currentColor" className="text-slate-400" strokeWidth={1.5} />
                  {/* Shaded pore pressure remaining */}
                  <polygon points={consSvg.fillArea} fill="#173B59" fillOpacity={0.14} />
                  {/* Analytical Fourier curve */}
                  <polyline points={consSvg.exactLine} fill="none" stroke="#173B59" strokeWidth={2.4} />
                  {/* Crank-Nicolson numerical nodes */}
                  <polyline points={consSvg.numLine} fill="none" stroke="#0D9488" strokeWidth={1.4} />
                  {consRes.profile.map((p, idx) => (
                    <circle key={idx} cx={consSvg.toUX(p.uNumKpa)} cy={consSvg.toZY(p.z)} r={2.8} fill="#0D9488" />
                  ))}
                  <text x={consSvg.padL - 6} y={consSvg.padT + 4} textAnchor="end" className="fill-slate-500 text-[9px] font-mono-tabular">0m</text>
                  <text x={consSvg.padL - 6} y={consSvg.h - consSvg.padB + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono-tabular">{consSvg.H.toFixed(0)}m</text>
                  <text x={consSvg.padL + consSvg.plotW / 2} y={consSvg.h - 8} textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono-tabular">
                    {`u(z,t) (0 → ${surchargeU0} kPa)`}
                  </text>
                </svg>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  {t('منحنی درجه تحکیم U(T_v) و نقطه جاری', 'Consolidation Curve U(T_v) & Current Point')}
                </div>
                <svg viewBox={`0 0 ${consSvg.uw} ${consSvg.uh}`} className="w-full h-auto" role="img" aria-label="Degree of consolidation U vs Tv">
                  {[0, 25, 50, 75, 100].map((pct) => {
                    const y = consSvg.toUPctY(pct);
                    return (
                      <g key={pct}>
                        <line x1={consSvg.uPadL} y1={y} x2={consSvg.uw - consSvg.uPadR} y2={y} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray={pct === 0 ? undefined : '3 3'} />
                        <text x={consSvg.uPadL - 6} y={y + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono-tabular">{pct}%</text>
                      </g>
                    );
                  })}
                  <line x1={consSvg.uPadL} y1={consSvg.uPadT} x2={consSvg.uPadL} y2={consSvg.uh - consSvg.uPadB} stroke="currentColor" className="text-slate-400" strokeWidth={1.5} />
                  <polyline points={consSvg.uCurveLine} fill="none" stroke="#173B59" strokeWidth={2.5} />
                  {/* Current operating point */}
                  <circle
                    cx={consSvg.toTvX(consRes.timeFactorTv)}
                    cy={consSvg.toUPctY(consRes.avgConsolidationExactPct)}
                    r={5.5}
                    fill="#007AFF"
                    stroke="#ffffff"
                    strokeWidth={1.8}
                  />
                  <text
                    x={consSvg.uPadL + (consSvg.uw - consSvg.uPadL - consSvg.uPadR) / 2}
                    y={consSvg.uh - 8}
                    textAnchor="middle"
                    className="fill-slate-500 text-[9.5px] font-mono-tabular"
                  >
                    {`T_v (0 → 2.0)  |  now: (${consRes.timeFactorTv.toFixed(2)}, ${consRes.avgConsolidationExactPct.toFixed(1)}%)`}
                  </text>
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* Educational Honesty Disclaimer */}
        <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          {t(
            'یادآوری آموزشی: پارامترهای پیش‌فرض این آزمایشگاه «داده آموزشی فرضی» برای آموزش چرخه مدل‌سازی ریاضی، مقایسه حل تحلیلی و عددی و کنترل ابعادی SI هستند و جایگزین طراحی اجرایی آیین‌نامه‌ای نمی‌شوند.',
            'Educational note: Default presets are hypothetical educational data for teaching mathematical modeling, analytical vs. numerical verification, and SI unit auditing—not certified project design.'
          )}
        </p>
      </div>
    </section>
  );
};
