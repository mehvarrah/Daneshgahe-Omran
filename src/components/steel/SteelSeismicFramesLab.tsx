import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Compass,
  Layers,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  computeCyclicHysteresisResponse,
  computeEbfLinkDesign,
  computeLateralSystemComparator,
  computePlanTorsion,
  computeScwbCheck,
  computeStabilityBracing,
  SEISMIC_SYSTEM_SPECS,
  type HysteresisFuseType,
  type SeismicSystemType,
  type SteelDesignMethod,
} from '../../lib/steel/steel_seismic_frames_engine';

export type SteelSeismicTabId =
  | 'mrf_cbf_ebf_compare'
  | 'cyclic_hysteresis'
  | 'ebf_link_scwb'
  | 'stability_bracing_torsion';

interface SteelSeismicFramesLabProps {
  langMode: LangMode;
  defaultTab?: SteelSeismicTabId;
}

const fmt = (v: number, digits = 2): string =>
  Number.isFinite(v) ? v.toFixed(digits) : '—';

export const SteelSeismicFramesLab: React.FC<SteelSeismicFramesLabProps> = ({
  langMode,
  defaultTab = 'mrf_cbf_ebf_compare',
}) => {
  const isFa = langMode !== 'en';
  const t = (fa: string, en: string) => (isFa ? fa : en);

  const [activeTab, setActiveTab] = useState<SteelSeismicTabId>(defaultTab);

  /* ── Tab 1: Lateral System Comparator & Direct Analysis (P-Delta) ── */
  const [sysType, setSysType] = useState<SeismicSystemType>('SCBF');
  const [designMethod, setDesignMethod] = useState<SteelDesignMethod>('LRFD');
  const [applyReduction, setApplyReduction] = useState<boolean>(true);
  const [storyHeightMm, setStoryHeightMm] = useState<number>(4000);
  const [bayWidthMm, setBayWidthMm] = useState<number>(6000);
  const [lateralShearKn, setLateralShearKn] = useState<number>(450);
  const [storyGravityKn, setStoryGravityKn] = useState<number>(3600);
  const [braceAreaMm2, setBraceAreaMm2] = useState<number>(4800);
  const [braceSlenderness, setBraceSlenderness] = useState<number>(85);
  const [ebfLinkLenMm, setEbfLinkLenMm] = useState<number>(950);

  const lateralRes = useMemo(
    () =>
      computeLateralSystemComparator({
        systemType: sysType,
        storyHeightMm,
        bayWidthMm,
        columnIxMm4: 276.9e6, // HEB 320 / W14x90
        beamIxMm4: 337.4e6, // IPE 450 / W18x76
        braceAreaMm2,
        braceSlenderness,
        linkLengthMm: ebfLinkLenMm,
        linkWebAreaMm2: 3950,
        FyMpa: 345,
        Ry: 1.1,
        lateralShearKn,
        storyGravityKn,
        designMethod,
        applyDirectAnalysisReduction: applyReduction,
        tauB: 1.0,
      }),
    [
      sysType,
      storyHeightMm,
      bayWidthMm,
      braceAreaMm2,
      braceSlenderness,
      ebfLinkLenMm,
      lateralShearKn,
      storyGravityKn,
      designMethod,
      applyReduction,
    ]
  );

  /* ── Tab 2: Cyclic Hysteresis & Energy Dissipation (Virtual Lab #18) ── */
  const [fuseType, setFuseType] = useState<HysteresisFuseType>('EBF_LINK');
  const [compareScbfOverlay, setCompareScbfOverlay] = useState<boolean>(true);
  const [yieldForceKn, setYieldForceKn] = useState<number>(500);
  const [yieldDispMm, setYieldDispMm] = useState<number>(12);
  const [targetDuctility, setTargetDuctility] = useState<number>(4.0);
  const [hystSlenderness, setHystSlenderness] = useState<number>(95);

  const hystRes = useMemo(
    () =>
      computeCyclicHysteresisResponse({
        fuseType,
        yieldForceKn,
        yieldDispMm,
        targetDuctility,
        braceSlenderness: hystSlenderness,
      }),
    [fuseType, yieldForceKn, yieldDispMm, targetDuctility, hystSlenderness]
  );

  const scbfRefRes = useMemo(
    () =>
      computeCyclicHysteresisResponse({
        fuseType: 'SCBF_BRACE',
        yieldForceKn,
        yieldDispMm,
        targetDuctility,
        braceSlenderness: hystSlenderness,
      }),
    [yieldForceKn, yieldDispMm, targetDuctility, hystSlenderness]
  );

  /* ── Tab 3: EBF Link Classifier & Strong-Column/Weak-Beam (SCWB) ── */
  const [linkLengthMm, setLinkLengthMm] = useState<number>(950);
  const [linkDMm, setLinkDMm] = useState<number>(450);
  const [linkTfMm, setLinkTfMm] = useState<number>(14.6);
  const [linkTwMm, setLinkTwMm] = useState<number>(9.4);
  const [linkZxCm3, setLinkZxCm3] = useState<number>(1702); // IPE 450 Zx = 1702 cm^3
  const [linkFyMpa, setLinkFyMpa] = useState<number>(345);

  const ebfRes = useMemo(
    () =>
      computeEbfLinkDesign({
        linkLengthMm,
        dMm: linkDMm,
        tfMm: linkTfMm,
        twMm: linkTwMm,
        ZxMm3: linkZxCm3 * 1000,
        FyMpa: linkFyMpa,
        Ry: 1.1,
      }),
    [linkLengthMm, linkDMm, linkTfMm, linkTwMm, linkZxCm3, linkFyMpa]
  );

  const [scwbColZcCm3, setScwbColZcCm3] = useState<number>(2149); // HEB 320 Zx
  const [scwbColAgCm2, setScwbColAgCm2] = useState<number>(161.3);
  const [scwbColPucKn, setScwbColPucKn] = useState<number>(1450);
  const [scwbBeamZbCm3, setScwbBeamZbCm3] = useState<number>(1307); // IPE 400 Zx
  const [scwbNumBeams, setScwbNumBeams] = useState<1 | 2>(2);
  const [scwbMuvKnm, setScwbMuvKnm] = useState<number>(55);

  const scwbRes = useMemo(
    () =>
      computeScwbCheck({
        colZxMm3: scwbColZcCm3 * 1000,
        colAgMm2: scwbColAgCm2 * 100,
        colFycMpa: 345,
        colAxialPucKn: scwbColPucKn,
        numColumns: 2,
        beamZbMm3: scwbBeamZbCm3 * 1000,
        beamFybMpa: 345,
        beamRy: 1.1,
        beamMuvKnm: scwbMuvKnm,
        numBeams: scwbNumBeams,
      }),
    [scwbColZcCm3, scwbColAgCm2, scwbColPucKn, scwbBeamZbCm3, scwbNumBeams, scwbMuvKnm]
  );

  /* ── Tab 4: Stability Bracing (Appendix 6) & Plan Torsion (CM vs CR) ── */
  const [braceMethod, setBraceMethod] = useState<SteelDesignMethod>('LRFD');
  const [colPrKn, setColPrKn] = useState<number>(2200);
  const [colLbMm, setColLbMm] = useState<number>(3600);
  const [beamMrKnm, setBeamMrKnm] = useState<number>(420);
  const [beamHoMm, setBeamHoMm] = useState<number>(435);
  const [beamLbMm, setBeamLbMm] = useState<number>(2400);
  const [doubleCurvature, setDoubleCurvature] = useState<boolean>(false);

  const stabRes = useMemo(
    () =>
      computeStabilityBracing({
        designMethod: braceMethod,
        colRequiredAxialPrKn: colPrKn,
        colUnbracedLengthLbMm: colLbMm,
        beamRequiredMomentMrKnm: beamMrKnm,
        beamFlangeCentroidHoMm: beamHoMm,
        beamUnbracedLengthLbMm: beamLbMm,
        isDoubleCurvature: doubleCurvature,
      }),
    [braceMethod, colPrKn, colLbMm, beamMrKnm, beamHoMm, beamLbMm, doubleCurvature]
  );

  const [kWest, setKWest] = useState<number>(85);
  const [kMid, setKMid] = useState<number>(40);
  const [kEast, setKEast] = useState<number>(25);
  const [cmPosM, setCmPosM] = useState<number>(12.0);
  const planWidthM = 24.0;

  const torsionRes = useMemo(
    () =>
      computePlanTorsion({
        planWidthM,
        cmPosM,
        storyShearKn: 600,
        lines: [
          { id: 'L1', labelFa: 'محور غربی (A)', posM: 0, stiffnessKnPerMm: kWest },
          { id: 'L2', labelFa: 'محور میانی (B)', posM: 12, stiffnessKnPerMm: kMid },
          { id: 'L3', labelFa: 'محور شرقی (C)', posM: 24, stiffnessKnPerMm: kEast },
        ],
      }),
    [kWest, kMid, kEast, cmPosM]
  );

  const resetActiveTab = () => {
    if (activeTab === 'mrf_cbf_ebf_compare') {
      setSysType('SCBF');
      setDesignMethod('LRFD');
      setApplyReduction(true);
      setStoryHeightMm(4000);
      setBayWidthMm(6000);
      setLateralShearKn(450);
      setStoryGravityKn(3600);
      setBraceAreaMm2(4800);
      setBraceSlenderness(85);
      setEbfLinkLenMm(950);
    } else if (activeTab === 'cyclic_hysteresis') {
      setFuseType('EBF_LINK');
      setCompareScbfOverlay(true);
      setYieldForceKn(500);
      setYieldDispMm(12);
      setTargetDuctility(4.0);
      setHystSlenderness(95);
    } else if (activeTab === 'ebf_link_scwb') {
      setLinkLengthMm(950);
      setLinkDMm(450);
      setLinkTfMm(14.6);
      setLinkTwMm(9.4);
      setLinkZxCm3(1702);
      setLinkFyMpa(345);
      setScwbColZcCm3(2149);
      setScwbColAgCm2(161.3);
      setScwbColPucKn(1450);
      setScwbBeamZbCm3(1307);
      setScwbNumBeams(2);
      setScwbMuvKnm(55);
    } else {
      setBraceMethod('LRFD');
      setColPrKn(2200);
      setColLbMm(3600);
      setBeamMrKnm(420);
      setBeamHoMm(435);
      setBeamLbMm(2400);
      setDoubleCurvature(false);
      setKWest(85);
      setKMid(40);
      setKEast(25);
      setCmPosM(12.0);
    }
  };

  /* ── SVG Helper: Hysteresis Coordinate Mapping ── */
  const mapHystSvg = (pts: { dispMm: number; forceKn: number }[]) => {
    const maxD = Math.max(hystRes.maxDispMm, scbfRefRes.maxDispMm) * 1.15;
    const maxF = Math.max(
      hystRes.peakTensionKn,
      hystRes.peakCompressionKn,
      scbfRefRes.peakTensionKn,
      yieldForceKn * 1.45
    );
    return pts
      .map((p, idx) => {
        const x = 190 + (p.dispMm / maxD) * 150;
        const y = 115 - (p.forceKn / maxF) * 88;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ') + ' Z';
  };

  const tabs: { id: SteelSeismicTabId; icon: React.ReactNode; fa: string; en: string }[] = [
    {
      id: 'mrf_cbf_ebf_compare',
      icon: <Building2 className="w-4 h-4 shrink-0" />,
      fa: 'مقایسه سیستم‌های جانبی و P–Δ',
      en: 'MRF/SCBF/EBF & P–Δ',
    },
    {
      id: 'cyclic_hysteresis',
      icon: <Activity className="w-4 h-4 shrink-0" />,
      fa: 'هیسترزیس چرخه‌ای و انرژی',
      en: 'Cyclic Hysteresis Lab',
    },
    {
      id: 'ebf_link_scwb',
      icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
      fa: 'تیر پیوند EBF و ضابطه SCWB',
      en: 'EBF Link & SCWB',
    },
    {
      id: 'stability_bracing_torsion',
      icon: <Compass className="w-4 h-4 shrink-0" />,
      fa: 'مهاربندی پایداری و پیچش پلان',
      en: 'Stability Bracing & Torsion',
    },
  ];

  // Visual sway offset for Tab 1 SVG (clamped cleanly for visual inspection)
  const visualSwayPx = Math.min(34, Math.max(4, lateralRes.firstOrderDriftUnreducedMm * 1.8));
  const maxCompStiff = Math.max(...lateralRes.comparisonAllFour.map((c) => c.elasticStiffnessKnPerMm), 1);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] overflow-hidden shadow-xs">
      {/* Header Chrome — Navy #173B59 + Gold #007AFF */}
      <div className="bg-[#173B59] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs text-[#64B5FF] font-semibold">
            <Layers className="w-4 h-4 shrink-0" />
            <span>
              {t(
                'آزمایشگاه مجازی طراحی لرزه‌ای، مهاربندی و پایداری جانبی فولاد',
                'Interactive Steel Seismic, Bracing & Lateral Stability Lab'
              )}
            </span>
          </div>
          <p className="text-xs text-slate-200/90">
            {t(
              'آزمایشگاه‌های شماره ۱۷ و ۱۸ · مبنای محاسبات: ANSI/AISC 341-22 و AISC 360-22 (فصل C و پیوست ۶)',
              'Virtual Labs #17 & #18 · ANSI/AISC 341-22 & AISC 360-22 (Chapter C & Appendix 6)'
            )}
          </p>
        </div>
        <button
 type="button"
 onClick={resetActiveTab}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
 >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('بازنشانی', 'Reset')}</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 px-4 py-3 bg-[#F4F6F8] dark:bg-[#0B1722] border-b border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 active
 ? 'bg-[#173B59] text-white shadow-xs'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 }`}
 >
              <span className={active ? 'text-[#007AFF]' : 'text-[#647783]'}>{tab.icon}</span>
              <span>{t(tab.fa, tab.en)}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-6">
        {/* ======================== TAB 1: MRF vs SCBF vs EBF vs BRBF + P-Delta ======================== */}
        {activeTab === 'mrf_cbf_ebf_compare' && (
          <div className="space-y-5">
            {/* Presets & System Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(['SMF', 'IMF', 'OMF', 'SCBF', 'EBF', 'BRBF'] as SeismicSystemType[]).map((sys) => (
                  <button
 key={sys}
 type="button"
 onClick={() => setSysType(sys)}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 sysType === sys
 ? 'bg-[#173B59] text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 }`}
 >
                    {sys}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
 type="button"
 onClick={() => setDesignMethod(designMethod === 'LRFD' ? 'ASD' : 'LRFD')}
 className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1722] font-bold text-[#173B59] dark:text-[#64B5FF] whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {designMethod === 'LRFD' ? 'LRFD (α = 1.0)' : 'ASD (α = 1.6)'}
                </button>
                <button
 type="button"
 onClick={() => setApplyReduction((p) => !p)}
 className={`px-3 py-1.5 rounded-lg border font-bold whitespace-nowrap shrink-0 cursor-pointer ${
 applyReduction
 ? 'border-[#173B59] bg-[#173B59] text-white'
 : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-slate-600 dark:text-slate-300'
 }`}
 >
                  {applyReduction ? t('تحلیل مستقیم 0.8τb فعال', 'Direct Analysis 0.8τb ON') : t('سختی اسمی 1.0EI', 'Nominal 1.0EI')}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Controls */}
              <div className="lg:col-span-5 space-y-3.5 bg-[#F4F6F8] dark:bg-[#0B1722] p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <div className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {lateralRes.meta.labelFa} · R={lateralRes.meta.R} · Ω₀={lateralRes.meta.Omega0} · Cd={lateralRes.meta.Cd}
                </div>
                <p className="text-[11px] text-[#647783] dark:text-slate-400 leading-relaxed">
                  {lateralRes.meta.fuseMechanismFa}
                </p>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">{t('ارتفاع طبقه H (mm)', 'Story Height H (mm)')}</span>
                    <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{storyHeightMm} mm</span>
                  </div>
                  <input
                    type="range"
                    min={3000}
                    max={6000}
                    step={200}
                    value={storyHeightMm}
                    onChange={(e) => setStoryHeightMm(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">{t('عرض دهانه L (mm)', 'Bay Width L (mm)')}</span>
                    <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{bayWidthMm} mm</span>
                  </div>
                  <input
                    type="range"
                    min={4000}
                    max={9000}
                    step={250}
                    value={bayWidthMm}
                    onChange={(e) => setBayWidthMm(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">{t('برش طبقه V (kN)', 'Story Shear V (kN)')}</span>
                    <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{lateralShearKn} kN</span>
                  </div>
                  <input
                    type="range"
                    min={150}
                    max={1200}
                    step={25}
                    value={lateralShearKn}
                    onChange={(e) => setLateralShearKn(Number(e.target.value))}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">{t('بار ثقلی کل طبقه Pstory (kN)', 'Total Story Gravity Pstory (kN)')}</span>
                    <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{storyGravityKn} kN</span>
                  </div>
                  <input
                    type="range"
                    min={1000}
                    max={12000}
                    step={200}
                    value={storyGravityKn}
                    onChange={(e) => setStoryGravityKn(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                {(sysType === 'SCBF' || sysType === 'EBF' || sysType === 'BRBF') && (
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700 dark:text-slate-300">{t('سطح مقطع مهاربند Abr (mm²)', 'Brace Area Abr (mm²)')}</span>
                      <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{braceAreaMm2} mm²</span>
                    </div>
                    <input
                      type="range"
                      min={1800}
                      max={10000}
                      step={200}
                      value={braceAreaMm2}
                      onChange={(e) => setBraceAreaMm2(Number(e.target.value))}
                      className="w-full accent-[#173B59]"
                    />
                  </label>
                )}

                {sysType === 'SCBF' && (
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700 dark:text-slate-300">{t('لاغری مهاربند KL/r', 'Brace Slenderness KL/r')}</span>
                      <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{braceSlenderness}</span>
                    </div>
                    <input
                      type="range"
                      min={40}
                      max={170}
                      step={5}
                      value={braceSlenderness}
                      onChange={(e) => setBraceSlenderness(Number(e.target.value))}
                      className="w-full accent-[#007AFF]"
                    />
                  </label>
                )}

                {sysType === 'EBF' && (
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700 dark:text-slate-300">{t('طول تیر پیوند e (mm)', 'EBF Link Length e (mm)')}</span>
                      <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{ebfLinkLenMm} mm</span>
                    </div>
                    <input
                      type="range"
                      min={450}
                      max={2200}
                      step={50}
                      value={ebfLinkLenMm}
                      onChange={(e) => setEbfLinkLenMm(Number(e.target.value))}
                      className="w-full accent-[#007AFF]"
                    />
                  </label>
                )}
              </div>

              {/* Live SVG Frame & Comparison */}
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                  <svg viewBox="0 0 460 215" className="w-full h-auto" role="img" aria-label="Deformed Steel Frame and Stiffness Comparison">
                    {/* Left: Deformed Frame */}
                    <text x="125" y="18" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[10px] font-bold">
                      {sysType} · Δ₁={fmt(lateralRes.firstOrderDriftUnreducedMm, 1)} mm · B₂={fmt(lateralRes.B2, 3)}
                    </text>

                    {/* Ground */}
                    <line x1="36" y1="184" x2="215" y2="184" stroke="#647783" strokeWidth="2.5" />

                    {/* Undeformed ghost frame */}
                    <line x1="60" y1="184" x2="60" y2="54" stroke="#647783" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 3" />
                    <line x1="184" y1="184" x2="184" y2="54" stroke="#647783" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 3" />
                    <line x1="60" y1="54" x2="184" y2="54" stroke="#647783" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 3" />

                    {/* Lateral Force V + Notional Load Ni */}
                    <line x1="14" y1="54" x2={52 + visualSwayPx} y2="54" stroke="#B91C1C" strokeWidth="2.4" />
                    <polygon points={`${58 + visualSwayPx},54 ${49 + visualSwayPx},49 ${49 + visualSwayPx},59`} fill="#B91C1C" />
                    <text x="34" y="45" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-bold">
                      V+Nᵢ
                    </text>

                    {/* Deformed columns & beam */}
                    <line x1="60" y1="184" x2={60 + visualSwayPx} y2="54" stroke="#173B59" strokeWidth="4" />
                    <line x1="184" y1="184" x2={184 + visualSwayPx} y2="54" stroke="#173B59" strokeWidth="4" />
                    <line x1={60 + visualSwayPx} y1="54" x2={184 + visualSwayPx} y2="54" stroke="#173B59" strokeWidth="4" />

                    {/* System-specific fuse rendering */}
                    {(sysType === 'SMF' || sysType === 'IMF' || sysType === 'OMF') && (
                      <>
                        <circle cx={78 + visualSwayPx} cy="54" r="6" fill="#007AFF" fillOpacity="0.45" stroke="#007AFF" strokeWidth="2" />
                        <circle cx={166 + visualSwayPx} cy="54" r="6" fill="#007AFF" fillOpacity="0.45" stroke="#007AFF" strokeWidth="2" />
                        <text x={122 + visualSwayPx} y="76" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">
                          Flexural Plastic Hinges
                        </text>
                      </>
                    )}

                    {sysType === 'SCBF' && (
                      <>
                        {/* Left brace in tension */}
                        <line x1="60" y1="184" x2={122 + visualSwayPx} y2="54" stroke="#173B59" strokeWidth="3" />
                        {/* Right brace buckled in compression */}
                        <path
                          d={`M 184 184 Q ${168 + visualSwayPx * 0.5} 112 ${122 + visualSwayPx} 54`}
                          fill="none"
                          stroke="#B91C1C"
                          strokeWidth="2.8"
                          strokeDasharray="4 2"
                        />
                        {/* Unbalanced vertical chevron force */}
                        <line x1={122 + visualSwayPx} y1="56" x2={122 + visualSwayPx} y2="82" stroke="#007AFF" strokeWidth="2.6" />
                        <polygon
                          points={`${122 + visualSwayPx},88 ${117 + visualSwayPx},79 ${127 + visualSwayPx},79`}
                          fill="#007AFF"
                        />
                        <text x={122 + visualSwayPx} y="102" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">
                          Punb={fmt(lateralRes.chevronUnbalancedForceKn, 0)} kN
                        </text>
                      </>
                    )}

                    {sysType === 'BRBF' && (
                      <>
                        {/* Encased non-buckling BRB sleeves */}
                        <line x1="60" y1="184" x2={122 + visualSwayPx} y2="54" stroke="#647783" strokeWidth="7" strokeOpacity="0.45" />
                        <line x1="60" y1="184" x2={122 + visualSwayPx} y2="54" stroke="#007AFF" strokeWidth="2.8" />
                        <line x1="184" y1="184" x2={122 + visualSwayPx} y2="54" stroke="#647783" strokeWidth="7" strokeOpacity="0.45" />
                        <line x1="184" y1="184" x2={122 + visualSwayPx} y2="54" stroke="#007AFF" strokeWidth="2.8" />
                        <text x={122 + visualSwayPx} y="156" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[8px] font-bold">
                          No Buckling · Balanced Core
                        </text>
                      </>
                    )}

                    {sysType === 'EBF' && (
                      <>
                        <line x1="60" y1="184" x2={106 + visualSwayPx} y2="54" stroke="#647783" strokeWidth="3.2" />
                        <line x1="184" y1="184" x2={138 + visualSwayPx} y2="54" stroke="#647783" strokeWidth="3.2" />
                        <line x1={106 + visualSwayPx} y1="54" x2={138 + visualSwayPx} y2="54" stroke="#007AFF" strokeWidth="6.5" />
                        <text x={122 + visualSwayPx} y="75" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8.5px] font-bold">
                          Link e={ebfLinkLenMm} mm
                        </text>
                      </>
                    )}

                    {/* Divider */}
                    <line x1="242" y1="18" x2="242" y2="196" stroke="#647783" strokeOpacity="0.3" strokeDasharray="3 3" />

                    {/* Right: 4-System Stiffness Bar Comparison */}
                    <text x="350" y="18" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9.5px] font-bold">
                      {t('مقایسه سختی جانبی الاستیک Klat (kN/mm)', 'Elastic Lateral Stiffness Klat (kN/mm)')}
                    </text>
                    {lateralRes.comparisonAllFour.map((item, idx) => {
                      const y = 38 + idx * 40;
                      const barW = Math.max(8, (item.elasticStiffnessKnPerMm / maxCompStiff) * 145);
                      const isSel = item.systemType === sysType;
                      return (
                        <g key={item.systemType}>
                          <text x="252" y={y + 12} className="fill-[#173B59] dark:fill-slate-200 text-[9px] font-bold">
                            {item.systemType}
                          </text>
                          <rect
                            x="292"
                            y={y + 2}
                            width={barW}
                            height="14"
                            rx="3"
                            fill={isSel ? '#007AFF' : '#173B59'}
                            fillOpacity={isSel ? 0.95 : 0.72}
                          />
                          <text x={298 + barW} y={y + 12} className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-bold">
                            {fmt(item.elasticStiffnessKnPerMm, 1)}
                          </text>
                          <text x="292" y={y + 27} className="fill-[#647783] dark:fill-slate-400 text-[7.5px]">
                            ΔM/H={(item.inelasticDriftRatio * 100).toFixed(2)}% · B₂={fmt(item.B2, 2)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Status Banner — Dual Coded */}
                <div
                  className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs ${
                    lateralRes.isUnstable || !lateralRes.driftPass
                      ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                      : lateralRes.B2 > 1.5
                        ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                        : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  }`}
                >
                  {lateralRes.isUnstable || !lateralRes.driftPass ? (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  ) : lateralRes.B2 > 1.5 ? (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  )}
                  <div className="space-y-0.5">
                    <div className="font-bold">
                      {lateralRes.isUnstable
                        ? t('ناپایداری بحرانی طبقه (α·Pstory ≥ Pe,story) — سازه دچار کمانش جانبی می‌شود!', 'CRITICAL STORY INSTABILITY (α·Pstory ≥ Pe,story)!')
                        : !lateralRes.driftPass
                          ? t(
                              `کنترل دریفت غیرالاستیک لرزه‌ای مردود: ${(lateralRes.inelasticDriftRatio * 100).toFixed(2)}% > 2.00%`,
                              `Inelastic Seismic Drift FAIL: ${(lateralRes.inelasticDriftRatio * 100).toFixed(2)}% > 2.00%`
                            )
                          : t(
                              `کنترل دریفت و پایداری مرتبه دوم تأیید شد (ΔM/H = ${(lateralRes.inelasticDriftRatio * 100).toFixed(2)}% ≤ 2.00%)`,
                              `Drift & P–Δ Stability PASS (ΔM/H = ${(lateralRes.inelasticDriftRatio * 100).toFixed(2)}% ≤ 2.00%)`
                            )}
                    </div>
                    <p className="text-[11px] opacity-90">
                      {t(
                        'توجه آیین‌نامه‌ای: دریفت لرزه‌ای ΔM با سختی کاهش‌نیافته (1.0 EI) و ضریب B₂ تحلیل مستقیم با سختی تقلیل‌یافته (0.8τb) محاسبه شده‌اند.',
                        'Code Note: Seismic drift ΔM uses unreduced (1.0 EI) stiffness, while Direct Analysis B₂ uses reduced (0.8τb) stiffness.'
                      )}
                    </p>
                  </div>
                </div>

                {/* Numerical Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('بار فرضی Nᵢ = 0.002 Yᵢ', 'Notional Load Nᵢ')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">
                      {fmt(lateralRes.notionalLoadNiKn, 2)} kN
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('بار بحرانی طبقه Pe,story', 'Story Buckling Pe,story')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">
                      {fmt(lateralRes.peStoryKn, 0)} kN
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('ضریب تشدید مرتبه دوم B₂', 'Amplifier B₂')}</div>
                    <div className="font-bold text-[#007AFF] text-sm tabular-nums mt-0.5">
                      {lateralRes.isUnstable ? '∞ (Unstable)' : fmt(lateralRes.B2, 3)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('دریفت غیرالاستیک ΔM', 'Inelastic Drift ΔM')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">
                      {fmt(lateralRes.inelasticSeismicDriftMm, 1)} mm ({(lateralRes.inelasticDriftRatio * 100).toFixed(2)}%)
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('نیروی نامتعادل شورون Punb', 'Chevron Unbalanced Punb')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">
                      {fmt(lateralRes.chevronUnbalancedForceKn, 0)} kN
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('لنگر وسط تیر شورون Munb', 'Chevron Beam Munb')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">
                      {fmt(lateralRes.chevronUnbalancedMomentKnm, 0)} kN·m
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 2: CYCLIC HYSTERESIS & ENERGY LAB ======================== */}
        {activeTab === 'cyclic_hysteresis' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'SMF_RBS', label: 'SMF (RBS)' },
                    { id: 'SCBF_BRACE', label: 'SCBF Brace' },
                    { id: 'EBF_LINK', label: 'EBF Shear Link' },
                    { id: 'BRB', label: 'BRB Core' },
                  ] as { id: HysteresisFuseType; label: string }[]
                ).map((item) => (
                  <button
 key={item.id}
 type="button"
 onClick={() => setFuseType(item.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
 fuseType === item.id
 ? 'bg-[#173B59] text-white'
 : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
 }`}
 >
                    {item.label}
                  </button>
                ))}
              </div>
              {fuseType !== 'SCBF_BRACE' && (
                <button
 type="button"
 onClick={() => setCompareScbfOverlay((p) => !p)}
 className={`px-3 py-1.5 rounded-lg border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
 compareScbfOverlay
 ? 'border-rose-600 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
 : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
                  {compareScbfOverlay
                    ? t('مقایسه با حلقه کمانشی SCBF فعال', 'SCBF Buckling Overlay ON')
                    : t('نمایش مقایسه با SCBF', 'Show SCBF Overlay')}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 space-y-3.5 bg-[#F4F6F8] dark:bg-[#0B1722] p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
                <div className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">{hystRes.labelFa}</div>
                <p className="text-[11px] text-[#647783] dark:text-slate-400 leading-relaxed">{hystRes.pinchingSeverityFa}</p>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">{t('نیروی تسلیم Vy (kN)', 'Yield Force Vy (kN)')}</span>
                    <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{yieldForceKn} kN</span>
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={1500}
                    step={50}
                    value={yieldForceKn}
                    onChange={(e) => setYieldForceKn(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">{t('تغییرمکان تسلیم Δy (mm)', 'Yield Displacement Δy (mm)')}</span>
                    <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{yieldDispMm} mm</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    step={1}
                    value={yieldDispMm}
                    onChange={(e) => setYieldDispMm(Number(e.target.value))}
                    className="w-full accent-[#173B59]"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">{t('شکل‌پذیری هدف μ = Δmax/Δy', 'Target Ductility μ')}</span>
                    <span className="font-bold text-[#007AFF] tabular-nums">μ = {fmt(targetDuctility, 1)}</span>
                  </div>
                  <input
                    type="range"
                    min={1.5}
                    max={8.0}
                    step={0.5}
                    value={targetDuctility}
                    onChange={(e) => setTargetDuctility(Number(e.target.value))}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                {(fuseType === 'SCBF_BRACE' || compareScbfOverlay) && (
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700 dark:text-slate-300">{t('لاغری مهاربند SCBF (KL/r)', 'SCBF Slenderness (KL/r)')}</span>
                      <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{hystSlenderness}</span>
                    </div>
                    <input
                      type="range"
                      min={45}
                      max={160}
                      step={5}
                      value={hystSlenderness}
                      onChange={(e) => setHystSlenderness(Number(e.target.value))}
                      className="w-full accent-[#173B59]"
                    />
                  </label>
                )}
              </div>

              {/* Live SVG Hysteresis Canvas */}
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0B1722] p-3">
                  <svg viewBox="0 0 380 230" className="w-full h-auto" role="img" aria-label="Cyclic Hysteresis Force-Displacement Loop">
                    {/* Axes */}
                    <line x1="25" y1="115" x2="355" y2="115" stroke="#647783" strokeWidth="1.2" />
                    <line x1="190" y1="16" x2="190" y2="214" stroke="#647783" strokeWidth="1.2" />
                    <text x="352" y="108" textAnchor="end" className="fill-[#647783] text-[8.5px] font-bold">+Δ (mm)</text>
                    <text x="196" y="22" className="fill-[#647783] text-[8.5px] font-bold">+V (Tension)</text>
                    <text x="196" y="216" className="fill-[#647783] text-[8.5px] font-bold">-V (Comp.)</text>

                    {/* Optional SCBF ghost overlay for direct comparison */}
                    {compareScbfOverlay && fuseType !== 'SCBF_BRACE' && (
                      <path
                        d={mapHystSvg(scbfRefRes.loopPoints)}
                        fill="#B91C1C"
                        fillOpacity="0.10"
                        stroke="#B91C1C"
                        strokeWidth="1.6"
                        strokeDasharray="4 3"
                      />
                    )}

                    {/* Active Fuse Loop */}
                    <path
                      d={mapHystSvg(hystRes.loopPoints)}
                      fill={fuseType === 'SCBF_BRACE' ? '#B91C1C' : '#007AFF'}
                      fillOpacity="0.24"
                      stroke={fuseType === 'SCBF_BRACE' ? '#B91C1C' : '#173B59'}
                      strokeWidth="2.6"
                    />

                    {/* Legend */}
                    <text x="26" y="24" className="fill-[#173B59] dark:fill-[#64B5FF] text-[8.5px] font-bold">
                      {fuseType} · ED = {fmt(hystRes.dissipatedEnergyKj, 1)} kJ · ζeq = {fmt(hystRes.equivalentDampingPct, 1)}%
                    </text>
                    {compareScbfOverlay && fuseType !== 'SCBF_BRACE' && (
                      <text x="26" y="37" className="fill-rose-700 dark:fill-rose-400 text-[8px] font-semibold">
                        SCBF (dashed) · ED = {fmt(scbfRefRes.dissipatedEnergyKj, 1)} kJ · ζeq = {fmt(scbfRefRes.equivalentDampingPct, 1)}%
                      </text>
                    )}
                  </svg>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('انرژی مستهلک ED', 'Energy ED / Cycle')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">
                      {fmt(hystRes.dissipatedEnergyKj, 1)} kJ
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('میرایی معادل ζeq', 'Eq. Damping ζeq')}</div>
                    <div className="font-bold text-[#007AFF] text-sm tabular-nums mt-0.5">
                      {fmt(hystRes.equivalentDampingPct, 1)} %
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('نسبت تقارن Vc/Vt', 'Comp/Tens Ratio')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">
                      {fmt(hystRes.symmetryRatio, 2)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783]">{t('بیشینه تغییرمکان Δmax', 'Max Disp Δmax')}</div>
                    <div className="font-bold text-[#173B59] dark:text-white text-sm tabular-nums mt-0.5">
                      ±{fmt(hystRes.maxDispMm, 1)} mm
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 3: EBF LINK & SCWB CHECKER ======================== */}
        {activeTab === 'ebf_link_scwb' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Panel A: EBF Link Classification (AISC 341 F3) */}
            <div className="space-y-4 p-4 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {t('الف) طبقه‌بندی تیر پیوند EBF (AISC 341 F3)', 'A) EBF Link Classifier (AISC 341 F3)')}
                </h3>
                <div className="flex gap-1">
                  {[
                    { label: 'IPE 360', d: 360, tf: 12.7, tw: 8.0, zx: 1019 },
                    { label: 'IPE 450', d: 450, tf: 14.6, tw: 9.4, zx: 1702 },
                  ].map((p) => (
                    <button
 key={p.label}
 type="button"
 onClick={() => {
 setLinkDMm(p.d);
 setLinkTfMm(p.tf);
 setLinkTwMm(p.tw);
 setLinkZxCm3(p.zx);
 }}
 className="px-2 py-1 rounded-md bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-[#173B59] dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
 >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-300">{t('طول تیر پیوند e (mm)', 'Link Length e (mm)')}</span>
                  <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{linkLengthMm} mm</span>
                </div>
                <input
                  type="range"
                  min={400}
                  max={3000}
                  step={50}
                  value={linkLengthMm}
                  onChange={(e) => setLinkLengthMm(Number(e.target.value))}
                  className="w-full accent-[#007AFF]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-400">d (mm)</span>
                    <span className="font-bold tabular-nums">{linkDMm}</span>
                  </div>
                  <input type="range" min={240} max={600} step={10} value={linkDMm} onChange={(e) => setLinkDMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 dark:text-slate-400">tw (mm)</span>
                    <span className="font-bold tabular-nums">{linkTwMm}</span>
                  </div>
                  <input type="range" min={6} max={16} step={0.2} value={linkTwMm} onChange={(e) => setLinkTwMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
              </div>

              {/* SVG Classification Bar */}
              <svg viewBox="0 0 340 76" className="w-full h-auto" role="img" aria-label="EBF Link Ratio Scale">
                {/* 3 zones along rho = 0..3.6 */}
                <rect x="20" y="24" width="133" height="16" rx="3" fill="#059669" fillOpacity="0.28" stroke="#059669" />
                <rect x="153" y="24" width="83" height="16" rx="3" fill="#007AFF" fillOpacity="0.32" stroke="#007AFF" />
                <rect x="236" y="24" width="84" height="16" rx="3" fill="#B91C1C" fillOpacity="0.22" stroke="#B91C1C" />
                <text x="86" y="35" textAnchor="middle" className="fill-emerald-900 dark:fill-emerald-200 text-[8px] font-bold">Shear ≤ 1.6</text>
                <text x="194" y="35" textAnchor="middle" className="fill-amber-900 dark:fill-amber-200 text-[8px] font-bold">Interm.</text>
                <text x="278" y="35" textAnchor="middle" className="fill-rose-900 dark:fill-rose-200 text-[8px] font-bold">Flex ≥ 2.6</text>

                {/* Live indicator pin */}
                {(() => {
                  const clampedRho = Math.min(3.6, Math.max(0.1, ebfRes.rhoLengthRatio));
                  const pinX = 20 + (clampedRho / 3.6) * 300;
                  return (
                    <g>
                      <line x1={pinX} y1="14" x2={pinX} y2="48" stroke="#173B59" strokeWidth="2.5" />
                      <circle cx={pinX} cy="12" r="4" fill="#007AFF" stroke="#173B59" strokeWidth="1.4" />
                      <text x={pinX} y="62" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[9px] font-bold">
                        ρ = {fmt(ebfRes.rhoLengthRatio, 2)}
                      </text>
                    </g>
                  );
                })()}
              </svg>

              <div className="p-3 rounded-xl bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
                <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">{ebfRes.linkClassFa}</div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] tabular-nums">
                  <div>Vp = <strong>{fmt(ebfRes.VpKn, 1)} kN</strong></div>
                  <div>Mp = <strong>{fmt(ebfRes.MpKnm, 1)} kN·m</strong></div>
                  <div>1.6 Mp/Vp = <strong>{fmt(ebfRes.shearLimitMm, 0)} mm</strong></div>
                  <div>γp,max = <strong>{fmt(ebfRes.maxInelasticRotationRad, 3)} rad</strong></div>
                  <div className="col-span-2 text-[#0066D6] dark:text-[#64B5FF] font-bold">
                    {t('برش طراحی ظرفیتی مهاربند (1.25·Ry·Vn):', 'Capacity Brace Shear (1.25·Ry·Vn):')}{' '}
                    {fmt(ebfRes.capacityDesignShearKn, 1)} kN · s_max ≈ {fmt(ebfRes.maxStiffenerSpacingMm, 0)} mm
                  </div>
                </div>
              </div>
            </div>

            {/* Panel B: Strong-Column / Weak-Beam (SCWB — AISC 341 E3.4a) */}
            <div className="space-y-4 p-4 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {t('ب) ضابطه ستون قوی ـ تیر ضعیف (SCWB)', 'B) Strong-Column / Weak-Beam (SCWB)')}
                </h3>
                <button
 type="button"
 onClick={() => setScwbNumBeams(scwbNumBeams === 2 ? 1 : 2)}
 className="px-2.5 py-1 rounded-md bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-[#173B59] dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {scwbNumBeams === 2 ? t('گره داخلی (۲ تیر)', 'Interior Joint (2 Beams)') : t('گره خارجی (۱ تیر)', 'Exterior Joint (1 Beam)')}
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-300">{t('اساس مقطع پلاستیک ستون Zc (cm³)', 'Column Zc (cm³)')}</span>
                  <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{scwbColZcCm3} cm³</span>
                </div>
                <input type="range" min={800} max={4500} step={50} value={scwbColZcCm3} onChange={(e) => setScwbColZcCm3(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-300">{t('بار محوری فشاری ستون Puc (kN)', 'Column Axial Load Puc (kN)')}</span>
                  <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{scwbColPucKn} kN ({fmt(scwbRes.colAxialRatioPct, 1)}% Fy)</span>
                </div>
                <input type="range" min={200} max={4200} step={50} value={scwbColPucKn} onChange={(e) => setScwbColPucKn(Number(e.target.value))} className="w-full accent-[#007AFF]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-300">{t('اساس مقطع پلاستیک تیر Zb (cm³)', 'Beam Zb (cm³)')}</span>
                  <span className="font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums">{scwbBeamZbCm3} cm³</span>
                </div>
                <input type="range" min={600} max={3200} step={50} value={scwbBeamZbCm3} onChange={(e) => setScwbBeamZbCm3(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              {/* Dual-coded PASS/FAIL Box */}
              <div
                className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                  scwbRes.pass
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-bold">
                    {scwbRes.pass ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-rose-600" />}
                    <span>∑M*pc / ∑M*pb = {fmt(scwbRes.scwbRatio, 2)}</span>
                  </div>
                  <span className="font-bold">{scwbRes.pass ? 'PASS (≥ 1.00)' : 'FAIL (< 1.00)'}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] tabular-nums">
                  <div>∑M*pc = <strong>{fmt(scwbRes.sumMpcStarKnm, 1)} kN·m</strong></div>
                  <div>∑M*pb = <strong>{fmt(scwbRes.sumMpbStarKnm, 1)} kN·m</strong></div>
                </div>
                <p className="text-[11px] opacity-90">{scwbRes.statusFa}</p>
              </div>
            </div>
          </div>
        )}

        {/* ======================== TAB 4: STABILITY BRACING & PLAN TORSION ======================== */}
        {activeTab === 'stability_bracing_torsion' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Panel A: Appendix 6 Stability Bracing */}
            <div className="space-y-4 p-4 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {t('الف) مهاربندی پایداری ستون و تیر (AISC Appendix 6)', 'A) Stability Bracing (AISC Appendix 6)')}
                </h3>
                <button
 type="button"
 onClick={() => setBraceMethod(braceMethod === 'LRFD' ? 'ASD' : 'LRFD')}
 className="px-2.5 py-1 rounded-md bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {braceMethod}
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span>{t('نیروی محوری ستون Pr (kN)', 'Column Axial Force Pr (kN)')}</span>
                  <span className="font-bold tabular-nums">{colPrKn} kN</span>
                </div>
                <input type="range" min={500} max={6000} step={100} value={colPrKn} onChange={(e) => setColPrKn(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span>{t('فاصله مهار جانبی ستون Lbr (mm)', 'Column Brace Spacing Lbr (mm)')}</span>
                  <span className="font-bold tabular-nums">{colLbMm} mm</span>
                </div>
                <input type="range" min={2000} max={6000} step={200} value={colLbMm} onChange={(e) => setColLbMm(Number(e.target.value))} className="w-full accent-[#173B59]" />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs">
                  <span>{t('لنگر موردنیاز تیر Mr (kN·m)', 'Beam Moment Mr (kN·m)')}</span>
                  <span className="font-bold tabular-nums">{beamMrKnm} kN·m</span>
                </div>
                <input type="range" min={100} max={1200} step={20} value={beamMrKnm} onChange={(e) => setBeamMrKnm(Number(e.target.value))} className="w-full accent-[#007AFF]" />
              </label>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 dark:text-slate-300">{t('تیر با انحنای مضاعف (Cd = 2.0)', 'Double Curvature Inflection (Cd = 2.0)')}</span>
                <button
 type="button"
 onClick={() => setDoubleCurvature((p) => !p)}
 className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
 doubleCurvature ? 'bg-[#173B59] text-white' : 'bg-white dark:bg-[#122333] border border-slate-300 dark:border-slate-700'
 }`}
 >
                  {doubleCurvature ? 'Cd = 2.0' : 'Cd = 1.0'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="text-[11px] font-bold text-[#173B59] dark:text-[#93C0E0]">{t('مهار گره‌ای ستون (A-6.2.2)', 'Col. Nodal Brace')}</div>
                  <div className="tabular-nums">Pbr = <strong>{fmt(stabRes.colNodalStrengthKn, 1)} kN</strong></div>
                  <div className="tabular-nums">βbr = <strong>{fmt(stabRes.colNodalStiffnessKnPerMm, 2)} kN/mm</strong></div>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="text-[11px] font-bold text-[#0066D6] dark:text-[#64B5FF]">{t('مهار بال فشاری تیر (A-6.3.2)', 'Beam Nodal Brace')}</div>
                  <div className="tabular-nums">Pbr = <strong>{fmt(stabRes.beamNodalStrengthKn, 1)} kN</strong></div>
                  <div className="tabular-nums">βbr = <strong>{fmt(stabRes.beamNodalStiffnessKnPerMm, 2)} kN/mm</strong></div>
                </div>
              </div>
              <p className="text-[11px] text-[#647783] dark:text-slate-400">
                {t('ضریب سختی آیین‌نامه:', 'Code Stiffness Factor:')} {stabRes.stiffnessFactorLabel} ·{' '}
                {t('مهار نسبی ستون:', 'Col. Relative Brace:')} Pbr={fmt(stabRes.colRelativeStrengthKn, 1)} kN, βbr={fmt(stabRes.colRelativeStiffnessKnPerMm, 2)} kN/mm
              </p>
            </div>

            {/* Panel B: Plan Stiffness & Torsional Irregularity (CM vs CR) */}
            <div className="space-y-4 p-4 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {t('ب) توزیع سختی در پلان و نامنظمی پیچشی (CM / CR)', 'B) Plan Stiffness & Torsional Irregularity')}
                </h3>
                <button
 type="button"
 onClick={() => {
 setKWest(60);
 setKMid(30);
 setKEast(60);
 setCmPosM(12.0);
 }}
 className="px-2.5 py-1 rounded-md bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-[#173B59] dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
 >
                  {t('متقارن‌سازی', 'Balance Plan')}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="block space-y-1">
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">kA (West): <strong className="tabular-nums">{kWest}</strong></div>
                  <input type="range" min={10} max={140} step={5} value={kWest} onChange={(e) => setKWest(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
                <label className="block space-y-1">
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">kB (Mid): <strong className="tabular-nums">{kMid}</strong></div>
                  <input type="range" min={10} max={140} step={5} value={kMid} onChange={(e) => setKMid(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
                <label className="block space-y-1">
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">kC (East): <strong className="tabular-nums">{kEast}</strong></div>
                  <input type="range" min={10} max={140} step={5} value={kEast} onChange={(e) => setKEast(Number(e.target.value))} className="w-full accent-[#173B59]" />
                </label>
              </div>

              {/* Plan View SVG */}
              <svg viewBox="0 0 340 120" className="w-full h-auto" role="img" aria-label="Floor Plan CM vs CR Torsion Diagram">
                <rect x="30" y="24" width="280" height="68" rx="4" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeWidth="1.5" />
                {/* 3 Lateral Resisting Lines */}
                {[
                  { x: 34, k: kWest, lbl: 'A' },
                  { x: 170, k: kMid, lbl: 'B' },
                  { x: 306, k: kEast, lbl: 'C' },
                ].map((ln) => (
                  <g key={ln.lbl}>
                    <line
                      x1={ln.x}
                      y1="26"
                      x2={ln.x}
                      y2="90"
                      stroke="#173B59"
                      strokeWidth={Math.max(2, Math.min(8, ln.k / 18))}
                    />
                    <text x={ln.x} y="106" textAnchor="middle" className="fill-[#647783] text-[8.5px] font-bold">
                      {ln.lbl} ({ln.k})
                    </text>
                  </g>
                ))}

                {/* CM & CR Markers */}
                {(() => {
                  const cmX = 30 + (cmPosM / planWidthM) * 280;
                  const crX = 30 + (torsionRes.crPosM / planWidthM) * 280;
                  return (
                    <g>
                      <line x1={crX} y1="58" x2={cmX} y2="58" stroke="#B91C1C" strokeWidth="2" />
                      {/* CR Diamond */}
                      <polygon points={`${crX},51 ${crX + 6},58 ${crX},65 ${crX - 6},58`} fill="#173B59" />
                      <text x={crX} y="45" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[8px] font-bold">CR</text>
                      {/* CM Circle */}
                      <circle cx={cmX} cy="58" r="5.5" fill="#007AFF" stroke="#173B59" strokeWidth="1.2" />
                      <text x={cmX} y="76" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[8px] font-bold">CM</text>
                      <text x={(cmX + crX) / 2} y="18" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-bold">
                        ex = {fmt(Math.abs(torsionRes.eccentricityM), 2)} m ({fmt(torsionRes.eccentricityPctOfB, 1)}% B)
                      </text>
                    </g>
                  );
                })()}
              </svg>

              {/* Status Banner */}
              <div
                className={`p-3 rounded-xl border text-xs space-y-1 ${
                  torsionRes.irregularityClass === 'REGULAR'
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : torsionRes.irregularityClass === 'TORSIONAL_IRREGULARITY'
                      ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>Δmax / Δavg = {fmt(torsionRes.torsionalAmplificationRatio, 2)}</span>
                  <span className="tabular-nums">xCR = {fmt(torsionRes.crPosM, 2)} m</span>
                </div>
                <p className="text-[11px] opacity-90">{torsionRes.irregularityFa}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
