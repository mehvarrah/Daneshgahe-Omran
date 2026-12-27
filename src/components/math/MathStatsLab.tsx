import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Dices,
  FlaskConical,
  Plus,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import {
  MONTE_CARLO_PRESETS,
  REGRESSION_DATASETS,
  analyzeStatsDistribution,
  fitPolynomialOls,
  runMonteCarloReliability,
  type MonteCarloPresetId,
  type RegressionDatasetId,
  type RegressionPoint,
  type ReliabilityModelKind,
  type StatsDistributionId,
} from '../../lib/math/math_stats_engine';

export type MathStatsLabTab = 'stats_dist_lab' | 'montecarlo_lab' | 'regression_lab';

interface MathStatsLabProps {
  langMode: LangMode;
  defaultTab?: MathStatsLabTab;
}

function fmtPct(p: number): string {
  if (!Number.isFinite(p)) return '—';
  const pct = p * 100;
  if (pct === 0) return '0.00%';
  if (pct < 0.01) return `${pct.toExponential(2)}%`;
  return `${pct.toFixed(2)}%`;
}

export const MathStatsLab: React.FC<MathStatsLabProps> = ({
  langMode,
  defaultTab = 'stats_dist_lab',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<MathStatsLabTab>(defaultTab);
  const [showTheory, setShowTheory] = useState<boolean>(false);

  // =========================================================================
  // LAB 11 STATE: Distributions, Sampling & Confidence Intervals
  // =========================================================================
  const [distId, setDistId] = useState<StatsDistributionId>('normal');
  const [distMu, setDistMu] = useState<number>(35);
  const [distSigma, setDistSigma] = useState<number>(4.2);
  const [sampleN, setSampleN] = useState<number>(30);
  const [confLevel, setConfLevel] = useState<90 | 95 | 99>(95);
  const [distSeed, setDistSeed] = useState<number>(1);

  const handleSelectDist = (id: StatsDistributionId) => {
    setDistId(id);
    if (id === 'normal') {
      setDistMu(35);
      setDistSigma(4.2);
    } else if (id === 'lognormal') {
      setDistMu(40);
      setDistSigma(14);
    } else if (id === 'poisson') {
      setDistMu(6);
      setDistSigma(2.45);
    } else {
      setDistMu(420);
      setDistSigma(110);
    }
  };

  const distAnalysis = useMemo(
    () =>
      analyzeStatsDistribution({
        distId,
        mu: distMu,
        sigma: distSigma,
        n: sampleN,
        confidenceLevel: confLevel,
        seed: distSeed,
      }),
    [distId, distMu, distSigma, sampleN, confLevel, distSeed]
  );

  // =========================================================================
  // LAB 12 STATE: Monte Carlo Structural Reliability
  // =========================================================================
  const [mcPresetId, setMcPresetId] = useState<MonteCarloPresetId>('rc_beam');
  const mcPreset = useMemo(
    () => MONTE_CARLO_PRESETS.find((p) => p.id === mcPresetId) || MONTE_CARLO_PRESETS[0],
    [mcPresetId]
  );
  const [muR, setMuR] = useState<number>(MONTE_CARLO_PRESETS[0].muR);
  const [covR, setCovR] = useState<number>(MONTE_CARLO_PRESETS[0].covR);
  const [muS, setMuS] = useState<number>(MONTE_CARLO_PRESETS[0].muS);
  const [covS, setCovS] = useState<number>(MONTE_CARLO_PRESETS[0].covS);
  const [mcTrials, setMcTrials] = useState<number>(5000);
  const [mcModel, setMcModel] = useState<ReliabilityModelKind>('normal');
  const [mcSeed, setMcSeed] = useState<number>(1);

  const handleSelectMcPreset = (id: MonteCarloPresetId) => {
    const p = MONTE_CARLO_PRESETS.find((x) => x.id === id) || MONTE_CARLO_PRESETS[0];
    setMcPresetId(id);
    setMuR(p.muR);
    setCovR(p.covR);
    setMuS(p.muS);
    setCovS(p.covS);
  };

  const mcResult = useMemo(
    () =>
      runMonteCarloReliability({
        muR,
        covR,
        muS,
        covS,
        trials: mcTrials,
        model: mcModel,
        seed: mcSeed,
      }),
    [muR, covR, muS, covS, mcTrials, mcModel, mcSeed]
  );

  // =========================================================================
  // LAB 13 STATE: OLS Regression & Residual Diagnostics
  // =========================================================================
  const [regDatasetId, setRegDatasetId] = useState<RegressionDatasetId>('mohr_coulomb');
  const regDataset = useMemo(
    () => REGRESSION_DATASETS.find((d) => d.id === regDatasetId) || REGRESSION_DATASETS[0],
    [regDatasetId]
  );
  const [regDegree, setRegDegree] = useState<1 | 2 | 3>(1);
  const [includeOutlier, setIncludeOutlier] = useState<boolean>(false);
  const [customPoints, setCustomPoints] = useState<RegressionPoint[]>([]);
  const [newXStr, setNewXStr] = useState<string>('');
  const [newYStr, setNewYStr] = useState<string>('');

  const handleSelectRegDataset = (id: RegressionDatasetId) => {
    setRegDatasetId(id);
    setCustomPoints([]);
    setIncludeOutlier(false);
    setRegDegree(id === 'concrete_wc' ? 2 : 1);
  };

  const activeRegPoints = useMemo(() => {
    const pts = [...regDataset.points, ...customPoints];
    if (includeOutlier) pts.push(regDataset.outlierPoint);
    return pts;
  }, [regDataset, customPoints, includeOutlier]);

  const regResult = useMemo(
    () => fitPolynomialOls(activeRegPoints, regDegree, regDatasetId),
    [activeRegPoints, regDegree, regDatasetId]
  );

  const handleAddCustomPoint = () => {
    const x = Number(newXStr);
    const y = Number(newYStr);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    setCustomPoints((prev) => [...prev, { x, y }]);
    setNewXStr('');
    setNewYStr('');
  };

  // =========================================================================
  // SVG GEOMETRY HELPERS
  // =========================================================================
  const distSvg = useMemo(() => {
    const W = 560;
    const H = 250;
    const padL = 48;
    const padR = 20;
    const padT = 22;
    const padB = 36;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    if (distId === 'poisson') {
      const bars = distAnalysis.discreteBars;
      const kMax = Math.max(1, bars[bars.length - 1]?.k ?? 10);
      const maxP = Math.max(0.05, ...bars.map((b) => b.pmf)) * 1.15;
      const sx = (k: number) => padL + ((k + 0.5) / (kMax + 1)) * plotW;
      const sy = (p: number) => padT + plotH - (p / maxP) * plotH;
      const barW = Math.max(4, (plotW / (kMax + 1)) * 0.68);
      return { W, H, padL, padR, padT, padB, plotW, plotH, isDiscrete: true as const, bars, sx, sy, barW, maxP };
    }

    const xMin = distAnalysis.curve[0]?.x ?? 0;
    const xMax = distAnalysis.curve[distAnalysis.curve.length - 1]?.x ?? 1;
    const maxY =
      Math.max(
        1e-6,
        ...distAnalysis.curve.map((p) => p.pdf),
        ...distAnalysis.histogram.map((b) => b.density)
      ) * 1.15;
    const sx = (x: number) => padL + ((x - xMin) / Math.max(1e-9, xMax - xMin)) * plotW;
    const sy = (y: number) => padT + plotH - (y / maxY) * plotH;
    const curvePath = distAnalysis.curve
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt.x).toFixed(1)} ${sy(pt.pdf).toFixed(1)}`)
      .join(' ');
    const areaPath =
      curvePath +
      ` L ${sx(xMax).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${sx(xMin).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      isDiscrete: false as const,
      xMin,
      xMax,
      maxY,
      sx,
      sy,
      curvePath,
      areaPath,
    };
  }, [distId, distAnalysis]);

  const mcSvg = useMemo(() => {
    const W = 560;
    const H = 225;
    const padL = 44;
    const padR = 16;
    const padT = 18;
    const padB = 32;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const [rsMin, rsMax] = mcResult.rsDomain;
    const maxRsDens =
      Math.max(
        1e-6,
        ...mcResult.rHist.map((b) => b.density),
        ...mcResult.sHist.map((b) => b.density)
      ) * 1.15;
    const sxRs = (x: number) => padL + ((x - rsMin) / Math.max(1e-9, rsMax - rsMin)) * plotW;
    const syRs = (d: number) => padT + plotH - (d / maxRsDens) * plotH;

    const [mMin, mMax] = mcResult.marginDomain;
    const maxMDens = Math.max(1e-6, ...mcResult.marginHist.map((b) => b.density)) * 1.15;
    const sxM = (x: number) => padL + ((x - mMin) / Math.max(1e-9, mMax - mMin)) * plotW;
    const syM = (d: number) => padT + plotH - (d / maxMDens) * plotH;

    return { W, H, padL, padR, padT, padB, plotW, plotH, rsMin, rsMax, sxRs, syRs, mMin, mMax, sxM, syM };
  }, [mcResult]);

  const regSvg = useMemo(() => {
    const W = 560;
    const H = 240;
    const padL = 52;
    const padR = 18;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const allX = [...activeRegPoints.map((p) => p.x), ...regResult.fittedCurve.map((p) => p.x)];
    const allY = [...activeRegPoints.map((p) => p.y), ...regResult.fittedCurve.map((p) => p.y)];
    const xMin = Math.min(...allX);
    const xMax = Math.max(...allX);
    const yRawMin = Math.min(...allY);
    const yRawMax = Math.max(...allY);
    const yPad = Math.max(1, (yRawMax - yRawMin) * 0.14);
    const yMin = yRawMin - yPad;
    const yMax = yRawMax + yPad;

    const sx = (x: number) => padL + ((x - xMin) / Math.max(1e-9, xMax - xMin)) * plotW;
    const sy = (y: number) => padT + plotH - ((y - yMin) / Math.max(1e-9, yMax - yMin)) * plotH;
    const linePath = regResult.fittedCurve
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)}`)
      .join(' ');

    // Residuals plot geometry
    const RH = 135;
    const rPlotH = RH - 18 - 28;
    const maxAbsE = Math.max(0.5, ...regResult.residuals.map((r) => Math.abs(r.e))) * 1.25;
    const syE = (e: number) => 18 + rPlotH / 2 - (e / maxAbsE) * (rPlotH / 2);

    return { W, H, RH, padL, padR, padT, padB, plotW, plotH, xMin, xMax, yMin, yMax, sx, sy, linePath, syE, maxAbsE };
  }, [activeRegPoints, regResult]);

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl p-4 sm:p-6 space-y-5 shadow-xs"
    >
      {/* Header & Lab Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#647783]/18 dark:border-[#243B4E] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
            <FlaskConical className="w-4 h-4 text-[#007AFF] shrink-0" />
            <span>
              {t(
                'آزمایشگاه‌های مجازی ۱۱، ۱۲ و ۱۳ · آمار، مونت‌کارلو و رگرسیون مهندسی',
                'Virtual Labs 11, 12 & 13 · Engineering Statistics, Monte Carlo & Regression'
              )}
            </span>
          </div>
          <p className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t(
              'تمامی مجموعه‌داده‌ها و پیش‌فرض‌های زیر «داده آموزشی فرضی» برای درک مفاهیم عدم قطعیت در عمران هستند.',
              'All preset datasets and parameters are hypothetical educational scenarios for civil uncertainty modeling.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] overflow-x-auto no-scrollbar shrink-0">
          {(
            [
              { id: 'stats_dist_lab', icon: BarChart3, fa: '۱۱. توزیع‌ها و CI', en: '11. Distributions & CI' },
              { id: 'montecarlo_lab', icon: Dices, fa: '۱۲. مونت‌کارلو و β', en: '12. Monte Carlo & β' },
              { id: 'regression_lab', icon: TrendingUp, fa: '۱۳. رگرسیون و باقیمانده', en: '13. Regression & Residuals' },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 active
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'text-[#647783] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-white'
 }`}
 >
                <Icon className="w-3.5 h-3.5 text-[#007AFF]" />
                <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =================================================================== */}
      {/* TAB 1: LAB 11 — DISTRIBUTIONS, SAMPLING & CONFIDENCE INTERVALS      */}
      {/* =================================================================== */}
      {activeTab === 'stats_dist_lab' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls */}
          <div className="lg:col-span-4 space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#173B59] dark:text-white">
                {t('انتخاب توزیع مهندسی', 'Engineering Distribution')}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'normal', fa: 'نرمال (مقاومت بتن)', en: 'Normal (Concrete f′c)' },
                    { id: 'lognormal', fa: 'لوگ‌نرمال (خاک/مصالح)', en: 'Lognormal (Soil/Mat)' },
                    { id: 'poisson', fa: 'پواسون (ترافیک/زلزله)', en: 'Poisson (Arrivals)' },
                    { id: 'gumbel', fa: 'گامبل (سیلاب حدی)', en: 'Gumbel (Peak Flood)' },
                  ] as const
                ).map((d) => (
                  <button
 key={d.id}
 type="button"
 onClick={() => handleSelectDist(d.id)}
 className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-[11.5px] font-semibold border text-start transition-colors cursor-pointer ${
 distId === d.id
 ? 'bg-[#173B59] border-[#173B59] text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-[#173B59] dark:text-[#CBD6DF] hover:border-[#007AFF]/65'
 }`}
 >
                    {uiLang === 'fa' ? d.fa : d.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/18 dark:border-[#243B4E] p-3.5 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between font-mono-tabular">
                  <span className="font-semibold text-[#173B59] dark:text-slate-200">
                    {distId === 'poisson'
                      ? t('نرخ میانگین λ', 'Rate λ')
                      : t('میانگین جامعه μ', 'Population Mean μ')}
                  </span>
                  <span className="font-bold text-[#007AFF]">{distMu.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={distId === 'poisson' ? 1 : distId === 'gumbel' ? 100 : 10}
                  max={distId === 'poisson' ? 20 : distId === 'gumbel' ? 900 : 80}
                  step={distId === 'gumbel' ? 10 : 0.5}
                  value={distMu}
                  onChange={(e) => setDistMu(Number(e.target.value))}
                  className="w-full accent-[#007AFF] cursor-pointer"
                />
              </div>

              {distId !== 'poisson' && (
                <div className="space-y-1">
                  <div className="flex justify-between font-mono-tabular">
                    <span className="font-semibold text-[#173B59] dark:text-slate-200">
                      {t('انحراف معیار σ', 'Std. Deviation σ')}
                    </span>
                    <span className="font-bold text-[#007AFF]">{distSigma.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={distId === 'gumbel' ? 25 : 1}
                    max={distId === 'gumbel' ? 300 : 25}
                    step={distId === 'gumbel' ? 5 : 0.2}
                    value={distSigma}
                    onChange={(e) => setDistSigma(Number(e.target.value))}
                    className="w-full accent-[#007AFF] cursor-pointer"
                  />
                </div>
              )}

              <div className="space-y-1">
                <div className="flex justify-between font-mono-tabular">
                  <span className="font-semibold text-[#173B59] dark:text-slate-200">
                    {t('حجم نمونه آزمایشگاهی n', 'Sample Size n')}
                  </span>
                  <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">{sampleN}</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={180}
                  step={5}
                  value={sampleN}
                  onChange={(e) => setSampleN(Number(e.target.value))}
                  className="w-full accent-[#173B59] cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="font-semibold text-[#173B59] dark:text-slate-200">
                  {t('سطح اطمینان', 'Confidence')}
                </span>
                <div className="flex items-center gap-1">
                  {([90, 95, 99] as const).map((lvl) => (
                    <button
 key={lvl}
 type="button"
 onClick={() => setConfLevel(lvl)}
 className={`px-2.5 py-1 rounded-lg font-mono-tabular text-[11px] font-bold cursor-pointer transition-colors ${
 confLevel === lvl
 ? 'bg-[#173B59] text-white'
 : 'bg-white dark:bg-[#122333] text-[#647783] border border-[#647783]/20 dark:border-[#243B4E]'
 }`}
 >
                      {lvl}%
                    </button>
                  ))}
                </div>
              </div>

              <button
 type="button"
 onClick={() => setDistSeed((s) => s + 1)}
 className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
 >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('نمونه‌گیری تصادفی مجدد (n نمونه جدید)', 'Draw Fresh Random Sample')}</span>
              </button>
            </div>
          </div>

          {/* Interactive SVG + Quantitative Readouts */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
              <svg viewBox={`0 0 ${distSvg.W} ${distSvg.H}`} className="w-full h-56 sm:h-64 select-none">
                {/* Axes */}
                <line
                  x1={distSvg.padL}
                  y1={distSvg.padT + distSvg.plotH}
                  x2={distSvg.W - distSvg.padR}
                  y2={distSvg.padT + distSvg.plotH}
                  stroke="#64748B"
                  strokeWidth="1.4"
                />
                <line
                  x1={distSvg.padL}
                  y1={distSvg.padT}
                  x2={distSvg.padL}
                  y2={distSvg.padT + distSvg.plotH}
                  stroke="#64748B"
                  strokeWidth="1.4"
                />

                {distSvg.isDiscrete ? (
                  <>
                    {distSvg.bars.map((b) => {
                      const cx = distSvg.sx(b.k);
                      const yTop = distSvg.sy(b.pmf);
                      const h = distSvg.padT + distSvg.plotH - yTop;
                      return (
                        <g key={b.k}>
                          <rect
                            x={cx - distSvg.barW / 2}
                            y={yTop}
                            width={distSvg.barW}
                            height={Math.max(1, h)}
                            rx="2"
                            fill="#173B59"
                            fillOpacity="0.82"
                          />
                          {b.k % Math.max(1, Math.ceil(distSvg.bars.length / 10)) === 0 && (
                            <text
                              x={cx}
                              y={distSvg.padT + distSvg.plotH + 15}
                              textAnchor="middle"
                              className="fill-slate-500 text-[9.5px] font-mono"
                            >
                              {b.k}
                            </text>
                          )}
                        </g>
                      );
                    })}
                    {/* True mean λ line */}
                    <line
                      x1={distSvg.sx(distAnalysis.mu)}
                      y1={distSvg.padT}
                      x2={distSvg.sx(distAnalysis.mu)}
                      y2={distSvg.padT + distSvg.plotH}
                      stroke="#007AFF"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                  </>
                ) : (
                  <>
                    {/* Simulated Sample Histogram */}
                    {distAnalysis.histogram.map((bin, idx) => {
                      const x0 = distSvg.sx(bin.x0);
                      const x1 = distSvg.sx(bin.x1);
                      const yTop = distSvg.sy(bin.density);
                      const h = distSvg.padT + distSvg.plotH - yTop;
                      return (
                        <rect
                          key={idx}
                          x={x0 + 1}
                          y={yTop}
                          width={Math.max(1, x1 - x0 - 2)}
                          height={Math.max(0, h)}
                          rx="1.5"
                          fill="#173B59"
                          fillOpacity="0.18"
                          stroke="#173B59"
                          strokeOpacity="0.35"
                          strokeWidth="0.8"
                        />
                      );
                    })}

                    {/* Theoretical PDF Area & Curve */}
                    <path d={distSvg.areaPath} fill="#007AFF" fillOpacity="0.12" />
                    <path d={distSvg.curvePath} fill="none" stroke="#173B59" strokeWidth="2.5" />

                    {/* True Mean μ Marker */}
                    <line
                      x1={distSvg.sx(distAnalysis.mu)}
                      y1={distSvg.padT}
                      x2={distSvg.sx(distAnalysis.mu)}
                      y2={distSvg.padT + distSvg.plotH}
                      stroke="#0F766E"
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                    />
                    <text
                      x={distSvg.sx(distAnalysis.mu)}
                      y={distSvg.padT - 5}
                      textAnchor="middle"
                      className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-mono font-bold"
                    >
                      μ={distAnalysis.mu.toFixed(1)}
                    </text>

                    {/* Confidence Interval Bracket at Bottom of Plot */}
                    {(() => {
                      const xL = Math.max(distSvg.padL, distSvg.sx(distAnalysis.ciLower));
                      const xU = Math.min(distSvg.W - distSvg.padR, distSvg.sx(distAnalysis.ciUpper));
                      const xBar = Math.max(distSvg.padL, Math.min(distSvg.W - distSvg.padR, distSvg.sx(distAnalysis.sampleMean)));
                      const yBar = distSvg.padT + distSvg.plotH - 12;
                      return (
                        <g>
                          <line x1={xL} y1={yBar} x2={xU} y2={yBar} stroke="#007AFF" strokeWidth="4" strokeLinecap="round" />
                          <circle cx={xBar} cy={yBar} r="4" fill="#173B59" stroke="#007AFF" strokeWidth="1.8" />
                        </g>
                      );
                    })()}

                    {/* X Axis Ticks */}
                    {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => {
                      const xv = distSvg.xMin + frac * (distSvg.xMax - distSvg.xMin);
                      return (
                        <text
                          key={i}
                          x={distSvg.sx(xv)}
                          y={distSvg.padT + distSvg.plotH + 16}
                          textAnchor="middle"
                          className="fill-slate-500 text-[9.5px] font-mono"
                        >
                          {xv.toFixed(1)}
                        </text>
                      );
                    })}
                  </>
                )}
              </svg>

              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-1 text-[11px] text-[#647783] dark:text-[#94A8B6]">
                <span>
                  {t(
                    'منحنی سرمه‌ای: چگالی نظری PDF · ستون‌های شفاف: هیستوگرام n نمونه تصادفی · نوار طلایی: فاصله اطمینان میانگین',
                    'Navy curve: Theoretical PDF · Bars: Simulated n-sample histogram · Gold bar: Mean Confidence Interval'
                  )}
                </span>
                <span className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#64B5FF]">
                  {distAnalysis.ciCoversTrueMean
                    ? t('✓ شامل μ واقعی', '✓ Captures true μ')
                    : t('✕ بیرون از μ (خطای نوع α)', '✕ Misses μ (α tail)')}
                </span>
              </div>
            </div>

            {/* Clean Hairline Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono-tabular">
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                  {t('میانگین نمونه (x̄)', 'Sample Mean (x̄)')}
                </div>
                <div className="text-base font-bold text-[#173B59] dark:text-white mt-0.5">
                  {distAnalysis.sampleMean.toFixed(2)}
                </div>
                <div className="text-[10.5px] text-[#647783] dark:text-[#94A8B6]">
                  s = {distAnalysis.sampleStd.toFixed(2)} · CoV = {distAnalysis.covPct.toFixed(1)}%
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                  {t(`فاصله اطمینان ${confLevel}%`, `${confLevel}% Conf. Interval`)}
                </div>
                <div className="text-sm font-bold text-[#007AFF] mt-1">
                  [{distAnalysis.ciLower.toFixed(2)}, {distAnalysis.ciUpper.toFixed(2)}]
                </div>
                <div className="text-[10.5px] text-[#647783] dark:text-[#94A8B6]">
                  ±{distAnalysis.ciHalfWidth.toFixed(2)} (t={distAnalysis.tCrit.toFixed(2)})
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                  {distId === 'gumbel'
                    ? t('سیلاب ۵۰ و ۱۰۰ساله', '50 & 100-Yr Flood')
                    : distId === 'poisson'
                    ? t('احتمال صفر رخداد P(0)', 'Zero-Event P(X=0)')
                    : t('صدک ۵٪ مشخصه (q₀₅)', '5% Characteristic q₀₅')}
                </div>
                <div className="text-base font-bold text-[#173B59] dark:text-white mt-0.5">
                  {distId === 'gumbel'
                    ? `${distAnalysis.gumbelQ50?.toFixed(0)} / ${distAnalysis.gumbelQ100?.toFixed(0)}`
                    : distId === 'poisson'
                    ? fmtPct(distAnalysis.poissonP0 ?? 0)
                    : distAnalysis.q05.toFixed(2)}
                </div>
                <div className="text-[10.5px] text-[#647783] dark:text-[#94A8B6]">
                  {distId === 'gumbel'
                    ? t(`تجاوز ۵۰ساله از Q₁₀₀: ${fmtPct(distAnalysis.exceedance50YrOf100Yr ?? 0)}`, `50-yr risk of Q₁₀₀: ${fmtPct(distAnalysis.exceedance50YrOf100Yr ?? 0)}`)
                    : distId === 'poisson'
                    ? `P(X ≥ ⌈λ⌉) = ${fmtPct(distAnalysis.poissonPGeMean ?? 0)}`
                    : `q₅₀ = ${distAnalysis.q50.toFixed(2)} · q₉₅ = ${distAnalysis.q95.toFixed(2)}`}
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                  {t('خطای استاندارد (s/√n)', 'Std. Error (s/√n)')}
                </div>
                <div className="text-base font-bold text-[#173B59] dark:text-white mt-0.5">
                  {distAnalysis.seMean.toFixed(3)}
                </div>
                <div className="text-[10.5px] text-[#647783] dark:text-[#94A8B6]">
                  {t(`با ۴× نمونه، عرض CI نصف می‌شود`, `4× samples halves CI width`)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: LAB 12 — MONTE CARLO STRUCTURAL RELIABILITY & β              */}
      {/* =================================================================== */}
      {activeTab === 'montecarlo_lab' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls */}
          <div className="lg:col-span-4 space-y-3.5">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#173B59] dark:text-white">
                {t('سناریوی عدم قطعیت عمران (فرضی)', 'Civil Uncertainty Scenario (Hypothetical)')}
              </div>
              <div className="space-y-1.5">
                {MONTE_CARLO_PRESETS.map((p) => (
                  <button
 key={p.id}
 type="button"
 onClick={() => handleSelectMcPreset(p.id)}
 className={`w-full text-start px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
 mcPresetId === p.id
 ? 'bg-[#173B59] border-[#173B59] text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] border-[#647783]/20 dark:border-[#243B4E] text-[#173B59] dark:text-[#CBD6DF] hover:border-[#007AFF]/65'
 }`}
 >
                    {uiLang === 'fa' ? p.titleFa : p.titleEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/18 dark:border-[#243B4E] p-3.5 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#173B59] dark:text-slate-200">{t('مدل توزیع', 'Model')}</span>
                <div className="flex items-center gap-1">
                  {(['normal', 'lognormal'] as const).map((m) => (
                    <button
 key={m}
 type="button"
 onClick={() => setMcModel(m)}
 className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
 mcModel === m
 ? 'bg-[#173B59] text-white'
 : 'bg-white dark:bg-[#122333] text-[#647783] border border-[#647783]/20 dark:border-[#243B4E]'
 }`}
 >
                      {m === 'normal' ? t('نرمال', 'Normal') : t('لوگ‌نرمال', 'Lognormal')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono-tabular">
                  <span className="font-semibold text-[#173B59] dark:text-slate-200">
                    μ_R ({mcPreset.unit})
                  </span>
                  <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">{muR.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={mcPreset.muR * 0.6}
                  max={mcPreset.muR * 1.5}
                  step={mcPreset.muR < 30 ? 0.5 : 5}
                  value={muR}
                  onChange={(e) => setMuR(Number(e.target.value))}
                  className="w-full accent-[#173B59] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono-tabular">
                  <span className="font-semibold text-[#173B59] dark:text-slate-200">CoV_R (V_R)</span>
                  <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">{(covR * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={0.04}
                  max={0.35}
                  step={0.01}
                  value={covR}
                  onChange={(e) => setCovR(Number(e.target.value))}
                  className="w-full accent-[#173B59] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono-tabular">
                  <span className="font-semibold text-[#173B59] dark:text-slate-200">
                    μ_S ({mcPreset.unit})
                  </span>
                  <span className="font-bold text-[#007AFF]">{muS.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={mcPreset.muS * 0.6}
                  max={mcPreset.muS * 1.5}
                  step={mcPreset.muS < 30 ? 0.5 : 5}
                  value={muS}
                  onChange={(e) => setMuS(Number(e.target.value))}
                  className="w-full accent-[#007AFF] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono-tabular">
                  <span className="font-semibold text-[#173B59] dark:text-slate-200">CoV_S (V_S)</span>
                  <span className="font-bold text-[#007AFF]">{(covS * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.40}
                  step={0.01}
                  value={covS}
                  onChange={(e) => setCovS(Number(e.target.value))}
                  className="w-full accent-[#007AFF] cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="font-semibold text-[#173B59] dark:text-slate-200">{t('تعداد تکرار N', 'Trials N')}</span>
                <div className="flex items-center gap-1">
                  {[500, 2000, 5000, 10000].map((nVal) => (
                    <button
 key={nVal}
 type="button"
 onClick={() => setMcTrials(nVal)}
 className={`px-2 py-1 rounded-lg font-mono-tabular text-[10.5px] font-bold cursor-pointer ${
 mcTrials === nVal
 ? 'bg-[#173B59] text-white'
 : 'bg-white dark:bg-[#122333] text-[#647783] border border-[#647783]/20 dark:border-[#243B4E]'
 }`}
 >
                      {nVal >= 1000 ? `${nVal / 1000}k` : nVal}
                    </button>
                  ))}
                </div>
              </div>

              <button
 type="button"
 onClick={() => setMcSeed((s) => s + 1)}
 className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
 >
                <Dices className="w-3.5 h-3.5" />
                <span>{t(`اجرای مجدد مونت‌کارلو (N=${mcTrials})`, `Re-Run Monte Carlo (N=${mcTrials})`)}</span>
              </button>
            </div>
          </div>

          {/* Dual Histograms + Analytical vs MC Comparison */}
          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Chart A: Overlapping R and S */}
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-3 space-y-1">
                <div className="text-xs font-bold text-[#173B59] dark:text-white">
                  {t('هم‌پوشانی توزیع مقاومت R و بار S', 'Resistance R vs. Load S Overlap')}
                </div>
                <svg viewBox={`0 0 ${mcSvg.W} ${mcSvg.H}`} className="w-full h-44 select-none">
                  <line x1={mcSvg.padL} y1={mcSvg.padT + mcSvg.plotH} x2={mcSvg.W - mcSvg.padR} y2={mcSvg.padT + mcSvg.plotH} stroke="#64748B" strokeWidth="1.3" />
                  {mcResult.sHist.map((b, i) => {
                    const x0 = mcSvg.sxRs(b.x0);
                    const x1 = mcSvg.sxRs(b.x1);
                    const y = mcSvg.syRs(b.density);
                    return (
                      <rect
                        key={`s-${i}`}
                        x={x0}
                        y={y}
                        width={Math.max(1, x1 - x0 - 1)}
                        height={Math.max(0, mcSvg.padT + mcSvg.plotH - y)}
                        fill="#007AFF"
                        fillOpacity="0.45"
                      />
                    );
                  })}
                  {mcResult.rHist.map((b, i) => {
                    const x0 = mcSvg.sxRs(b.x0);
                    const x1 = mcSvg.sxRs(b.x1);
                    const y = mcSvg.syRs(b.density);
                    return (
                      <rect
                        key={`r-${i}`}
                        x={x0}
                        y={y}
                        width={Math.max(1, x1 - x0 - 1)}
                        height={Math.max(0, mcSvg.padT + mcSvg.plotH - y)}
                        fill="#173B59"
                        fillOpacity="0.45"
                      />
                    );
                  })}
                  <text x={mcSvg.sxRs(muS)} y={mcSvg.padT + 10} textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10px] font-bold">
                    S (Load)
                  </text>
                  <text x={mcSvg.sxRs(muR)} y={mcSvg.padT + 10} textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[10px] font-bold">
                    R (Resistance)
                  </text>
                </svg>
              </div>

              {/* Chart B: Safety Margin M = R - S */}
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-3 space-y-1">
                <div className="text-xs font-bold text-[#173B59] dark:text-white">
                  {t('حاشیه ایمنی M = R − S (قرمز: ناحیه شکست M < 0)', 'Safety Margin M = R − S (Crimson: Failure M < 0)')}
                </div>
                <svg viewBox={`0 0 ${mcSvg.W} ${mcSvg.H}`} className="w-full h-44 select-none">
                  <line x1={mcSvg.padL} y1={mcSvg.padT + mcSvg.plotH} x2={mcSvg.W - mcSvg.padR} y2={mcSvg.padT + mcSvg.plotH} stroke="#64748B" strokeWidth="1.3" />
                  {mcResult.marginHist.map((b, i) => {
                    const x0 = mcSvg.sxM(b.x0);
                    const x1 = mcSvg.sxM(b.x1);
                    const y = mcSvg.syM(b.density);
                    return (
                      <rect
                        key={`m-${i}`}
                        x={x0}
                        y={y}
                        width={Math.max(1, x1 - x0 - 1)}
                        height={Math.max(0, mcSvg.padT + mcSvg.plotH - y)}
                        fill={b.isFailureBin ? '#DC2626' : '#0F766E'}
                        fillOpacity={b.isFailureBin ? '0.82' : '0.45'}
                      />
                    );
                  })}
                  {/* Limit state line M = 0 */}
                  {mcSvg.mMin < 0 && mcSvg.mMax > 0 && (
                    <g>
                      <line
                        x1={mcSvg.sxM(0)}
                        y1={mcSvg.padT}
                        x2={mcSvg.sxM(0)}
                        y2={mcSvg.padT + mcSvg.plotH}
                        stroke="#DC2626"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                      <text x={mcSvg.sxM(0)} y={mcSvg.padT + 10} textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[10px] font-mono font-bold">
                        g=0
                      </text>
                    </g>
                  )}
                </svg>
              </div>
            </div>

            {/* Reliability KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono-tabular">
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                  {t('احتمال شکست مونت‌کارلو', 'Monte Carlo P_f')}
                </div>
                <div className="text-base font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                  {fmtPct(mcResult.pfEmpirical)}
                </div>
                <div className="text-[10.5px] text-[#647783] dark:text-[#94A8B6]">
                  {mcResult.failures} / {mcResult.trials} (±{fmtPct(mcResult.pfSe)})
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                  {t('احتمال شکست تحلیلی', 'Exact Analytical P_f')}
                </div>
                <div className="text-base font-bold text-[#173B59] dark:text-white mt-0.5">
                  {fmtPct(mcResult.pfAnalytical)}
                </div>
                <div className="text-[10.5px] text-[#647783] dark:text-[#94A8B6]">
                  Φ(−β) · {mcModel}
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                  {t('شاخص قابلیت اعتماد β', 'Reliability Index β')}
                </div>
                <div className="text-base font-bold text-[#007AFF] mt-0.5">
                  {mcResult.betaAnalytical.toFixed(2)}
                </div>
                <div className="text-[10.5px] text-[#647783] dark:text-[#94A8B6]">
                  MC β̂ = {mcResult.betaEmpirical.toFixed(2)}
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                  {t('ضریب ایمنی مرکزی FS₀', 'Central Safety Factor')}
                </div>
                <div className="text-base font-bold text-[#173B59] dark:text-white mt-0.5">
                  {mcResult.centralFs.toFixed(2)}
                </div>
                <div className="text-[10.5px] text-[#647783] dark:text-[#94A8B6]">
                  {mcResult.betaAnalytical >= 3.0
                    ? t('سطح ایمن سازه‌ای (β≥3)', 'Target RC/Steel (β≥3)')
                    : mcResult.betaAnalytical >= 2.0
                    ? t('ایمنی متوسط (2≤β<3)', 'Moderate (2≤β<3)')
                    : t('ریسک بالا (β<2)', 'High risk (β<2)')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: LAB 13 — OLS REGRESSION, OUTLIERS & RESIDUAL DIAGNOSTICS     */}
      {/* =================================================================== */}
      {activeTab === 'regression_lab' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls */}
          <div className="lg:col-span-4 space-y-3.5">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#173B59] dark:text-white">
                {t('مجموعه‌داده آزمایشگاهی (فرضی)', 'Hypothetical Lab Dataset')}
              </div>
              <div className="space-y-1.5">
                {REGRESSION_DATASETS.map((ds) => (
                  <button
 key={ds.id}
 type="button"
 onClick={() => handleSelectRegDataset(ds.id)}
 className={`w-full text-start px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
 regDatasetId === ds.id
 ? 'bg-[#173B59] border-[#173B59] text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] border-[#647783]/20 dark:border-[#243B4E] text-[#173B59] dark:text-[#CBD6DF] hover:border-[#007AFF]/65'
 }`}
 >
                    {uiLang === 'fa' ? ds.titleFa : ds.titleEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/18 dark:border-[#243B4E] p-3.5 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#173B59] dark:text-slate-200">
                  {t('درجه چندجمله‌ای برازش', 'Polynomial Degree')}
                </span>
                <div className="flex items-center gap-1">
                  {([1, 2, 3] as const).map((deg) => (
                    <button
 key={deg}
 type="button"
 onClick={() => setRegDegree(deg)}
 className={`px-2.5 py-1 rounded-lg font-mono-tabular text-[11px] font-bold cursor-pointer ${
 regDegree === deg
 ? 'bg-[#173B59] text-white'
 : 'bg-white dark:bg-[#122333] text-[#647783] border border-[#647783]/20 dark:border-[#243B4E]'
 }`}
 >
                      {deg === 1 ? t('خطی (۱)', 'Linear (1)') : deg === 2 ? t('درجه ۲', 'Quad (2)') : t('درجه ۳', 'Cubic (3)')}
                    </button>
                  ))}
                </div>
              </div>

              <button
 type="button"
 onClick={() => setIncludeOutlier((v) => !v)}
 className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
 includeOutlier
 ? 'bg-rose-600 border-rose-600 text-white'
 : 'bg-white dark:bg-[#122333] border-[#007AFF]/70 text-[#173B59] dark:text-[#64B5FF] hover:bg-[#F2F8FF] dark:hover:bg-[#182C3F]'
 }`}
 >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  {includeOutlier
                    ? t('حذف داده پرت آزمایشگاهی (Outlier)', 'Remove Lab Outlier')
                    : t('افزودن یک داده پرت (مشاهده اثر اهرمی)', 'Inject Lab Outlier (See Leverage)')}
                </span>
              </button>

              {/* Add Custom Point */}
              <div className="pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] space-y-2">
                <div className="font-semibold text-[#173B59] dark:text-slate-200">
                  {t('افزودن نقطه آزمایشی دلخواه', 'Add Custom Lab Point')}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    step="any"
                    value={newXStr}
                    onChange={(e) => setNewXStr(e.target.value)}
                    placeholder="x"
                    className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-xs font-mono-tabular"
                  />
                  <input
                    type="number"
                    step="any"
                    value={newYStr}
                    onChange={(e) => setNewYStr(e.target.value)}
                    placeholder="y"
                    className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-xs font-mono-tabular"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
 type="button"
 onClick={handleAddCustomPoint}
 className="flex-1 min-h-[36px] px-3 py-1 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
 >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('افزودن نقطه', 'Add Point')}</span>
                  </button>
                  {customPoints.length > 0 && (
                    <button
 type="button"
 onClick={() => setCustomPoints([])}
 className="min-h-[36px] px-3 py-1 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-xs font-semibold text-[#647783] hover:text-[#173B59] cursor-pointer"
 >
                      {t('بازنشانی', 'Reset')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Fitted Curve + Residuals Diagnostic SVG */}
          <div className="lg:col-span-8 space-y-3.5">
            {/* Fitted Equation Bar */}
            <div
              dir="ltr"
              className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] px-3.5 py-2.5 text-center overflow-x-auto"
            >
              <TextbookMath expr={regResult.equationLatex} displayMode={false} size="sm" />
            </div>

            {/* Scatter & Fitted Curve */}
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#173B59] dark:text-slate-200">
                <span>{uiLang === 'fa' ? regDataset.yLabelFa : regDataset.yLabelEn}</span>
                <span className="text-[#647783] dark:text-[#94A8B6]">
                  {uiLang === 'fa' ? regDataset.xLabelFa : regDataset.xLabelEn}
                </span>
              </div>
              <svg viewBox={`0 0 ${regSvg.W} ${regSvg.H}`} className="w-full h-52 select-none">
                <line x1={regSvg.padL} y1={regSvg.padT + regSvg.plotH} x2={regSvg.W - regSvg.padR} y2={regSvg.padT + regSvg.plotH} stroke="#64748B" strokeWidth="1.3" />
                <line x1={regSvg.padL} y1={regSvg.padT} x2={regSvg.padL} y2={regSvg.padT + regSvg.plotH} stroke="#64748B" strokeWidth="1.3" />

                {/* Vertical residual stems */}
                {regResult.residuals.map((r, i) => (
                  <line
                    key={`res-${i}`}
                    x1={regSvg.sx(r.x)}
                    y1={regSvg.sy(r.y)}
                    x2={regSvg.sx(r.x)}
                    y2={regSvg.sy(r.yHat)}
                    stroke={r.isOutlier ? '#DC2626' : '#007AFF'}
                    strokeWidth={r.isOutlier ? '2' : '1.4'}
                    strokeDasharray="3 2"
                  />
                ))}

                {/* OLS Fitted Curve */}
                <path d={regSvg.linePath} fill="none" stroke="#173B59" strokeWidth="2.5" />

                {/* Data Points */}
                {regResult.residuals.map((r, i) => (
                  <circle
                    key={`pt-${i}`}
                    cx={regSvg.sx(r.x)}
                    cy={regSvg.sy(r.y)}
                    r={r.isOutlier ? '6' : '4.5'}
                    fill={r.isOutlier ? '#DC2626' : '#007AFF'}
                    stroke="#FFFFFF"
                    strokeWidth="1.4"
                  />
                ))}

                {/* Axis labels */}
                {[0, 0.5, 1].map((frac, i) => {
                  const xv = regSvg.xMin + frac * (regSvg.xMax - regSvg.xMin);
                  return (
                    <text key={i} x={regSvg.sx(xv)} y={regSvg.padT + regSvg.plotH + 16} textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
                      {xv.toFixed(regDatasetId === 'concrete_wc' ? 2 : 0)}
                    </text>
                  );
                })}
              </svg>

              {/* Dedicated Residuals Plot */}
              <div className="pt-2 border-t border-[#647783]/18 dark:border-[#243B4E]">
                <div className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6] mb-1">
                  {t('نمودار تشخیصی باقیمانده‌ها (e_i = y_i − ŷ_i)', 'Residual Diagnostic Plot (e_i = y_i − ŷ_i)')}
                </div>
                <svg viewBox={`0 0 ${regSvg.W} ${regSvg.RH}`} className="w-full h-28 select-none">
                  <line x1={regSvg.padL} y1={regSvg.syE(0)} x2={regSvg.W - regSvg.padR} y2={regSvg.syE(0)} stroke="#64748B" strokeWidth="1.2" strokeDasharray="4 3" />
                  {regResult.residuals.map((r, i) => (
                    <g key={`er-${i}`}>
                      <line
                        x1={regSvg.sx(r.x)}
                        y1={regSvg.syE(0)}
                        x2={regSvg.sx(r.x)}
                        y2={regSvg.syE(r.e)}
                        stroke={r.isOutlier ? '#DC2626' : '#0F766E'}
                        strokeWidth="2"
                      />
                      <circle
                        cx={regSvg.sx(r.x)}
                        cy={regSvg.syE(r.e)}
                        r={r.isOutlier ? '5' : '3.8'}
                        fill={r.isOutlier ? '#DC2626' : '#0F766E'}
                      />
                    </g>
                  ))}
                  <text x={regSvg.padL - 6} y={regSvg.syE(0) + 3} textAnchor="end" className="fill-slate-500 text-[9px] font-mono">
                    0
                  </text>
                </svg>
              </div>
            </div>

            {/* Regression KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono-tabular">
              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">R² / R²_adj</div>
                <div className="text-base font-bold text-[#173B59] dark:text-white mt-0.5">
                  {regResult.r2.toFixed(4)}
                </div>
                <div className="text-[10.5px] text-[#647783] dark:text-[#94A8B6]">
                  adj = {regResult.r2Adj.toFixed(4)}
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                  {t('خطای استاندارد RMSE', 'Std. Error (RMSE)')}
                </div>
                <div className="text-base font-bold text-[#007AFF] mt-0.5">
                  {regResult.rmse.toFixed(3)}
                </div>
                <div className="text-[10.5px] text-[#647783] dark:text-[#94A8B6]">
                  SSE = {regResult.sse.toFixed(2)}
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                  {t('ضریب همبستگی r', 'Pearson r')}
                </div>
                <div className="text-base font-bold text-[#173B59] dark:text-white mt-0.5">
                  {regResult.pearsonR.toFixed(4)}
                </div>
                <div className="text-[10.5px] text-[#647783] dark:text-[#94A8B6]">
                  n = {activeRegPoints.length}
                </div>
              </div>

              <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">
                  {regResult.mohrCohesionKpa !== undefined
                    ? t('پارامتر موهر-کولمب', 'Mohr-Coulomb Fit')
                    : t('تشخیص برازش', 'Fit Assessment')}
                </div>
                <div className="text-sm font-bold text-[#173B59] dark:text-[#64B5FF] mt-1">
                  {regResult.mohrCohesionKpa !== undefined
                    ? `c=${regResult.mohrCohesionKpa.toFixed(1)} kPa · φ=${regResult.mohrPhiDeg?.toFixed(1)}°`
                    : regResult.r2 > 0.96
                    ? t('برازش قوی', 'Strong Fit')
                    : regResult.r2 > 0.85
                    ? t('برازش قابل قبول', 'Moderate Fit')
                    : t('پراکندگی/پرتی بالا', 'High Scatter/Outlier')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expandable Theory & Formula Verification Drawer */}
      <div className="border-t border-[#647783]/18 dark:border-[#243B4E] pt-3">
        <button
 type="button"
 onClick={() => setShowTheory((v) => !v)}
 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
          <Activity className="w-3.5 h-3.5 text-[#007AFF]" />
          <span>{t('فرمول‌های دقیق به‌کاررفته در این آزمایشگاه', 'Exact Equations Used in This Lab')}</span>
          {showTheory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {showTheory && (
          <div className="mt-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/18 dark:border-[#243B4E] p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <div className="font-bold text-[#173B59] dark:text-white">{t('فاصله اطمینان و صدک ۵٪', 'CI & 5% Fractile')}</div>
              <div dir="ltr" className="overflow-x-auto">
                <TextbookMath expr="\bar{x} \pm t_{\alpha/2,\,n-1}\frac{s}{\sqrt{n}}" displayMode={false} size="xs" />
              </div>
              <p className="text-[#647783] dark:text-[#94A8B6] leading-relaxed">
                <RichMathText text={t('در کنترل کیفیت بتن، افزایش تعداد نمونه‌ها عرض فاصله اطمینان را با نسبت $1/\\sqrt{n}$ کوچک می‌کند.', 'Increasing sample size $n$ shrinks confidence interval width as $1/\\sqrt{n}$.')} />
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="font-bold text-[#173B59] dark:text-white">{t('شاخص قابلیت اعتماد β و مونت‌کارلو', 'Reliability Index β & MC')}</div>
              <div dir="ltr" className="overflow-x-auto">
                <TextbookMath expr="\beta = \frac{\mu_R - \mu_S}{\sqrt{\sigma_R^2 + \sigma_S^2}}, \quad \hat{P}_f = \frac{N_f}{N}" displayMode={false} size="xs" />
              </div>
              <p className="text-[#647783] dark:text-[#94A8B6] leading-relaxed">
                <RichMathText text={t('خطای استاندارد تخمین مونت‌کارلو برابر $\\sqrt{\\hat{P}_f(1-\\hat{P}_f)/N}$ است؛ برای $P_f$ خیلی کوچک به $N$ بسیار بزرگ نیاز است.', 'Monte Carlo standard error scales as $\\sqrt{\\hat{P}_f(1-\\hat{P}_f)/N}$.')} />
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="font-bold text-[#173B59] dark:text-white">{t('کمترین مربعات OLS و باقیمانده', 'OLS Regression & Residuals')}</div>
              <div dir="ltr" className="overflow-x-auto">
                <TextbookMath expr="\hat{\mathbf{b}} = (\mathbf{X}^T\mathbf{X})^{-1}\mathbf{X}^T\mathbf{y}, \quad R^2 = 1 - \frac{\text{SSE}}{\text{SST}}" displayMode={false} size="xs" />
              </div>
              <p className="text-[#647783] dark:text-[#94A8B6] leading-relaxed">
                <RichMathText text={t('حتی با $R^2$ بالا باید نمودار باقیمانده‌ها $e_i$ بررسی شود تا الگوی غیرخطی یا داده پرت پنهان نماند.', 'Always inspect the residual plot $e_i$ alongside $R^2$ to catch nonlinearity or high-leverage outliers.')} />
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
