import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shield,
  Sigma,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  Waves,
  X,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath } from '../lesson/TextbookMath';
import { UniversityGlassButton } from '../university-glass';
import { ChopraDynamicsSvgViewport } from './ChopraDynamicsSvgViewport';
import { SciBarChart, SciLineChart } from './ChopraDynamicsCharts';
import {
  CHOPRA_MASTERY_CHALLENGES,
  CHOPRA_PRESETS,
  DEFAULT_CHOPRA_STATE,
  GROUND_MOTION_META,
  buildModalTableCsv,
  buildRhaRsaComparisonCsv,
  clearChopraDraft,
  generateChopraReportHtml,
  loadChopraDraft,
  parseAndValidateChopraJson,
  saveChopraDraft,
  solveContinuousAndSsi,
  solveControlComparison,
  solveEarthquakeAndSpectra,
  solveInelasticSdof,
  solveMdofModal,
  solveMdofRhaAndRsa,
  solveModalPushover,
  solvePulseAndNumerical,
  solveSdofFreeAndHarmonic,
  type AdvancedSubLabId,
  type ChopraStudioState,
  type ChopraWorkbenchId,
  type GeneralizedShapeId,
  type GroundMotionId,
  type HarmonicExcitationType,
  type NumericalMethodId,
  type PulseShapeId,
  type SoilClass2800,
  type StoryInput,
} from '../../lib/chopra/chopra_dynamics_engine';

interface ChopraDynamicsStudioProps {
  langMode: LangMode;
}

const WORKBENCHES: {
  id: ChopraWorkbenchId;
  part: string;
  ch: string;
  fa: string;
  en: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'sdof_free_harmonic', part: 'I', ch: 'Ch.1–3', fa: 'آزاد و هارمونیک SDOF', en: 'SDOF Free & Harmonic', icon: Activity },
  { id: 'sdof_pulse_num', part: 'I', ch: 'Ch.4–5', fa: 'پالس و نیومارک', en: 'Pulse & Numerical', icon: Waves },
  { id: 'eq_spectra', part: 'I', ch: 'Ch.6', fa: 'زلزله و طیف طرح', en: 'EQ & Response Spectra', icon: SlidersHorizontal },
  { id: 'inelastic_sdof', part: 'I', ch: 'Ch.7', fa: 'غیرالاستیک و هیسترزیس', en: 'Inelastic & Hysteresis', icon: Sparkles },
  { id: 'mdof_modal', part: 'II', ch: 'Ch.9–11', fa: 'ساختمان MDOF و مودال', en: 'MDOF Builder & Modal', icon: Building2 },
  { id: 'mdof_rha_rsa', part: 'II', ch: 'Ch.12–13', fa: 'RHA و طیفی CQC/SRSS', en: 'Modal RHA vs. RSA', icon: Layers },
  { id: 'pushover_control_ssi', part: 'III', ch: 'Ch.8,17,19–23', fa: 'پوش‌آور، جداساز و SSI', en: 'Pushover, Control & SSI', icon: Shield },
];

const downloadTextFile = (filename: string, content: string, mime = 'text/plain;charset=utf-8') => {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}

const SliderField: React.FC<SliderFieldProps> = ({ label, value, min, max, step, unit, onChange }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between gap-2 text-[11px]">
      <span className="font-semibold text-slate-700 dark:text-slate-200">{label}</span>
      <span className="font-mono font-bold text-[#173B59] dark:text-[#64B5FF] tabular-nums" dir="ltr">
        {Number.isFinite(value) ? (step < 0.01 ? value.toFixed(3) : step < 1 ? value.toFixed(2) : value.toFixed(0)) : '—'}
        {unit ? ` ${unit}` : ''}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={Number.isFinite(value) ? value : min}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[#173B59] dark:accent-[#007AFF] h-1.5 cursor-pointer"
    />
  </div>
);

export const ChopraDynamicsStudio: React.FC<ChopraDynamicsStudioProps> = ({ langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => (uiLang === 'fa' ? fa : en);

  const [state, setState] = useState<ChopraStudioState>(() => loadChopraDraft() ?? DEFAULT_CHOPRA_STATE);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [timeIdx, setTimeIdx] = useState(0);
  const [animPhase, setAnimPhase] = useState(0);
  const [pushoverStepIdx, setPushoverStepIdx] = useState(55);
  const [sdofModeView, setSdofModeView] = useState<'free' | 'harmonic'>('harmonic');
  const [selectedStoryIdx, setSelectedStoryIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [showChallenges, setShowChallenges] = useState(false);
  const [bottomTab, setBottomTab] = useState<'tables' | 'matrices' | 'formulas'>('tables');
  const [spectrumView, setSpectrumView] = useState<'sa' | 'sd' | 'adrs' | 'fourier'>('sa');
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast((prev) => (prev?.text === text ? null : prev)), 3500);
  };

  // Auto-save draft cleanly
  useEffect(() => {
    const id = window.setTimeout(() => saveChopraDraft(state), 350);
    return () => window.clearTimeout(id);
  }, [state]);

  // Run numerical solvers via memoized pipelines
  const sdof = useMemo(() => solveSdofFreeAndHarmonic(state), [
    state.sdofMass_ton,
    state.sdofStiff_kNm,
    state.sdofZeta,
    state.sdofU0_mm,
    state.sdofV0_mms,
    state.sdofUseCoulomb,
    state.sdofCoulombMu,
    state.harmonicType,
    state.harmonicP0_kN,
    state.harmonicAg0_g,
    state.harmonicBeta,
  ]);

  const pulse = useMemo(() => solvePulseAndNumerical(state), [
    state.sdofMass_ton,
    state.sdofStiff_kNm,
    state.sdofZeta,
    state.pulseShape,
    state.pulseP0_kN,
    state.pulseTd_s,
    state.numMethod,
    state.numDt_s,
  ]);

  const eq = useMemo(() => solveEarthquakeAndSpectra(state), [
    state.eqRecordId,
    state.eqScalePga_g,
    state.eqTn_s,
    state.eqZeta,
    state.soilClass,
  ]);

  const inel = useMemo(() => solveInelasticSdof(state), [
    state.eqRecordId,
    state.eqScalePga_g,
    state.eqTn_s,
    state.eqZeta,
    state.soilClass,
    state.inelasticRy,
    state.inelasticAlpha,
  ]);

  const modal = useMemo(() => solveMdofModal(state), [
    state.stories,
    state.enableBaseIsolation,
    state.isoPeriod_s,
    state.isoZeta,
    state.enableRoofTmd,
    state.tmdMassRatio,
    state.tmdTuningRatio,
    state.tmdZeta,
    state.rayleighModeI,
    state.rayleighModeJ,
    state.rayleighZetaI,
    state.rayleighZetaJ,
    state.useRayleighDamping,
    state.uniformModalZeta,
  ]);

  const rha = useMemo(() => solveMdofRhaAndRsa(state), [
    state.stories,
    state.enableBaseIsolation,
    state.isoPeriod_s,
    state.isoZeta,
    state.enableRoofTmd,
    state.tmdMassRatio,
    state.tmdTuningRatio,
    state.tmdZeta,
    state.rayleighModeI,
    state.rayleighModeJ,
    state.rayleighZetaI,
    state.rayleighZetaJ,
    state.useRayleighDamping,
    state.uniformModalZeta,
    state.activeModeCount,
    state.eqRecordId,
    state.eqScalePga_g,
  ]);

  const pushover = useMemo(() => solveModalPushover(state), [
    state.stories,
    state.inelasticAlpha,
    state.eqScalePga_g,
    state.soilClass,
  ]);

  const control = useMemo(() => solveControlComparison(state), [
    state.stories,
    state.isoPeriod_s,
    state.isoZeta,
    state.tmdMassRatio,
    state.tmdTuningRatio,
    state.tmdZeta,
    state.rayleighModeI,
    state.rayleighModeJ,
    state.rayleighZetaI,
    state.rayleighZetaJ,
    state.useRayleighDamping,
    state.uniformModalZeta,
    state.activeModeCount,
    state.eqRecordId,
    state.eqScalePga_g,
  ]);

  const ssi = useMemo(() => solveContinuousAndSsi(state), [
    state.beamLength_m,
    state.beamEI_kNm2,
    state.beamMassPerM_ton,
    state.beamShapeId,
    state.ssiVs_ms,
    state.ssiSoilDensity_tm3,
    state.ssiFoundRadius_m,
    state.ssiSoilZeta,
    state.ssiFixedPeriod_s,
    state.ssiEffHeight_m,
    state.ssiFixedZeta,
    state.stories,
    state.eqScalePga_g,
    state.soilClass,
  ]);

  // Active time vector length for playback
  const activeTimeArray = useMemo(() => {
    switch (state.workbench) {
      case 'sdof_free_harmonic':
        return sdof.t;
      case 'sdof_pulse_num':
        return pulse.tRef;
      case 'eq_spectra':
        return eq.record.t;
      case 'inelastic_sdof':
        return inel.t;
      case 'mdof_rha_rsa':
        return rha.t;
      case 'pushover_control_ssi':
        return control.t;
      default:
        return sdof.t;
    }
  }, [state.workbench, sdof.t, pulse.tRef, eq.record.t, inel.t, rha.t, control.t]);

  // Smooth RAF animation loop
  useEffect(() => {
    if (!isPlaying) return undefined;
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dtSec = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      setAnimPhase((p) => (p + dtSec * 3.4 * speed) % (Math.PI * 2));
      const len = activeTimeArray.length;
      if (len > 2) {
        const totalDur = activeTimeArray[len - 1] || 10;
        const idxPerSec = (len / totalDur) * speed;
        setTimeIdx((prev) => {
          const next = prev + Math.max(1, Math.round(idxPerSec * dtSec));
          return next >= len ? 0 : next;
        });
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed, activeTimeArray]);

  // Mastery Challenges evaluation
  const challengeResults = useMemo(() => {
    return CHOPRA_MASTERY_CHALLENGES.map((ch) => ({
      challenge: ch,
      ...ch.check({ state, sdof, pulse, eq, inel, modal, rha, control, ssi }),
    }));
  }, [state, sdof, pulse, eq, inel, modal, rha, control, ssi]);

  const solvedChallengesCount = challengeResults.filter((r) => r.passed).length;

  const patchState = (p: Partial<ChopraStudioState>) => setState((prev) => ({ ...prev, ...p }));

  const updateStory = (idx: number, field: keyof StoryInput, val: number) => {
    setState((prev) => {
      const next = prev.stories.map((st, i) => (i === idx ? { ...st, [field]: val } : st));
      return { ...prev, stories: next };
    });
  };

  const addStory = () => {
    if (state.stories.length >= 10) {
      showToast('err', t('حداکثر ۱۰ طبقه مجاز است.', 'Maximum 10 stories allowed.'));
      return;
    }
    const top = state.stories[state.stories.length - 1];
    const nextStory: StoryInput = {
      id: state.stories.length + 1,
      mass_ton: Math.max(40, Math.round(top.mass_ton * 0.92)),
      stiffness_kNm: Math.max(5000, Math.round(top.stiffness_kNm * 0.85)),
      height_m: top.height_m,
      yieldShear_kN: Math.max(150, Math.round(top.yieldShear_kN * 0.8)),
    };
    setState((prev) => ({
      ...prev,
      stories: [...prev.stories, nextStory],
      activeModeCount: prev.stories.length + 1,
    }));
    setSelectedStoryIdx(state.stories.length);
  };

  const removeStory = (idx: number) => {
    if (state.stories.length <= 1) return;
    setState((prev) => {
      const next = prev.stories
        .filter((_, i) => i !== idx)
        .map((s, i) => ({ ...s, id: i + 1 }));
      return {
        ...prev,
        stories: next,
        activeModeCount: Math.min(prev.activeModeCount, next.length),
        selectedModeIndex: Math.min(prev.selectedModeIndex, next.length - 1),
      };
    });
    setSelectedStoryIdx((prev) => Math.max(0, Math.min(prev, state.stories.length - 2)));
  };

  const scrubToTime = (tVal: number) => {
    const len = activeTimeArray.length;
    if (len < 2) return;
    const tMax = activeTimeArray[len - 1] || 1;
    const idx = Math.max(0, Math.min(len - 1, Math.round((tVal / tMax) * (len - 1))));
    setTimeIdx(idx);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseAndValidateChopraJson(String(reader.result || ''));
      if (parsed.ok) {
        setState(parsed.state);
        setTimeIdx(0);
        showToast('ok', t('مدل دینامیک چوپرا با موفقیت بارگذاری شد.', 'Chopra dynamics model imported.'));
      } else {
        showToast('err', uiLang === 'fa' ? parsed.errorFa : parsed.errorEn);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Top 4 live KPIs tailored to active workbench
  const kpiCards = useMemo(() => {
    switch (state.workbench) {
      case 'sdof_free_harmonic':
        return [
          { lbl: t('دوره تناوب طبیعی Tₙ', 'Natural Period Tₙ'), val: `${sdof.Tn.toFixed(3)} s`, sub: `fₙ = ${sdof.fn.toFixed(2)} Hz` },
          { lbl: t('ضریب بزرگ‌نمایی R_d', 'Dynamic Mag. R_d'), val: sdof.Rd.toFixed(2), sub: `φ = ${sdof.phaseDeg.toFixed(1)}°` },
          { lbl: t('کاهش لگاریتمی δ', 'Log Decrement δ'), val: Number.isFinite(sdof.logDec) ? sdof.logDec.toFixed(3) : '∞', sub: sdof.regime },
          { lbl: t('انتقال‌پذیری TR', 'Transmissibility TR'), val: sdof.transmissibility.toFixed(2), sub: `u_amp = ${sdof.uSteadyAmp_mm.toFixed(1)} mm` },
        ];
      case 'sdof_pulse_num':
        return [
          { lbl: t('بیشینه دقیق u_max', 'Exact Peak u_max'), val: `${pulse.uPeakRef_mm.toFixed(1)} mm`, sub: `R_d = ${pulse.RdRef.toFixed(2)}` },
          { lbl: t('نسبت گام Δt / Tₙ', 'Step Ratio Δt / Tₙ'), val: pulse.dtOverTn.toFixed(3), sub: Number.isFinite(pulse.stabilityLimit) ? `Limit: ${pulse.stabilityLimit.toFixed(3)}` : t('پایدار نامشروط', 'Unconditional') },
          { lbl: t('وضعیت عددی', 'Numerical Status'), val: pulse.isNumericallyStable ? t('پایدار', 'Stable') : t('ناپایدار!', 'UNSTABLE!'), sub: `Err: ${pulse.maxErrorPct.toFixed(1)}%`, alert: !pulse.isNumericallyStable },
          { lbl: t('ضربه کل I', 'Total Impulse I'), val: `${pulse.impulse_kNs.toFixed(1)} kN·s`, sub: `t_d / Tₙ = ${pulse.tdOverTn.toFixed(2)}` },
        ];
      case 'eq_spectra':
        return [
          { lbl: t('شتاب طیفی S_a(Tₙ)', 'Spectral Accel S_a'), val: `${eq.activeSa_g.toFixed(2)} g`, sub: `2800: ${eq.activeDesignSa_g.toFixed(2)} g` },
          { lbl: t('تغییرمکان طیفی S_d', 'Spectral Disp S_d'), val: `${eq.activeSd_mm.toFixed(1)} mm`, sub: `S_v = ${eq.activeSv_ms.toFixed(2)} m/s` },
          { lbl: t('شدت آریاس I_A', 'Arias Intensity I_A'), val: `${eq.record.arias_ms.toFixed(2)} m/s`, sub: `D₅₋₉₅ = ${eq.record.d595_s.toFixed(1)} s` },
          { lbl: t('PGV / PGA زمین', 'Ground PGV / PGA'), val: `${(eq.record.pgv_ms * 100).toFixed(0)} cm/s`, sub: `PGA = ${eq.record.pga_g.toFixed(2)} g` },
        ];
      case 'inelastic_sdof':
        return [
          { lbl: t('تقاضای شکل‌پذیری μ', 'Ductility Demand μ'), val: inel.ductilityMu.toFixed(2), sub: `Eq-Disp: ${inel.equalDispMu.toFixed(1)} | Eq-En: ${inel.equalEnergyMu.toFixed(1)}` },
          { lbl: t('تغییرمکان غیرالاستیک u_m', 'Inelastic Peak u_m'), val: `${inel.umInelastic_mm.toFixed(1)} mm`, sub: `Elastic u_o = ${inel.uoElastic_mm.toFixed(1)} mm` },
          { lbl: t('تغییرمکان پسماند', 'Residual Drift'), val: `${inel.residualDrift_mm.toFixed(1)} mm`, sub: `u_y = ${inel.uy_mm.toFixed(1)} mm` },
          { lbl: t('توازن انرژی', 'Energy Balance'), val: `${inel.energyErrorPct.toFixed(2)} %`, sub: `${inel.yieldExcursions} ${t('بار تسلیم', 'yields')}` },
        ];
      case 'mdof_modal':
        return [
          { lbl: t('زمان تناوب اصلی T₁', 'Fundamental Period T₁'), val: `${modal.modes[0].period_s.toFixed(3)} s`, sub: `ω₁ = ${modal.modes[0].omega.toFixed(2)} rad/s` },
          { lbl: t('مشارکت جرمی مود ۱', 'Mode 1 Eff. Mass'), val: `${modal.modes[0].effMassPct.toFixed(1)} %`, sub: `${modal.modesFor90Pct} ${t('مود برای ۹۰٪', 'modes for 90%')}` },
          { lbl: t('ضرایب میرایی رایلی', 'Rayleigh a₀ , a₁'), val: `${modal.rayleighA0.toFixed(3)} , ${modal.rayleighA1.toFixed(4)}`, sub: state.useRayleighDamping ? 'C = a₀M + a₁K' : 'Modal ζ' },
          { lbl: t('صحت تعامد ΦᵀMΦ', 'Orthogonality Check'), val: modal.orthogonalityError.toExponential(1), sub: `Res: ${modal.eigenResidual.toExponential(1)}` },
        ];
      case 'mdof_rha_rsa':
        return [
          { lbl: t('برش پایه دقیق RHA', 'Exact RHA Base Shear'), val: `${rha.peakBaseShearRha_kN.toFixed(0)} kN`, sub: `M_b = ${(rha.peakOverturningRha_kNm / 1000).toFixed(1)} MN·m` },
          { lbl: t('برش طیفی CQC / SRSS', 'RSA CQC / SRSS'), val: `${rha.peakBaseShearCqc_kN.toFixed(0)} / ${rha.peakBaseShearSrss_kN.toFixed(0)}`, sub: `ABSSUM: ${rha.peakBaseShearAbssum_kN.toFixed(0)} kN` },
          { lbl: t('حداکثر دریفت طبقه', 'Max Story Drift'), val: `${rha.maxDriftRatioPct.toFixed(2)} %`, sub: `${t('طبقه بحرانی', 'Critical')}: F${rha.criticalDriftStory}`, alert: rha.maxDriftRatioPct > 2.0 },
          { lbl: t('تغییرمکان بام (RHA)', 'Peak Roof Disp'), val: `${rha.peakRoofDisp_mm.toFixed(1)} mm`, sub: `${rha.includedModes}/${modal.nDof} ${t('مود فعال', 'modes')}` },
        ];
      case 'pushover_control_ssi':
        if (state.advancedSubLab === 'pushover') {
          return [
            { lbl: t('نقطه عملکرد (u_roof)', 'Perf. Point u_roof'), val: `${pushover.perfPointRoof_mm.toFixed(1)} mm`, sub: `S_d = ${pushover.perfPointSd_mm.toFixed(1)} mm` },
            { lbl: t('برش نقطه عملکرد', 'Perf. Point Shear'), val: `${pushover.perfPointShear_kN.toFixed(0)} kN`, sub: `S_a = ${pushover.perfPointSa_g.toFixed(2)} g` },
            { lbl: t('شکل‌پذیری کل μ', 'Global Ductility μ'), val: pushover.globalDuctility.toFixed(2), sub: `u_y1 = ${pushover.firstYieldRoof_mm.toFixed(1)} mm` },
            { lbl: t('اولین مفصل پلاستیک', 'First Plastic Hinge'), val: pushover.yieldEvents[0] ? `F${pushover.yieldEvents[0].story}` : '—', sub: `${pushover.yieldEvents.length} ${t('طبقه تسلیم‌شده', 'stories yield')}` },
          ];
        }
        if (state.advancedSubLab === 'control_ab') {
          return [
            { lbl: t('کاهش برش با جداساز', 'Base-Iso Shear Cut'), val: `${control.isolated.shearRedPct.toFixed(1)} %`, sub: `${control.isolated.baseShear_kN.toFixed(0)} vs ${control.fixed.baseShear_kN.toFixed(0)} kN` },
            { lbl: t('کاهش دریفت جداساز', 'Base-Iso Drift Cut'), val: `${control.isolated.driftRedPct.toFixed(1)} %`, sub: `${control.isolated.maxDriftPct.toFixed(2)}% vs ${control.fixed.maxDriftPct.toFixed(2)}%` },
            { lbl: t('کاهش برش با TMD', 'Roof TMD Shear Cut'), val: `${control.tmd.shearRedPct.toFixed(1)} %`, sub: `${control.tmd.baseShear_kN.toFixed(0)} kN` },
            { lbl: t('تغییر دوره تناوب T₁', 'Period Shift T₁'), val: `${control.fixed.T1.toFixed(2)} → ${control.isolated.T1.toFixed(2)} s`, sub: `TMD T₁ = ${control.tmd.T1.toFixed(2)} s` },
          ];
        }
        return [
          { lbl: t('دوره تناوب رایلی', 'Rayleigh Period T₁'), val: `${ssi.tRayleigh_s.toFixed(3)} s`, sub: `Exact: ${ssi.continuousModes[0].period_s.toFixed(3)} s (+${Math.abs(ssi.rayleighErrorPct).toFixed(2)}%)` },
          { lbl: t('افزایش تناوب SSI', 'SSI Period Ratio T̃/T'), val: ssi.periodLengtheningRatio.toFixed(3), sub: `T̃ = ${ssi.tFlexible_s.toFixed(3)} s` },
          { lbl: t('میرایی مؤثر SSI', 'Effective Damping ζ̃'), val: `${(ssi.effectiveSystemZeta * 100).toFixed(1)} %`, sub: `Rad: ${(ssi.foundationRadiationZeta * 100).toFixed(1)}%` },
          { lbl: t('تغییر برش پایه SSI', 'SSI Base Shear Δ%'), val: `${ssi.baseShearChangePct >= 0 ? '+' : ''}${ssi.baseShearChangePct.toFixed(1)} %`, sub: `σ = ${ssi.waveParamSigma.toFixed(1)}` },
        ];
    }
  }, [state, sdof, pulse, eq, inel, modal, rha, pushover, control, ssi, uiLang]);

  // Governing KaTeX formulas synced to active workbench
  const activeFormulas = useMemo(() => {
    switch (state.workbench) {
      case 'sdof_free_harmonic':
        return [
          {
            label: t('معادله حرکت سیستم یک‌درجه آزادی (فصل ۱ تا ۳)', 'SDOF Equation of Motion (Ch. 1–3)'),
            tex: `m\\ddot{u} + c\\dot{u} + ku = p_0\\sin(\\omega t), \\quad \\omega_n = \\sqrt{\\frac{k}{m}} = ${sdof.wn.toFixed(2)}\\,\\text{rad/s}, \\quad T_n = \\frac{2\\pi}{\\omega_n} = ${sdof.Tn.toFixed(3)}\\,\\text{s}`,
          },
          {
            label: t('ضریب بزرگ‌نمایی دینامیکی و زاویه فاز (فصل ۳)', 'Dynamic Magnification & Phase Angle (Ch. 3)'),
            tex: `R_d(\\beta) = \\frac{1}{\\sqrt{(1-\\beta^2)^2 + (2\\zeta\\beta)^2}} = ${sdof.Rd.toFixed(2)}, \\quad \\phi = \\tan^{-1}\\!\\left(\\frac{2\\zeta\\beta}{1-\\beta^2}\\right) = ${sdof.phaseDeg.toFixed(1)}^\\circ`,
          },
        ];
      case 'sdof_pulse_num':
        return [
          {
            label: t('انتگرال دوهامل و روش گام‌به‌گام نیومارک-بتا (فصول ۴–۵)', 'Duhamel Integral & Newmark-β Stepping (Ch. 4–5)'),
            tex: `u(t) = \\frac{1}{m\\omega_D}\\int_0^t p(\\tau)e^{-\\zeta\\omega_n(t-\\tau)}\\sin\\omega_D(t-\\tau)\\,d\\tau, \\quad \\hat{k} = k + \\frac{1}{\\beta\\Delta t^2}m + \\frac{\\gamma}{\\beta\\Delta t}c`,
          },
          {
            label: t('شرط پایداری عددی (فصل ۵)', 'Numerical Stability Criterion (Ch. 5)'),
            tex: `\\left(\\frac{\\Delta t}{T_n}\\right)_{\\text{active}} = ${pulse.dtOverTn.toFixed(3)} \\quad \\big(\\text{Central Diff: } \\le \\tfrac{1}{\\pi} \\approx 0.318, \\; \\text{Avg Accel: Unconditional}\\big)`,
          },
        ];
      case 'eq_spectra':
        return [
          {
            label: t('روابط سه‌گانه طیف پاسخ الاستیک (فصل ۶)', 'Tripartite Elastic Response Spectra Relations (Ch. 6)'),
            tex: `S_d = |u(t)|_{\\max} = ${eq.activeSd_mm.toFixed(1)}\\,\\text{mm}, \\quad S_v = \\omega_n S_d = ${eq.activeSv_ms.toFixed(2)}\\,\\text{m/s}, \\quad S_a = \\omega_n^2 S_d = ${eq.activeSa_g.toFixed(2)}g`,
          },
        ];
      case 'inelastic_sdof':
        return [
          {
            label: t('ضریب کاهش مقاومت، شکل‌پذیری و توازن انرژی (فصل ۷)', 'Yield Reduction, Ductility & Energy Balance (Ch. 7)'),
            tex: `R_y = \\frac{f_o}{f_y} = ${inel.Ry.toFixed(1)}, \\quad \\mu = \\frac{u_m}{u_y} = ${inel.ductilityMu.toFixed(2)}, \\quad E_I(t) = E_K(t) + E_D(t) + E_S(t) + E_H(t)`,
          },
        ];
      case 'mdof_modal':
        return [
          {
            label: t('مسئله مقدار ویژه تعمیم‌یافته و جرم مؤثر مودال (فصل ۱۰)', 'Generalized Eigenproblem & Effective Modal Mass (Ch. 10)'),
            tex: `\\mathbf{K}\\boldsymbol{\\phi}_n = \\omega_n^2\\mathbf{M}\\boldsymbol{\\phi}_n, \\quad \\Gamma_n = \\frac{\\boldsymbol{\\phi}_n^T\\mathbf{M}\\boldsymbol{\\iota}}{\\boldsymbol{\\phi}_n^T\\mathbf{M}\\boldsymbol{\\phi}_n}, \\quad M_n^* = \\frac{L_n^2}{M_n}, \\quad \\sum_{n=1}^{N} M_n^* = M_{\\text{tot}}`,
          },
          {
            label: t('ماتریس میرایی کلاسیک رایلی (فصل ۱۱)', 'Rayleigh Classical Damping Matrix (Ch. 11)'),
            tex: `\\mathbf{C} = a_0\\mathbf{M} + a_1\\mathbf{K}, \\quad \\zeta_n = \\frac{a_0}{2\\omega_n} + \\frac{a_1\\omega_n}{2} \\quad (a_0 = ${modal.rayleighA0.toFixed(3)},\\; a_1 = ${modal.rayleighA1.toFixed(4)})`,
          },
        ];
      case 'mdof_rha_rsa':
        return [
          {
            label: t('برهم‌نهی مودال (RHA) و قاعده ترکیب طیفی CQC (فصول ۱۲–۱۳)', 'Modal Superposition (RHA) & CQC Rule (Ch. 12–13)'),
            tex: `\\mathbf{u}(t) = \\sum_{n=1}^{J}\\boldsymbol{\\phi}_n\\Gamma_n D_n(t), \\qquad r_{\\text{CQC}} = \\sqrt{\\sum_{i=1}^{J}\\sum_{n=1}^{J}\\rho_{in}\\,r_{io}\\,r_{no}}`,
          },
        ];
      case 'pushover_control_ssi':
        return [
          {
            label: t('تبدیل پوش‌آور به طیف ظرفیت ADRS و اندرکنش خاک-سازه (فصول ۱۹، ۲۳)', 'ADRS Capacity Conversion & Veletsos SSI (Ch. 19, 23)'),
            tex: `S_a = \\frac{V_b}{M_1^* g}, \\; S_d = \\frac{u_{\\text{roof}}}{\\Gamma_1\\phi_{r1}} \\qquad \\frac{\\tilde{T}}{T} = \\sqrt{1 + \\frac{k^*}{k_x} + \\frac{k^* h^{*2}}{k_\\theta}} = ${ssi.periodLengtheningRatio.toFixed(3)}`,
          },
        ];
    }
  }, [state.workbench, sdof, pulse, eq, inel, modal, ssi, uiLang]);

  const currentT_s = activeTimeArray[Math.min(timeIdx, activeTimeArray.length - 1)] ?? 0;

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 overflow-y-auto bg-[#F4F6F8] dark:bg-[#07111B] p-3 sm:p-5 space-y-3'
          : 'space-y-4'
      }
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Inline Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 end-5 z-50 px-4 py-2.5 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2 ${
            toast.kind === 'ok'
              ? 'bg-emerald-950 text-emerald-100 border-emerald-700'
              : 'bg-rose-950 text-rose-100 border-rose-700'
          }`}
        >
          {toast.kind === 'ok' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-rose-400" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* ================================================================= */}
      {/* 1. WORKSTATION HEADER BAR (Unified University Architectural Shell) */}
      {/* ================================================================= */}
      <div className="uni-panel p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#173B59] dark:bg-[#1F4E75] border border-[#007AFF]/50 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5 text-[#64B5FF]" />
            </div>
            <div className="min-w-0">
              <h2 className="uni-h2 text-base sm:text-lg truncate">
                {t('استودیوی جامع دینامیک سازه‌های چوپرا (فصول ۱ تا ۲۳)', 'Chopra Structural Dynamics Studio (Ch. 1–23)')}
              </h2>
              <p className="uni-kicker truncate">
                {t(
                  'آزمایشگاه تعاملی SDOF، طیف زلزله، هیسترزیس، ساختمان MDOF، تحلیل مودال، RHA/CQC، پوش‌آور، جداسازی پایه و SSI',
                  'Interactive SDOF, Spectra, Hysteresis, MDOF Eigenanalysis, RHA vs. CQC/SRSS, Pushover, Base Isolation & SSI'
                )}
              </p>
              <div dir="ltr" className="mt-1 inline-flex items-center text-[11px] text-teal-800 dark:text-teal-300">
                <TextbookMath
                  expr={
                    state.workbench === 'sdof_free_harmonic' ||
                    state.workbench === 'sdof_pulse_num' ||
                    state.workbench === 'eq_spectra' ||
                    state.workbench === 'inelastic_sdof'
                      ? 'm\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)'
                      : '\\mathbf{M}\\ddot{\\mathbf{u}} + \\mathbf{C}\\dot{\\mathbf{u}} + \\mathbf{K}\\mathbf{u} = -\\mathbf{M}\\boldsymbol{\\iota}\\ddot{u}_g(t)'
                  }
                  size="sm"
                />
              </div>
            </div>
          </div>

          {/* Studio Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <UniversityGlassButton
 size="sm"
 material={showPresets ? 'tinted' : 'clear'}
 tint={showPresets ? undefined : 0.35}
 onClick={() => {
 setShowPresets((v) => !v);
 setShowChallenges(false);
 }}
 className={showPresets ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white dark:bg-[#0284C7] dark:hover:bg-[#0369A1]' : ''}
 >
              <BookOpen className="w-3.5 h-3.5 text-[#173B59] dark:text-[#64B5FF]" />
              <span>{t('مثال‌های کتاب چوپرا (۱۰)', 'Chopra Presets (10)')}</span>
            </UniversityGlassButton>

            <UniversityGlassButton
 size="sm"
 material={showChallenges ? 'tinted' : 'clear'}
 tint={showChallenges ? undefined : 0.35}
 onClick={() => {
 setShowChallenges((v) => !v);
 setShowPresets(false);
 }}
 className={showChallenges ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold' : ''}
 >
              <Award className={`w-3.5 h-3.5 ${showChallenges ? 'text-[#0F273B]' : 'text-[#173B59] dark:text-[#64B5FF]'}`} />
              <span>
                {t('چالش‌های تسلط', 'Mastery Labs')} ({solvedChallengesCount}/{CHOPRA_MASTERY_CHALLENGES.length})
              </span>
            </UniversityGlassButton>

            <button
 type="button"
 onClick={() => {
 downloadTextFile('chopra_dynamics_model.json', JSON.stringify(state, null, 2), 'application/json');
 showToast('ok', t('فایل JSON مدل ذخیره شد.', 'Model JSON exported.'));
 }}
 title={t('خروجی JSON', 'Export JSON')}
 className="min-h-[34px] px-2 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
 >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">JSON</span>
            </button>

            <button
 type="button"
 onClick={() => fileInputRef.current?.click()}
 title={t('ورود JSON', 'Import JSON')}
 className="min-h-[34px] px-2 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
 >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('ورود', 'Load')}</span>
            </button>
            <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleImportJson} className="hidden" />

            <button
 type="button"
 onClick={() => {
 const csv =
 state.workbench === 'mdof_rha_rsa'
 ? buildRhaRsaComparisonCsv(rha)
 : buildModalTableCsv(modal);
 downloadTextFile(
 state.workbench === 'mdof_rha_rsa' ? 'chopra_rha_rsa_envelope.csv' : 'chopra_modal_properties.csv',
 csv,
 'text/csv;charset=utf-8'
 );
 showToast('ok', t('جدول CSV با موفقیت ذخیره شد.', 'CSV table exported.'));
 }}
 title={t('خروجی اکسل CSV', 'Export CSV')}
 className="min-h-[34px] px-2 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
 >
              <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            <button
 type="button"
 onClick={() => {
 const html = generateChopraReportHtml(state, sdof, modal, rha, inel, isRtl);
 downloadTextFile('chopra_dynamics_report.html', html, 'text/html;charset=utf-8');
 showToast('ok', t('گزارش محاسباتی HTML آماده و دانلود شد.', 'HTML calculation report downloaded.'));
 }}
 title={t('گزارش محاسباتی HTML', 'HTML Report')}
 className="min-h-[34px] px-2 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
 >
              <FileText className="w-3.5 h-3.5 text-[#007AFF]" />
              <span className="hidden sm:inline">{t('گزارش', 'Report')}</span>
            </button>

            <button
 type="button"
 onClick={() => {
 clearChopraDraft();
 setState(DEFAULT_CHOPRA_STATE);
 setTimeIdx(0);
 showToast('ok', t('تنظیمات استودیو بازنشانی شد.', 'Studio reset to defaults.'));
 }}
 title={t('بازنشانی', 'Reset')}
 className="min-h-[34px] px-2 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] hover:border-rose-400 text-[#173B59] dark:text-slate-200 cursor-pointer"
 >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
 type="button"
 onClick={() => setIsFullscreen((f) => !f)}
 title={t('تمام‌صفحه', 'Fullscreen')}
 className="min-h-[34px] px-2 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200 cursor-pointer"
 >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* 7-WORKBENCH RIBBON (Part I, II, III of Chopra) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-1.5 pt-1 border-t border-slate-100 dark:border-[#243B4E]">
          {WORKBENCHES.map((wb) => {
            const Icon = wb.icon;
            const active = state.workbench === wb.id;
            return (
              <button
 key={wb.id}
 type="button"
 onClick={() => {
 patchState({ workbench: wb.id });
 setTimeIdx(0);
 }}
 className={`text-start px-2.5 py-2 rounded-xl border transition-[background-color,border-color,color,box-shadow] cursor-pointer flex flex-col gap-0.5 ${
 active
 ? 'bg-[#173B59] border-[#173B59] text-white shadow-xs'
 : 'bg-[#F8FAFC] dark:bg-[#0B1722] border-slate-200 dark:border-[#243B4E] text-slate-700 dark:text-slate-200 hover:border-[#007AFF]/65'
 }`}
 >
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                  <span className={active ? 'text-[#64B5FF] font-bold' : 'text-[#647783] dark:text-[#94A8B6]'}>
                    P.{wb.part} · {wb.ch}
                  </span>
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#64B5FF]' : 'text-[#173B59] dark:text-sky-400'}`} />
                </div>
                <span className="text-[11px] font-bold leading-snug truncate">{uiLang === 'fa' ? wb.fa : wb.en}</span>
              </button>
            );
          })}
        </div>

        {/* COLLAPSIBLE PRESETS LIBRARY */}
        {showPresets && (
          <div className="rounded-xl border border-[#007AFF]/40 bg-[#FDFBF7] dark:bg-[#0B1722] p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('کتابخانه ۱۰ مثال کلاسیک و پروژه‌های کتاب چوپرا (بارگذاری با یک کلیک)', '10 Classic Chopra Textbook Examples (1-Click Load)')}
              </span>
              <button type="button" onClick={() => setShowPresets(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {CHOPRA_PRESETS.map((pr) => (
                <button
 key={pr.id}
 type="button"
 onClick={() => {
 setState((prev) => ({ ...prev, ...pr.patch }));
 setTimeIdx(0);
 setShowPresets(false);
 showToast('ok', `${t('بارگذاری شد:', 'Loaded:')} ${uiLang === 'fa' ? pr.nameFa : pr.nameEn}`);
 }}
 className="text-start p-2.5 rounded-lg border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#122333] hover:border-[#007AFF]/65 transition-colors cursor-pointer space-y-1"
 >
                  <div className="text-[10px] font-mono font-bold text-[#0066D6] dark:text-[#64B5FF]">{pr.chapterTag}</div>
                  <div className="text-[11px] font-bold text-[#173B59] dark:text-white leading-snug">
                    {uiLang === 'fa' ? pr.nameFa : pr.nameEn}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {uiLang === 'fa' ? pr.descFa : pr.descEn}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* COLLAPSIBLE GUIDED MASTERY CHALLENGES */}
        {showChallenges && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-50/40 dark:bg-[#091A18] p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                {t(
                  'چالش‌های عملی تسلط ۱۰۰٪ بر کتاب چوپرا (ارزیابی خودکار زنده با تغییر پارامترها)',
                  'Guided Hands-On Chopra Mastery Challenges (Auto-Verified Live)'
                )}
              </span>
              <button type="button" onClick={() => setShowChallenges(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
              {challengeResults.map(({ challenge, passed, metricFa, metricEn }) => (
                <div
                  key={challenge.id}
                  className={`p-2.5 rounded-lg border space-y-1.5 ${
                    passed
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500/60'
                      : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-[#243B4E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono font-bold text-[#173B59] dark:text-[#64B5FF]">{challenge.chapter}</span>
                    {passed ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t('تکمیل شد', 'Mastered')}
                      </span>
                    ) : (
                      <button
 type="button"
 onClick={() => {
 patchState({
 workbench: challenge.workbench,
 ...(challenge.id === 'ch_base_isolation_60pct' ? { advancedSubLab: 'control_ab' } : {}),
 ...(challenge.id === 'ch_ssi_period_lengthening' ? { advancedSubLab: 'continuous_ssi' } : {}),
 });
 }}
 className="text-[10px] font-bold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
 >
                        {t('شروع آزمایش ←', 'Open Lab →')}
                      </button>
                    )}
                  </div>
                  <div className="text-[11px] font-bold text-slate-900 dark:text-white">
                    {uiLang === 'fa' ? challenge.titleFa : challenge.titleEn}
                  </div>
                  <p className="text-[10px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {uiLang === 'fa' ? challenge.goalFa : challenge.goalEn}
                  </p>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-800" dir="ltr">
                    {uiLang === 'fa' ? metricFa : metricEn}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* 2. LIVE KPI STRIP (4 High-Contrast Engineering Readouts)          */}
      {/* ================================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {kpiCards.map((k) => (
          <div
            key={k.lbl}
            className={`rounded-xl border p-3 bg-white dark:bg-[#122333] ${
              k.alert
                ? 'border-rose-500/70 dark:border-rose-500/70'
                : 'border-[#647783]/20 dark:border-[#243B4E]'
            }`}
          >
            <div className="text-[11px] font-medium text-[#647783] dark:text-[#94A8B6]">{k.lbl}</div>
            <div
              className={`text-base sm:text-lg font-bold font-mono tabular-nums mt-0.5 ${
                k.alert ? 'text-rose-600 dark:text-rose-400' : 'text-[#173B59] dark:text-white'
              }`}
              dir="ltr"
            >
              {k.val}
            </div>
            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5" dir="ltr">
              {k.sub}
            </div>
          </div>
        ))}
      </div>

      {/* ================================================================= */}
      {/* 3. MAIN 2-COLUMN WORKSTATION: STAGE + CHARTS | PARAMETER INSPECTOR */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_385px] gap-4 items-start">
        {/* LEFT STAGE: Transport + Live SVG Viewport + Scientific Charts + Tables */}
        <div className="min-w-0 space-y-4">
          {/* Playback & Scrubber Transport Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] px-3 py-2">
            <div className="flex items-center gap-1.5">
              <button
 type="button"
 onClick={() => setIsPlaying((p) => !p)}
 className="min-h-[34px] px-3 py-1 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
 >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? t('توقف', 'Pause') : t('پخش زنده', 'Play')}</span>
              </button>
              <button
 type="button"
 onClick={() => {
 setTimeIdx(0);
 setAnimPhase(0);
 }}
 className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#243B4E] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#007AFF]/65 cursor-pointer"
 >
                t = 0
              </button>
              <div className="flex items-center border border-slate-200 dark:border-[#243B4E] rounded-lg overflow-hidden text-[11px] font-mono" dir="ltr">
                {[0.25, 0.5, 1, 2].map((sp) => (
                  <button
 key={sp}
 type="button"
 onClick={() => setSpeed(sp)}
 className={`px-2 py-1 cursor-pointer ${
 speed === sp
 ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white font-bold'
 : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
 }`}
 >
                    {sp}×
                  </button>
                ))}
              </div>
            </div>

            {/* Scrubber Slider (Time or Pushover Step) */}
            {state.workbench === 'pushover_control_ssi' && state.advancedSubLab === 'pushover' ? (
              <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                  {t('گام پوش‌آور:', 'Pushover Step:')}
                </span>
                <input
                  type="range"
                  min={0}
                  max={pushover.curve.length - 1}
                  value={pushoverStepIdx}
                  onChange={(e) => setPushoverStepIdx(Number(e.target.value))}
                  className="w-full accent-[#007AFF] h-1.5 cursor-pointer"
                />
                <span className="font-mono text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] shrink-0 tabular-nums" dir="ltr">
                  {pushover.curve[pushoverStepIdx]?.uRoof_mm.toFixed(0)} mm
                </span>
              </div>
            ) : state.workbench !== 'mdof_modal' &&
              !(state.workbench === 'pushover_control_ssi' && state.advancedSubLab === 'continuous_ssi') ? (
              <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0" dir="ltr">
                  t = {currentT_s.toFixed(2)}s
                </span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(1, activeTimeArray.length - 1)}
                  value={Math.min(timeIdx, activeTimeArray.length - 1)}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setTimeIdx(Number(e.target.value));
                  }}
                  className="w-full accent-[#007AFF] h-1.5 cursor-pointer"
                />
              </div>
            ) : (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {t('شکل مود فعال:', 'Active Mode:')}
                </span>
                {(state.workbench === 'mdof_modal' ? modal.modes : ssi.continuousModes).map((m, idx) => (
                  <button
 key={m.mode}
 type="button"
 onClick={() => patchState({ selectedModeIndex: idx })}
 className={`px-2 py-1 rounded-md text-[11px] font-mono font-bold cursor-pointer border ${
 state.selectedModeIndex === idx
 ? 'bg-[#173B59] border-[#64B5FF] text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-[#243B4E] text-slate-600 dark:text-slate-300'
 }`}
 >
                    M{m.mode} ({m.period_s.toFixed(2)}s)
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* LIVE INTERACTIVE SVG ELEVATION / RIG VIEWPORT */}
          <ChopraDynamicsSvgViewport
            uiLang={uiLang}
            state={state}
            timeIdx={timeIdx}
            animPhase={animPhase}
            selectedStoryIdx={selectedStoryIdx}
            onSelectStory={setSelectedStoryIdx}
            pushoverStepIdx={pushoverStepIdx}
            sdofModeView={sdofModeView}
            sdof={sdof}
            pulse={pulse}
            eq={eq}
            inel={inel}
            modal={modal}
            rha={rha}
            pushover={pushover}
            control={control}
            ssi={ssi}
          />

          {/* WORKBENCH-SPECIFIC INTERACTIVE SCIENTIFIC CHARTS */}
          {state.workbench === 'sdof_free_harmonic' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <SciLineChart
                title={
                  sdofModeView === 'free'
                    ? t('تاریخچه ارتعاش آزاد u(t) — برای جابه‌جایی زمان کلیک کنید', 'Free Vibration u(t) — Click to Scrub')
                    : t('پاسخ هارمونیک کل (گذرا + پایدار) — کلیک برای اسکرول زمان', 'Harmonic Total vs. Steady-State u(t)')
                }
                xLabel="Time t (s)"
                yLabel="u (mm)"
                cursorX={currentT_s}
                onScrubX={scrubToTime}
                series={
                  sdofModeView === 'free'
                    ? [{ name: 'u_free(t)', color: '#0d9488', x: sdof.t, y: sdof.uFree_mm, fillArea: true }]
                    : [
                        { name: 'u_total(t)', color: '#1F4E75', x: sdof.t, y: sdof.uHarmTotal_mm, strokeWidth: 2.2 },
                        { name: 'u_steady(t)', color: '#007AFF', x: sdof.t, y: sdof.uHarmSteady_mm, dashed: true, strokeWidth: 1.6 },
                      ]
                }
              />
              <SciLineChart
                title={t('منحنی بزرگ‌نمایی دینامیکی R_d(β) و نقطه تشدید (فصل ۳)', 'Dynamic Magnification Factor R_d(β) (Ch. 3)')}
                xLabel="Frequency Ratio β = ω / ωₙ"
                yLabel="R_d"
                refVerticalX={[{ x: 1.0, label: 'β=1 (Resonance)', color: '#e11d48' }]}
                highlightPoint={{
                  x: state.harmonicBeta,
                  y: Math.min(18, sdof.Rd),
                  label: `R_d=${sdof.Rd.toFixed(2)}`,
                  color: '#e11d48',
                }}
                series={[
                  { name: `Active ζ=${(state.sdofZeta * 100).toFixed(0)}%`, color: '#e11d48', x: sdof.freqCurve.map((p) => p.beta), y: sdof.freqCurve.map((p) => p.Rd), strokeWidth: 2.4 },
                  { name: 'ζ=2%', color: '#94a3b8', x: sdof.freqCurve.map((p) => p.beta), y: sdof.freqCurve.map((p) => p.RdZ02), dashed: true, strokeWidth: 1.3 },
                  { name: 'ζ=10%', color: '#0d9488', x: sdof.freqCurve.map((p) => p.beta), y: sdof.freqCurve.map((p) => p.RdZ10), dashed: true, strokeWidth: 1.3 },
                ]}
              />
              <SciLineChart
                title={t('صفحه فاز ارتعاش آزاد (u در برابر v/ωₙ)', 'Free Vibration Phase-Plane Portrait (u vs. v/ωₙ)')}
                xLabel="u (mm)"
                yLabel="v / ωₙ (mm)"
                highlightPoint={{
                  x: sdof.uFree_mm[Math.min(timeIdx, sdof.t.length - 1)] || 0,
                  y: (sdof.vFree_mms[Math.min(timeIdx, sdof.t.length - 1)] || 0) / Math.max(0.1, sdof.wn),
                  color: '#007AFF',
                }}
                series={[
                  {
                    name: 'Phase Trajectory',
                    color: '#0d9488',
                    x: sdof.uFree_mm,
                    y: sdof.vFree_mms.map((v) => v / Math.max(0.1, sdof.wn)),
                    strokeWidth: 1.8,
                  },
                ]}
              />
              <SciLineChart
                title={t('زاویه فاز φ(β) و انتقال‌پذیری نیرو/پایه TR(β)', 'Phase Angle φ(β) & Transmissibility TR(β)')}
                xLabel="Frequency Ratio β = ω / ωₙ"
                yLabel="TR"
                refVerticalX={[{ x: Math.SQRT2, label: 'β=√2 (Isolation)', color: '#0d9488' }]}
                refHorizontalY={[{ y: 1.0, label: 'TR=1', color: '#64748b' }]}
                highlightPoint={{
                  x: state.harmonicBeta,
                  y: Math.min(18, sdof.transmissibility),
                  label: `TR=${sdof.transmissibility.toFixed(2)}`,
                  color: '#0d9488',
                }}
                series={[
                  { name: 'TR(β)', color: '#0d9488', x: sdof.freqCurve.map((p) => p.beta), y: sdof.freqCurve.map((p) => p.tr), strokeWidth: 2.3 },
                ]}
              />
            </div>
          )}

          {state.workbench === 'sdof_pulse_num' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <SciLineChart
                title={t('مقایسه پاسخ دقیق با روش انتگرال‌گیری عددی انتخابی (فصل ۵)', 'Exact Reference vs. Selected Numerical Integration (Ch. 5)')}
                xLabel="Time t (s)"
                yLabel="u (mm)"
                cursorX={currentT_s}
                onScrubX={scrubToTime}
                series={[
                  { name: t('مرجع دقیق', 'Exact Ref'), color: '#0d9488', x: pulse.tRef, y: pulse.uRef_mm, strokeWidth: 2.3 },
                  { name: state.numMethod, color: '#e11d48', x: pulse.tNum, y: pulse.uNum_mm, dashed: true, strokeWidth: 2.0 },
                ]}
              />
              <SciLineChart
                title={t('طیف ضربه (Shock Spectrum: R_d در برابر t_d / Tₙ — فصل ۴)', 'Shock Spectrum (R_d vs. t_d / Tₙ — Ch. 4)')}
                xLabel="Pulse Ratio t_d / Tₙ"
                yLabel="R_d = u_max / u_st"
                highlightPoint={{
                  x: pulse.tdOverTn,
                  y: pulse.RdRef,
                  label: `R_d=${pulse.RdRef.toFixed(2)}`,
                  color: '#007AFF',
                }}
                series={[
                  {
                    name: state.pulseShape,
                    color: '#1F4E75',
                    x: pulse.shockSpectrum.map((p) => p.ratio),
                    y: pulse.shockSpectrum.map((p) => p.Rd),
                    fillArea: true,
                    strokeWidth: 2.3,
                  },
                ]}
              />
              <div className="lg:col-span-2">
                <SciLineChart
                  title={t('شکل بارگذاری ضربه‌ای p(t)', 'Applied Pulse Load History p(t)')}
                  xLabel="Time t (s)"
                  yLabel="p(t) (kN)"
                  height={165}
                  cursorX={currentT_s}
                  onScrubX={scrubToTime}
                  series={[{ name: 'p(t)', color: '#007AFF', x: pulse.tRef, y: pulse.pRef_kN, fillArea: true, strokeWidth: 2 }]}
                />
              </div>
            </div>
          )}

          {state.workbench === 'eq_spectra' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <SciLineChart
                  title={t('شتاب‌نگاشت زمین ü_g(t) — کلیک برای اسکرول زمان', 'Ground Acceleration Record ü_g(t) — Click to Scrub')}
                  xLabel="Time t (s)"
                  yLabel="ü_g (g)"
                  cursorX={currentT_s}
                  onScrubX={scrubToTime}
                  series={[{ name: uiLang === 'fa' ? eq.record.nameFa : eq.record.nameEn, color: '#e11d48', x: eq.record.t, y: eq.record.ag_g, strokeWidth: 1.5 }]}
                />
                <SciLineChart
                  title={t(`پاسخ تغییرمکان SDOF در Tₙ = ${state.eqTn_s.toFixed(2)}s`, `SDOF Displacement History at Tₙ = ${state.eqTn_s.toFixed(2)}s`)}
                  xLabel="Time t (s)"
                  yLabel="u (mm)"
                  cursorX={currentT_s}
                  onScrubX={scrubToTime}
                  series={[{ name: 'u(t)', color: '#0d9488', x: eq.activeHistory.t, y: eq.activeHistory.u_mm, fillArea: true, strokeWidth: 1.8 }]}
                />
              </div>

              {/* Spectrum Format Switcher */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'sa', fa: 'طیف شتاب S_a(T) + ۲۸۰۰', en: 'Accel Spectrum S_a(T) + Design' },
                    { id: 'sd', fa: 'طیف تغییرمکان S_d(T)', en: 'Disp Spectrum S_d(T)' },
                    { id: 'adrs', fa: 'طیف A-D (ADRS)', en: 'ADRS Format (S_a vs S_d)' },
                    { id: 'fourier', fa: 'طیف فوریه (FAS)', en: 'Fourier Amplitude Spectrum' },
                  ] as const
                ).map((sv) => (
                  <button
 key={sv.id}
 type="button"
 onClick={() => setSpectrumView(sv.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
 spectrumView === sv.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-[#243B4E] text-slate-600 dark:text-slate-300'
 }`}
 >
                    {uiLang === 'fa' ? sv.fa : sv.en}
                  </button>
                ))}
              </div>

              {spectrumView === 'sa' && (
                <SciLineChart
                  title={t('طیف شتاب الاستیک رکورد در مقایسه با طیف طرح استاندارد ۲۸۰۰ (فصل ۶)', 'Elastic Response Spectrum S_a(T) vs. Design Spectrum (Ch. 6)')}
                  xLabel="Period T (s)"
                  yLabel="S_a (g)"
                  height={230}
                  highlightPoint={{ x: state.eqTn_s, y: eq.activeSa_g, label: `S_a=${eq.activeSa_g.toFixed(2)}g`, color: '#e11d48' }}
                  series={[
                    { name: t('طیف الاستیک رکورد', 'Record Elastic S_a'), color: '#0d9488', x: eq.spectra.map((s) => s.T), y: eq.spectra.map((s) => s.Sa_g), strokeWidth: 2.3 },
                    { name: `${t('طیف طرح خاک', 'Design Soil')} ${state.soilClass}`, color: '#007AFF', x: eq.spectra.map((s) => s.T), y: eq.spectra.map((s) => s.SaDesign_g), dashed: true, strokeWidth: 2.1 },
                  ]}
                />
              )}
              {spectrumView === 'sd' && (
                <SciLineChart
                  title={t('طیف تغییرمکان الاستیک S_d(T)', 'Elastic Displacement Spectrum S_d(T)')}
                  xLabel="Period T (s)"
                  yLabel="S_d (mm)"
                  height={230}
                  highlightPoint={{ x: state.eqTn_s, y: eq.activeSd_mm, label: `S_d=${eq.activeSd_mm.toFixed(0)}mm`, color: '#1F4E75' }}
                  series={[{ name: 'S_d(T)', color: '#1F4E75', x: eq.spectra.map((s) => s.T), y: eq.spectra.map((s) => s.Sd_mm), fillArea: true, strokeWidth: 2.3 }]}
                />
              )}
              {spectrumView === 'adrs' && (
                <SciLineChart
                  title={t('طیف تقاضا در قالب A-D (ADRS: شتاب در برابر تغییرمکان)', 'Acceleration-Displacement Response Spectrum (ADRS)')}
                  xLabel="Spectral Displacement S_d (mm)"
                  yLabel="S_a (g)"
                  height={230}
                  highlightPoint={{ x: eq.activeSd_mm, y: eq.activeSa_g, label: `T=${state.eqTn_s.toFixed(2)}s`, color: '#e11d48' }}
                  series={[{ name: 'ADRS (Record)', color: '#0d9488', x: eq.spectra.map((s) => s.Sd_mm), y: eq.spectra.map((s) => s.Sa_g), strokeWidth: 2.2 }]}
                />
              )}
              {spectrumView === 'fourier' && (
                <SciLineChart
                  title={t('طیف دامنه فوریه شتاب‌نگاشت (محتوای فرکانسی زمین)', 'Fourier Amplitude Spectrum (Ground Frequency Content)')}
                  xLabel="Frequency f (Hz)"
                  yLabel="FAS (m/s)"
                  height={230}
                  refVerticalX={[{ x: 1 / Math.max(0.1, state.eqTn_s), label: `fₙ=${(1 / state.eqTn_s).toFixed(2)}Hz`, color: '#007AFF' }]}
                  series={[{ name: 'Fourier |A(f)|', color: '#7c3aed', x: eq.fourier.map((f) => f.freq_Hz), y: eq.fourier.map((f) => f.amp), fillArea: true, strokeWidth: 2 }]}
                />
              )}
            </div>
          )}

          {state.workbench === 'inelastic_sdof' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <SciLineChart
                title={t('حلقه هیسترزیس غیرالاستیک (f_s/W در برابر u — فصل ۷)', 'Bilinear Hysteresis Loop (f_s/W vs. u — Ch. 7)')}
                xLabel="Displacement u (mm)"
                yLabel="f_s / W"
                refHorizontalY={[
                  { y: inel.fyOverW, label: `+f_y/W=${inel.fyOverW.toFixed(2)}`, color: '#e11d48' },
                  { y: -inel.fyOverW, label: `-f_y/W`, color: '#e11d48' },
                ]}
                highlightPoint={{
                  x: inel.uInelastic_mm[Math.min(timeIdx, inel.t.length - 1)] || 0,
                  y: inel.fsOverW[Math.min(timeIdx, inel.t.length - 1)] || 0,
                  color: '#007AFF',
                }}
                series={[{ name: 'Hysteresis', color: '#e11d48', x: inel.uInelastic_mm, y: inel.fsOverW, strokeWidth: 1.7 }]}
              />
              <SciLineChart
                title={t('مقایسه تاریخچه تغییرمکان الاستیک و غیرالاستیک (تغییرمکان پسماند)', 'Elastic vs. Inelastic Displacement History')}
                xLabel="Time t (s)"
                yLabel="u (mm)"
                cursorX={currentT_s}
                onScrubX={scrubToTime}
                series={[
                  { name: t('غیرالاستیک u(t)', 'Inelastic u(t)'), color: '#e11d48', x: inel.t, y: inel.uInelastic_mm, strokeWidth: 2.1 },
                  { name: t('الاستیک u_o(t)', 'Elastic u_o(t)'), color: '#94a3b8', x: inel.t, y: inel.uElastic_mm, dashed: true, strokeWidth: 1.5 },
                ]}
              />
              <SciLineChart
                title={t('توازن انرژی چوپرا: ورودی E_I، میرایی E_D و هیسترزیس E_H', 'Chopra Energy Balance: Input E_I, Damping E_D & Plastic E_H')}
                xLabel="Time t (s)"
                yLabel="Energy / m (m²/s²)"
                cursorX={currentT_s}
                onScrubX={scrubToTime}
                series={[
                  { name: 'E_Input', color: '#173B59', x: inel.t, y: inel.energyInput, strokeWidth: 2.1 },
                  { name: 'E_Hysteretic', color: '#e11d48', x: inel.t, y: inel.energyHysteretic, fillArea: true, strokeWidth: 2.0 },
                  { name: 'E_Damping', color: '#0d9488', x: inel.t, y: inel.energyDamping, strokeWidth: 1.7 },
                ]}
              />
              <SciLineChart
                title={t('طیف‌های غیرالاستیک با شکل‌پذیری ثابت (μ = 1, 2, 4, 6 — شکل 7.8.1)', 'Constant-Ductility Inelastic Spectra (μ = 1, 2, 4, 6)')}
                xLabel="Period T (s)"
                yLabel="S_a,inel (g)"
                refVerticalX={[{ x: state.eqTn_s, label: `Tₙ=${state.eqTn_s.toFixed(2)}s`, color: '#007AFF' }]}
                series={[
                  { name: 'μ=1 (Elastic)', color: '#173B59', x: inel.ductilitySpectrum.map((d) => d.T), y: inel.ductilitySpectrum.map((d) => d.mu1), strokeWidth: 2.1 },
                  { name: 'μ=2', color: '#0d9488', x: inel.ductilitySpectrum.map((d) => d.T), y: inel.ductilitySpectrum.map((d) => d.mu2), strokeWidth: 1.8 },
                  { name: 'μ=4', color: '#007AFF', x: inel.ductilitySpectrum.map((d) => d.T), y: inel.ductilitySpectrum.map((d) => d.mu4), strokeWidth: 1.8 },
                  { name: 'μ=6', color: '#e11d48', x: inel.ductilitySpectrum.map((d) => d.T), y: inel.ductilitySpectrum.map((d) => d.mu6), strokeWidth: 1.8 },
                ]}
              />
            </div>
          )}

          {state.workbench === 'mdof_modal' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <SciBarChart
                title={t('درصد جرم مؤثر مودال و مجموع تجمعی (شرط ۹۰٪ آیین‌نامه)', 'Effective Modal Mass % & Cumulative Sum (90% Rule)')}
                yUnit="%"
                refLineY={{ val: 90, label: '90% Code Min', color: '#e11d48' }}
                groups={modal.modes.map((m) => ({
                  label: `M${m.mode}`,
                  values: [
                    { name: 'M*_n %', val: m.effMassPct, color: '#0d9488' },
                    { name: 'Cum %', val: m.cumMassPct, color: '#1F4E75' },
                  ],
                }))}
              />
              <SciLineChart
                title={t('منحنی میرایی رایلی ζ(ω) = a₀/2ω + a₁ω/2 (فصل ۱۱)', 'Rayleigh Damping Curve ζ(ω) (Ch. 11)')}
                xLabel="Circular Frequency ω (rad/s)"
                yLabel="Damping ζ (%)"
                refVerticalX={modal.modes.slice(0, 4).map((m) => ({
                  x: m.omega,
                  label: `ω${m.mode}`,
                  color: m.mode === state.rayleighModeI || m.mode === state.rayleighModeJ ? '#e11d48' : '#94a3b8',
                }))}
                series={[
                  {
                    name: 'Rayleigh ζ(ω)%',
                    color: '#007AFF',
                    x: modal.rayleighCurve.map((p) => p.omega),
                    y: modal.rayleighCurve.map((p) => p.zeta * 100),
                    strokeWidth: 2.4,
                  },
                ]}
              />
            </div>
          )}

          {state.workbench === 'mdof_rha_rsa' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <SciLineChart
                title={t('تاریخچه تغییرمکان بام (مجموع RHA + سهم مودهای ۱ و ۲)', 'Roof Displacement History (Total RHA + Mode 1 & 2)')}
                xLabel="Time t (s)"
                yLabel="u_roof (mm)"
                cursorX={currentT_s}
                onScrubX={scrubToTime}
                series={[
                  {
                    name: t('کل RHA', 'Total RHA'),
                    color: '#173B59',
                    x: rha.t,
                    y: rha.uDof_mm[(modal.hasBaseIsolator ? 1 : 0) + state.stories.length - 1] || [],
                    strokeWidth: 2.2,
                  },
                  ...(rha.roofModalContrib_mm[0]
                    ? [{ name: 'Mode 1', color: '#0d9488', x: rha.t, y: rha.roofModalContrib_mm[0], dashed: true, strokeWidth: 1.5 }]
                    : []),
                  ...(rha.roofModalContrib_mm[1]
                    ? [{ name: 'Mode 2', color: '#007AFF', x: rha.t, y: rha.roofModalContrib_mm[1], strokeWidth: 1.4 }]
                    : []),
                ]}
              />
              <SciBarChart
                title={t('مقایسه برش طبقات: تاریخچه زمانی RHA در برابر CQC، SRSS و ABSSUM', 'Story Shear Envelope: Exact RHA vs. CQC, SRSS & ABSSUM')}
                yUnit="kN"
                groups={rha.envelope.map((e) => ({
                  label: e.labelEn.replace('Floor ', 'F').replace('Isolator Slab (Base)', 'ISO').replace('Roof TMD', 'TMD'),
                  values: [
                    { name: 'RHA', val: e.rhaShear_kN, color: '#173B59' },
                    { name: 'CQC', val: e.cqcShear_kN, color: '#0d9488' },
                    { name: 'SRSS', val: e.srssShear_kN, color: '#007AFF' },
                    { name: 'ABS', val: e.abssumShear_kN, color: '#e11d48' },
                  ],
                }))}
              />
            </div>
          )}

          {state.workbench === 'pushover_control_ssi' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {state.advancedSubLab === 'pushover' && (
                <>
                  <SciLineChart
                    title={t('منحنی ظرفیت پوش‌آور (برش پایه V_b در برابر تغییرمکان بام)', 'Modal Pushover Capacity Curve (V_b vs. u_roof)')}
                    xLabel="Roof Displacement u_roof (mm)"
                    yLabel="Base Shear V_b (kN)"
                    highlightPoint={{
                      x: pushover.curve[pushoverStepIdx]?.uRoof_mm ?? 0,
                      y: pushover.curve[pushoverStepIdx]?.baseShear_kN ?? 0,
                      label: t('گام فعلی', 'Active'),
                      color: '#e11d48',
                    }}
                    series={[
                      {
                        name: 'Pushover Capacity',
                        color: '#173B59',
                        x: pushover.curve.map((c) => c.uRoof_mm),
                        y: pushover.curve.map((c) => c.baseShear_kN),
                        fillArea: true,
                        strokeWidth: 2.4,
                      },
                    ]}
                  />
                  <SciLineChart
                    title={t('طیف ظرفیت در برابر طیف تقاضا (ADRS و نقطه عملکرد)', 'ADRS Capacity vs. Demand Spectrum & Performance Point')}
                    xLabel="Spectral Disp S_d (mm)"
                    yLabel="Spectral Accel S_a (g)"
                    highlightPoint={{
                      x: pushover.perfPointSd_mm,
                      y: pushover.perfPointSa_g,
                      label: 'Perf. Point',
                      color: '#e11d48',
                    }}
                    series={[
                      { name: t('طیف ظرفیت سازه', 'Capacity Curve'), color: '#0d9488', x: pushover.curve.map((c) => c.sd_mm), y: pushover.curve.map((c) => c.sa_g), strokeWidth: 2.3 },
                      { name: t('طیف تقاضای زلزله', 'Demand Spectrum'), color: '#007AFF', x: pushover.demandAdrs.map((d) => d.sd_mm), y: pushover.demandAdrs.map((d) => d.sa_g), dashed: true, strokeWidth: 2.0 },
                    ]}
                  />
                </>
              )}

              {state.advancedSubLab === 'control_ab' && (
                <>
                  <SciLineChart
                    title={t('مقایسه تاریخچه تغییرمکان بام: پایه‌ثابت vs جداساز vs TMD', 'Roof Displacement Comparison: Fixed vs. Isolated vs. TMD')}
                    xLabel="Time t (s)"
                    yLabel="u_roof (mm)"
                    cursorX={currentT_s}
                    onScrubX={scrubToTime}
                    series={[
                      { name: t('پایه ثابت', 'Fixed'), color: '#dc2626', x: control.t, y: control.fixed.roofHistory_mm, strokeWidth: 1.9 },
                      { name: t('جداساز پایه', 'Isolated'), color: '#0d9488', x: control.t, y: control.isolated.roofHistory_mm, strokeWidth: 1.9 },
                      { name: 'Roof TMD', color: '#2563eb', x: control.t, y: control.tmd.roofHistory_mm, strokeWidth: 1.8 },
                    ]}
                  />
                  <SciBarChart
                    title={t('مقایسه برش پایه و دریفت بیشینه (فصل ۲۰ چوپرا)', 'Peak Base Shear Comparison Across Systems (Ch. 20)')}
                    yUnit="kN"
                    groups={[
                      { label: t('پایه ثابت', 'Fixed'), values: [{ name: 'Base Shear', val: control.fixed.baseShear_kN, color: '#dc2626' }] },
                      { label: t('جداساز LRB', 'Base-Iso'), values: [{ name: 'Base Shear', val: control.isolated.baseShear_kN, color: '#0d9488' }] },
                      { label: 'Roof TMD', values: [{ name: 'Base Shear', val: control.tmd.baseShear_kN, color: '#2563eb' }] },
                    ]}
                  />
                </>
              )}

              {state.advancedSubLab === 'continuous_ssi' && (
                <>
                  <SciBarChart
                    title={t('مقایسه بسامد طبیعی تیر پیوسته (فصل ۱۷) و روش رایلی (فصل ۸)', 'Continuous Beam Exact Modes vs. Rayleigh Quotient')}
                    yUnit="rad/s"
                    groups={[
                      { label: 'Rayleigh', values: [{ name: 'ω', val: ssi.wRayleigh, color: '#007AFF' }] },
                      ...ssi.continuousModes.map((m) => ({
                        label: `Exact M${m.mode}`,
                        values: [{ name: 'ω', val: m.omega, color: '#0d9488' }],
                      })),
                    ]}
                  />
                  <SciBarChart
                    title={t('اثر اندرکنش خاک-سازه (SSI) بر شتاب طیفی و زمان تناوب (فصل ۲۳)', 'SSI Effect: Fixed-Base vs. Flexible-Base Spectral Accel')}
                    yUnit="g"
                    groups={[
                      { label: `Fixed (T=${state.ssiFixedPeriod_s.toFixed(2)}s)`, values: [{ name: 'S_a (g)', val: ssi.saFixed_g, color: '#173B59' }] },
                      { label: `SSI (T̃=${ssi.tFlexible_s.toFixed(2)}s)`, values: [{ name: 'S_a (g)', val: ssi.saFlexible_g, color: '#0d9488' }] },
                    ]}
                  />
                </>
              )}
            </div>
          )}

          {/* BOTTOM ANALYTICAL TABS: TABLES | MATRICES & CQC | KATEX FORMULAS */}
          <div className="rounded-2xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] overflow-hidden">
            <div className="flex flex-wrap items-center gap-1 border-b border-slate-100 dark:border-[#243B4E] p-2 bg-[#F8FAFC] dark:bg-[#0B1722]">
              {(
                [
                  { id: 'tables', fa: 'جداول تحلیلی (مودال / RHA vs RSA)', en: 'Analytical Tables (Modal / RHA vs. RSA)' },
                  { id: 'matrices', fa: 'ماتریس‌های M, K, C و همبستگی CQC', en: 'Matrices M, K, C & CQC ρ_in' },
                  { id: 'formulas', fa: 'معادلات حاکم زنده (KaTeX)', en: 'Live Governing Equations (KaTeX)' },
                ] as const
              ).map((tab) => (
                <button
 key={tab.id}
 type="button"
 onClick={() => setBottomTab(tab.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
 bottomTab === tab.id
 ? 'bg-[#173B59] text-white'
 : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
 }`}
 >
                  {uiLang === 'fa' ? tab.fa : tab.en}
                </button>
              ))}
            </div>

            <div className="p-3.5">
              {bottomTab === 'tables' && (
                <div className="space-y-4 overflow-x-auto">
                  {state.workbench === 'mdof_rha_rsa' ? (
                    <table className="w-full text-[11px] font-mono tabular-nums border-collapse" dir="ltr">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-200">
                          <th className="p-2 text-start border-b border-slate-200 dark:border-[#243B4E]">Level</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">u_RHA (mm)</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">u_CQC (mm)</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">Drift RHA</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">V_RHA (kN)</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">V_CQC (kN)</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">V_SRSS (kN)</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">V_ABS (kN)</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">a_tot (g)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rha.envelope.map((row) => (
                          <tr key={row.dofIndex} className="border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-[#0E1E2E]">
                            <td className="p-2 font-sans font-semibold text-slate-800 dark:text-slate-100">{uiLang === 'fa' ? row.labelFa : row.labelEn}</td>
                            <td className="p-2 text-end font-bold text-[#173B59] dark:text-sky-300">{row.rhaDisp_mm.toFixed(1)}</td>
                            <td className="p-2 text-end text-teal-700 dark:text-teal-400">{row.cqcDisp_mm.toFixed(1)}</td>
                            <td className={`p-2 text-end font-bold ${row.rhaDriftPct > 2 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                              {row.rhaDriftPct.toFixed(2)}%
                            </td>
                            <td className="p-2 text-end font-bold text-[#173B59] dark:text-white">{row.rhaShear_kN.toFixed(0)}</td>
                            <td className="p-2 text-end text-teal-700 dark:text-teal-400">{row.cqcShear_kN.toFixed(0)}</td>
                            <td className="p-2 text-end text-amber-700 dark:text-amber-400">{row.srssShear_kN.toFixed(0)}</td>
                            <td className="p-2 text-end text-rose-600 dark:text-rose-400">{row.abssumShear_kN.toFixed(0)}</td>
                            <td className="p-2 text-end text-slate-600 dark:text-slate-300">{row.rhaAccel_g.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <table className="w-full text-[11px] font-mono tabular-nums border-collapse" dir="ltr">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-200">
                          <th className="p-2 text-center border-b border-slate-200 dark:border-[#243B4E]">Mode</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">Tₙ (s)</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">fₙ (Hz)</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">ωₙ (rad/s)</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">Γₙ</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">Mₙ* (t)</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">Mₙ* %</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">Cum %</th>
                          <th className="p-2 text-end border-b border-slate-200 dark:border-[#243B4E]">ζₙ %</th>
                        </tr>
                      </thead>
                      <tbody>
                        {modal.modes.map((m, idx) => (
                          <tr
                            key={m.mode}
                            onClick={() => patchState({ selectedModeIndex: idx })}
                            className={`border-b border-slate-100 dark:border-slate-800/80 cursor-pointer ${
                              state.selectedModeIndex === idx
                                ? 'bg-[#007AFF]/15 dark:bg-[#3291FF]/15'
                                : 'hover:bg-slate-50 dark:hover:bg-[#0E1E2E]'
                            }`}
                          >
                            <td className="p-2 text-center font-bold text-[#173B59] dark:text-[#64B5FF]">M{m.mode}</td>
                            <td className="p-2 text-end font-bold text-slate-900 dark:text-white">{m.period_s.toFixed(3)}</td>
                            <td className="p-2 text-end text-slate-600 dark:text-slate-300">{m.freq_Hz.toFixed(3)}</td>
                            <td className="p-2 text-end text-slate-600 dark:text-slate-300">{m.omega.toFixed(2)}</td>
                            <td className="p-2 text-end text-slate-700 dark:text-slate-200">{m.gamma.toFixed(3)}</td>
                            <td className="p-2 text-end text-slate-700 dark:text-slate-200">{m.effMass_ton.toFixed(1)}</td>
                            <td className="p-2 text-end font-bold text-teal-700 dark:text-teal-400">{m.effMassPct.toFixed(1)}%</td>
                            <td className={`p-2 text-end font-bold ${m.cumMassPct >= 90 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                              {m.cumMassPct.toFixed(1)}%
                            </td>
                            <td className="p-2 text-end text-slate-600 dark:text-slate-300">{(m.zeta * 100).toFixed(2)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {bottomTab === 'matrices' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-x-auto" dir="ltr">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
                      Stiffness Matrix K (×10³ kN/m)
                    </div>
                    <table className="w-full text-[10px] font-mono tabular-nums border border-slate-200 dark:border-[#243B4E]">
                      <tbody>
                        {modal.K.map((row, ri) => (
                          <tr key={ri}>
                            {row.map((val, ci) => (
                              <td
                                key={ci}
                                className={`p-1.5 text-center border border-slate-200/70 dark:border-slate-800 ${
                                  Math.abs(val) > 1e-6 ? 'font-bold text-slate-900 dark:text-white' : 'text-slate-400'
                                }`}
                              >
                                {(val / 1000).toFixed(1)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
                      Der Kiureghian CQC Correlation Matrix ρ_in
                    </div>
                    <table className="w-full text-[10px] font-mono tabular-nums border border-slate-200 dark:border-[#243B4E]">
                      <tbody>
                        {rha.cqcRhoMatrix.map((row, ri) => (
                          <tr key={ri}>
                            {row.map((val, ci) => (
                              <td
                                key={ci}
                                className="p-1.5 text-center border border-slate-200/70 dark:border-slate-800 font-bold"
                                style={{
                                  backgroundColor: `rgba(13, 148, 136, ${(val * 0.45).toFixed(2)})`,
                                }}
                              >
                                {val.toFixed(3)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {bottomTab === 'formulas' && (
                <div className="space-y-3">
                  {activeFormulas.map((f, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#173B59] dark:text-slate-200">
                        <Sigma className="w-3.5 h-3.5 text-[#007AFF]" />
                        <span>{f.label}</span>
                      </div>
                      <div dir="ltr" className="overflow-x-auto py-1 text-teal-800 dark:text-teal-300">
                        <TextbookMath expr={f.tex} displayMode size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* RIGHT INSPECTOR PANEL (Controls, Building Editor, Seismic Setup)  */}
        {/* ================================================================= */}
        <aside className="rounded-2xl border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#243B4E] pb-2.5">
            <span className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-[#007AFF]" />
              <span>{t('کنترل پارامترها و مدل‌ساز', 'Parameters & Model Inspector')}</span>
            </span>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">SI (kN, m, ton, s)</span>
          </div>

          {/* INSPECTOR: SDOF FREE & HARMONIC (Ch. 1–3) */}
          {state.workbench === 'sdof_free_harmonic' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-1.5">
                {(['free', 'harmonic'] as const).map((m) => (
                  <button
 key={m}
 type="button"
 onClick={() => setSdofModeView(m)}
 className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
 sdofModeView === m
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-[#243B4E] text-slate-600 dark:text-slate-300'
 }`}
 >
                    {m === 'free' ? t('ارتعاش آزاد (فصل ۲)', 'Free Vib (Ch.2)') : t('تحریک هارمونیک (فصل ۳)', 'Harmonic (Ch.3)')}
                  </button>
                ))}
              </div>

              <SliderField label={t('جرم m', 'Mass m')} value={state.sdofMass_ton} min={10} max={500} step={5} unit="ton" onChange={(v) => patchState({ sdofMass_ton: v })} />
              <SliderField label={t('سختی جانبی k', 'Lateral Stiffness k')} value={state.sdofStiff_kNm} min={500} max={25000} step={100} unit="kN/m" onChange={(v) => patchState({ sdofStiff_kNm: v })} />
              <SliderField label={t('نسبت میرایی ζ', 'Damping Ratio ζ')} value={state.sdofZeta} min={0} max={1.5} step={0.01} onChange={(v) => patchState({ sdofZeta: v })} />

              {sdofModeView === 'free' ? (
                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-[#243B4E]">
                  <SliderField label={t('تغییرمکان اولیه u₀', 'Initial Disp u₀')} value={state.sdofU0_mm} min={-120} max={120} step={2} unit="mm" onChange={(v) => patchState({ sdofU0_mm: v })} />
                  <SliderField label={t('سرعت اولیه v₀', 'Initial Velocity v₀')} value={state.sdofV0_mms} min={-500} max={500} step={10} unit="mm/s" onChange={(v) => patchState({ sdofV0_mms: v })} />
                  <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 pt-1">
                    <span>{t('فعال‌سازی اصطکاک کولمب (فصل ۳.۹)', 'Enable Coulomb Friction (Ch. 3.9)')}</span>
                    <input
                      type="checkbox"
                      checked={state.sdofUseCoulomb}
                      onChange={(e) => patchState({ sdofUseCoulomb: e.target.checked })}
                      className="w-4 h-4 accent-[#173B59]"
                    />
                  </label>
                  {state.sdofUseCoulomb && (
                    <SliderField label={t('ضریب اصطکاک μ_c', 'Friction Coeff μ_c')} value={state.sdofCoulombMu} min={0.01} max={0.2} step={0.005} onChange={(v) => patchState({ sdofCoulombMu: v })} />
                  )}
                </div>
              ) : (
                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-[#243B4E]">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      {t('نوع تحریک هارمونیک', 'Harmonic Excitation Type')}
                    </label>
                    <select
                      value={state.harmonicType}
                      onChange={(e) => patchState({ harmonicType: e.target.value as HarmonicExcitationType })}
                      className="w-full px-2.5 py-2 rounded-lg text-xs border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-slate-800 dark:text-slate-100"
                    >
                      <option value="force">{t('نیروی هارمونیک p₀ sin(ωt)', 'Harmonic Force p₀ sin(ωt)')}</option>
                      <option value="base_accel">{t('شتاب پایه هارمونیک ü_g0 sin(ωt)', 'Harmonic Base Accel')}</option>
                      <option value="rotating_unbalance">{t('جرم نامتعادل دوار (m_e e ω²)', 'Rotating Unbalance (m_e e ω²)')}</option>
                    </select>
                  </div>
                  <SliderField label={t('نسبت فرکانسی β = ω / ωₙ', 'Frequency Ratio β = ω / ωₙ')} value={state.harmonicBeta} min={0.1} max={2.8} step={0.02} onChange={(v) => patchState({ harmonicBeta: v })} />
                  {state.harmonicType === 'base_accel' ? (
                    <SliderField label={t('دامنه شتاب پایه a_g0', 'Base Accel a_g0')} value={state.harmonicAg0_g} min={0.02} max={0.8} step={0.02} unit="g" onChange={(v) => patchState({ harmonicAg0_g: v })} />
                  ) : (
                    <SliderField label={t('دامنه نیرو p₀', 'Force Amplitude p₀')} value={state.harmonicP0_kN} min={10} max={500} step={10} unit="kN" onChange={(v) => patchState({ harmonicP0_kN: v })} />
                  )}
                </div>
              )}
            </div>
          )}

          {/* INSPECTOR: PULSE & NUMERICAL INTEGRATION (Ch. 4–5) */}
          {state.workbench === 'sdof_pulse_num' && (
            <div className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  {t('شکل پالس بارگذاری (فصل ۴)', 'Pulse Load Shape (Ch. 4)')}
                </label>
                <select
                  value={state.pulseShape}
                  onChange={(e) => patchState({ pulseShape: e.target.value as PulseShapeId })}
                  className="w-full px-2.5 py-2 rounded-lg text-xs border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-slate-800 dark:text-slate-100"
                >
                  <option value="half_sine">{t('پالس نیم‌سینوسی (Half-Sine)', 'Half-Sine Pulse')}</option>
                  <option value="rectangular">{t('پالس مستطیلی (Rectangular)', 'Rectangular Pulse')}</option>
                  <option value="triangular">{t('پالس مثلثی متقارن (Triangular)', 'Symmetric Triangular')}</option>
                  <option value="blast">{t('بار انفجار مثلثی نزولی (Blast)', 'Blast / Shock Load')}</option>
                  <option value="ramp_step">{t('بار پله‌ای شیب‌دار (Ramp-Step)', 'Ramp-Step Load')}</option>
                </select>
              </div>
              <SliderField label={t('مدت پالس t_d', 'Pulse Duration t_d')} value={state.pulseTd_s} min={0.1} max={2.5} step={0.05} unit="s" onChange={(v) => patchState({ pulseTd_s: v })} />
              <SliderField label={t('حداکثر نیروی پالس p₀', 'Peak Pulse Force p₀')} value={state.pulseP0_kN} min={20} max={600} step={10} unit="kN" onChange={(v) => patchState({ pulseP0_kN: v })} />

              <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-[#243B4E]">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  {t('روش انتگرال‌گیری عددی (فصل ۵)', 'Numerical Time-Stepping Method (Ch. 5)')}
                </label>
                <select
                  value={state.numMethod}
                  onChange={(e) => patchState({ numMethod: e.target.value as NumericalMethodId })}
                  className="w-full px-2.5 py-2 rounded-lg text-xs border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-slate-800 dark:text-slate-100"
                >
                  <option value="newmark_avg">{t('نیومارک شتاب متوسط (γ=½, β=¼ · پایدار نامشروط)', 'Newmark Avg Accel (Unconditional)')}</option>
                  <option value="newmark_lin">{t('نیومارک شتاب خطی (γ=½, β=⅙ · Δt/T ≤ 0.551)', 'Newmark Linear Accel (Δt/T ≤ 0.551)')}</option>
                  <option value="central_diff">{t('تفاضل مرکزی (صریح · Δt/T ≤ 1/π ≈ 0.318)', 'Central Difference (Δt/T ≤ 0.318)')}</option>
                </select>
                <SliderField label={t('گام زمانی Δt', 'Time Step Δt')} value={state.numDt_s} min={0.01} max={0.6} step={0.01} unit="s" onChange={(v) => patchState({ numDt_s: v })} />
                <SliderField label={t('نسبت میرایی ζ', 'Damping Ratio ζ')} value={state.sdofZeta} min={0} max={0.3} step={0.01} onChange={(v) => patchState({ sdofZeta: v })} />
              </div>
            </div>
          )}

          {/* INSPECTOR: EARTHQUAKE SPECTRA (Ch. 6) & INELASTIC SDOF (Ch. 7) */}
          {(state.workbench === 'eq_spectra' || state.workbench === 'inelastic_sdof') && (
            <div className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  {t('رکورد شتاب‌نگاشت زلزله', 'Earthquake Ground Motion Record')}
                </label>
                <select
                  value={state.eqRecordId}
                  onChange={(e) => {
                    const id = e.target.value as GroundMotionId;
                    patchState({ eqRecordId: id, eqScalePga_g: GROUND_MOTION_META[id].defaultPga_g });
                    setTimeIdx(0);
                  }}
                  className="w-full px-2.5 py-2 rounded-lg text-xs border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-slate-800 dark:text-slate-100"
                >
                  {(Object.keys(GROUND_MOTION_META) as GroundMotionId[]).map((id) => (
                    <option key={id} value={id}>
                      {uiLang === 'fa' ? GROUND_MOTION_META[id].nameFa : GROUND_MOTION_META[id].nameEn}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? GROUND_MOTION_META[state.eqRecordId].descFa : GROUND_MOTION_META[state.eqRecordId].descEn}
                </p>
              </div>

              <SliderField label={t('شتاب مبنا (مقیاس PGA)', 'Scaled Target PGA')} value={state.eqScalePga_g} min={0.05} max={1.0} step={0.05} unit="g" onChange={(v) => patchState({ eqScalePga_g: v })} />
              <SliderField label={t('زمان تناوب سیستم Tₙ', 'System Period Tₙ')} value={state.eqTn_s} min={0.1} max={3.5} step={0.05} unit="s" onChange={(v) => patchState({ eqTn_s: v })} />
              <SliderField label={t('نسبت میرایی ζ', 'Damping Ratio ζ')} value={state.eqZeta} min={0.01} max={0.25} step={0.01} onChange={(v) => patchState({ eqZeta: v })} />

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  {t('تیپ خاک آیین‌نامه ۲۸۰۰ (طیف طرح)', 'Soil Class (Standard 2800 Design Spectrum)')}
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['I', 'II', 'III', 'IV'] as SoilClass2800[]).map((sc) => (
                    <button
 key={sc}
 type="button"
 onClick={() => patchState({ soilClass: sc })}
 className={`py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
 state.soilClass === sc
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-[#243B4E] text-slate-600 dark:text-slate-300'
 }`}
 >
                      {t('تیپ', 'Type')} {sc}
                    </button>
                  ))}
                </div>
              </div>

              {state.workbench === 'inelastic_sdof' && (
                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-[#243B4E]">
                  <SliderField label={t('ضریب کاهش مقاومت R_y = f_o / f_y', 'Yield Reduction Factor R_y')} value={state.inelasticRy} min={1.0} max={8.0} step={0.2} onChange={(v) => patchState({ inelasticRy: v })} />
                  <SliderField label={t('شیب پس از تسلیم α = k_p / k', 'Post-Yield Hardening α')} value={state.inelasticAlpha} min={0} max={0.2} step={0.01} onChange={(v) => patchState({ inelasticAlpha: v })} />
                </div>
              )}
            </div>
          )}

          {/* INSPECTOR: MDOF BUILDING BUILDER + MODAL + RHA/RSA + PUSHOVER/CONTROL */}
          {(state.workbench === 'mdof_modal' ||
            state.workbench === 'mdof_rha_rsa' ||
            state.workbench === 'pushover_control_ssi') && (
            <div className="space-y-3.5">
              {/* Sub-lab selector for Workbench 7 */}
              {state.workbench === 'pushover_control_ssi' && (
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'pushover', fa: 'پوش‌آور (۱۹)', en: 'Pushover' },
                      { id: 'control_ab', fa: 'جداساز/TMD', en: 'Iso / TMD' },
                      { id: 'continuous_ssi', fa: 'پیوسته و SSI', en: 'Beam & SSI' },
                    ] as { id: AdvancedSubLabId; fa: string; en: string }[]
                  ).map((sl) => (
                    <button
 key={sl.id}
 type="button"
 onClick={() => patchState({ advancedSubLab: sl.id })}
 className={`py-1.5 px-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
 state.advancedSubLab === sl.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-[#243B4E] text-slate-600 dark:text-slate-300'
 }`}
 >
                      {uiLang === 'fa' ? sl.fa : sl.en}
                    </button>
                  ))}
                </div>
              )}

              {/* Continuous Beam & SSI dedicated controls */}
              {state.workbench === 'pushover_control_ssi' && state.advancedSubLab === 'continuous_ssi' ? (
                <div className="space-y-3">
                  <div className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF]">
                    {t('تیر طره‌ای پیوسته و روش رایلی (فصول ۸ و ۱۷)', 'Continuous Cantilever & Rayleigh (Ch. 8 & 17)')}
                  </div>
                  <select
                    value={state.beamShapeId}
                    onChange={(e) => patchState({ beamShapeId: e.target.value as GeneralizedShapeId })}
                    className="w-full px-2.5 py-2 rounded-lg text-xs border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-slate-800 dark:text-slate-100"
                  >
                    <option value="exact_static">{t('تابع شکل خیز استاتیکی یکنواخت (دقت ۰.۴٪)', 'Static Uniform Deflection (0.4% err)')}</option>
                    <option value="cosine">{t('تابع شکل کسینوسی 1 - cos(πx/2L)', 'Cosine 1 - cos(πx/2L)')}</option>
                    <option value="parabolic">{t('تابع شکل سهموی (x/L)²', 'Parabolic (x/L)²')}</option>
                    <option value="linear">{t('تقریب تقریبی خطی-سهموی', 'Stiff Linear-Parabolic Trial')}</option>
                  </select>
                  <SliderField label={t('ارتفاع تیر طره‌ای L', 'Beam Height L')} value={state.beamLength_m} min={4} max={30} step={1} unit="m" onChange={(v) => patchState({ beamLength_m: v })} />
                  <SliderField label={t('صلبیت خمشی EI', 'Flexural Rigidity EI')} value={state.beamEI_kNm2} min={20000} max={500000} step={10000} unit="kN·m²" onChange={(v) => patchState({ beamEI_kNm2: v })} />

                  <div className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] pt-2 border-t border-slate-100 dark:border-[#243B4E]">
                    {t('اندرکنش خاک-سازه ولتسوس (فصل ۲۳)', 'Veletsos Soil-Structure Interaction (Ch. 23)')}
                  </div>
                  <SliderField label={t('سرعت موج برشی خاک V_s', 'Soil Shear Wave V_s')} value={state.ssiVs_ms} min={80} max={600} step={10} unit="m/s" onChange={(v) => patchState({ ssiVs_ms: v })} />
                  <SliderField label={t('شعاع معادل پی r_f', 'Foundation Radius r_f')} value={state.ssiFoundRadius_m} min={3} max={18} step={0.5} unit="m" onChange={(v) => patchState({ ssiFoundRadius_m: v })} />
                  <SliderField label={t('دوره پایه ثابت T', 'Fixed-Base Period T')} value={state.ssiFixedPeriod_s} min={0.15} max={2.0} step={0.05} unit="s" onChange={(v) => patchState({ ssiFixedPeriod_s: v })} />
                  <SliderField label={t('ارتفاع مؤثر سازه h*', 'Effective Height h*')} value={state.ssiEffHeight_m} min={5} max={45} step={1} unit="m" onChange={(v) => patchState({ ssiEffHeight_m: v })} />
                  <SliderField label={t('میرایی هیسترتیک خاک ζ_soil', 'Soil Hysteretic ζ_soil')} value={state.ssiSoilZeta} min={0.02} max={0.18} step={0.01} onChange={(v) => patchState({ ssiSoilZeta: v })} />
                </div>
              ) : (
                <>
                  {/* Earthquake selector for RHA/RSA & Control */}
                  {(state.workbench === 'mdof_rha_rsa' || state.workbench === 'pushover_control_ssi') && (
                    <div className="space-y-2 pb-2 border-b border-slate-100 dark:border-[#243B4E]">
                      <select
                        value={state.eqRecordId}
                        onChange={(e) => {
                          const id = e.target.value as GroundMotionId;
                          patchState({ eqRecordId: id, eqScalePga_g: GROUND_MOTION_META[id].defaultPga_g });
                          setTimeIdx(0);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] text-slate-800 dark:text-slate-100"
                      >
                        {(Object.keys(GROUND_MOTION_META) as GroundMotionId[]).map((id) => (
                          <option key={id} value={id}>
                            {uiLang === 'fa' ? GROUND_MOTION_META[id].nameFa : GROUND_MOTION_META[id].nameEn}
                          </option>
                        ))}
                      </select>
                      <SliderField label={t('شتاب مبنا PGA', 'Target PGA')} value={state.eqScalePga_g} min={0.1} max={1.0} step={0.05} unit="g" onChange={(v) => patchState({ eqScalePga_g: v })} />
                    </div>
                  )}

                  {/* Seismic Control Tuning (Base Isolation & TMD) */}
                  {(state.workbench === 'mdof_modal' ||
                    state.workbench === 'mdof_rha_rsa' ||
                    (state.workbench === 'pushover_control_ssi' && state.advancedSubLab === 'control_ab')) && (
                    <div className="rounded-xl border border-teal-500/30 bg-teal-50/40 dark:bg-teal-950/20 p-2.5 space-y-2">
                      <div className="text-[11px] font-bold text-teal-800 dark:text-teal-300">
                        {t('سیستم‌های کنترل لرزه‌ای (فصل ۲۰)', 'Seismic Protection Systems (Ch. 20)')}
                      </div>
                      {state.workbench !== 'pushover_control_ssi' && (
                        <div className="grid grid-cols-2 gap-1.5">
                          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={state.enableBaseIsolation}
                              onChange={(e) => patchState({ enableBaseIsolation: e.target.checked })}
                              className="accent-teal-600"
                            />
                            <span>{t('جداساز پایه', 'Base Iso')}</span>
                          </label>
                          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={state.enableRoofTmd}
                              onChange={(e) => patchState({ enableRoofTmd: e.target.checked })}
                              className="accent-amber-600"
                            />
                            <span>{t('میراگر TMD', 'Roof TMD')}</span>
                          </label>
                        </div>
                      )}
                      {(state.enableBaseIsolation || state.advancedSubLab === 'control_ab') && (
                        <>
                          <SliderField label={t('زمان تناوب جداساز T_iso', 'Isolator Period T_iso')} value={state.isoPeriod_s} min={1.5} max={4.0} step={0.1} unit="s" onChange={(v) => patchState({ isoPeriod_s: v })} />
                          <SliderField label={t('میرایی جداساز ζ_iso', 'Isolator Damping ζ_iso')} value={state.isoZeta} min={0.05} max={0.3} step={0.01} onChange={(v) => patchState({ isoZeta: v })} />
                        </>
                      )}
                      {(state.enableRoofTmd || state.advancedSubLab === 'control_ab') && (
                        <>
                          <SliderField label={t('نسبت جرم TMD (μ)', 'TMD Mass Ratio μ')} value={state.tmdMassRatio} min={0.01} max={0.12} step={0.01} onChange={(v) => patchState({ tmdMassRatio: v })} />
                          <SliderField label={t('تنظیم فرکانس TMD', 'TMD Tuning f_t/f_1')} value={state.tmdTuningRatio} min={0.8} max={1.1} step={0.01} onChange={(v) => patchState({ tmdTuningRatio: v })} />
                        </>
                      )}
                    </div>
                  )}

                  {/* Active Mode Count & Damping Designer */}
                  {(state.workbench === 'mdof_modal' || state.workbench === 'mdof_rha_rsa') && (
                    <div className="space-y-2.5 pb-2 border-b border-slate-100 dark:border-[#243B4E]">
                      <SliderField
                        label={t('تعداد مودهای فعال در تحلیل', 'Active Modes Included')}
                        value={Math.min(state.activeModeCount, modal.nDof)}
                        min={1}
                        max={modal.nDof}
                        step={1}
                        onChange={(v) => patchState({ activeModeCount: v })}
                      />
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{t('مدل میرایی (فصل ۱۱)', 'Damping Model (Ch. 11)')}</span>
                        <button
 type="button"
 onClick={() => patchState({ useRayleighDamping: !state.useRayleighDamping })}
 className="text-[11px] font-bold text-[#173B59] dark:text-[#64B5FF] underline cursor-pointer"
 >
                          {state.useRayleighDamping ? 'Rayleigh C = a₀M+a₁K' : 'Uniform Modal ζ'}
                        </button>
                      </div>
                      {state.useRayleighDamping ? (
                        <div className="grid grid-cols-2 gap-2">
                          <SliderField label={`ζ (M${state.rayleighModeI})`} value={state.rayleighZetaI} min={0.01} max={0.2} step={0.005} onChange={(v) => patchState({ rayleighZetaI: v })} />
                          <SliderField label={`ζ (M${Math.min(state.rayleighModeJ, modal.nDof)})`} value={state.rayleighZetaJ} min={0.01} max={0.2} step={0.005} onChange={(v) => patchState({ rayleighZetaJ: v })} />
                        </div>
                      ) : (
                        <SliderField label={t('میرایی مودال یکنواخت ζ', 'Uniform Modal ζ')} value={state.uniformModalZeta} min={0.01} max={0.2} step={0.005} onChange={(v) => patchState({ uniformModalZeta: v })} />
                      )}
                    </div>
                  )}

                  {/* INTERACTIVE MULTI-STORY BUILDING EDITOR (1–10 Stories) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#173B59] dark:text-white">
                        {t(`مدل‌ساز طبقات ساختمان (${state.stories.length} طبقه)`, `Building Story Editor (${state.stories.length}F)`)}
                      </span>
                      <button
 type="button"
 onClick={addStory}
 className="px-2 py-1 rounded-lg bg-[#173B59] hover:bg-[#1F4E75] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
 >
                        <Plus className="w-3 h-3" />
                        <span>{t('افزودن طبقه', 'Add Floor')}</span>
                      </button>
                    </div>

                    {/* Selected Story Quick Sliders */}
                    {state.stories[selectedStoryIdx] && (
                      <div className="rounded-xl border border-[#007AFF]/50 bg-[#FDFBF7] dark:bg-[#0B1722] p-2.5 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[#0066D6] dark:text-[#64B5FF]">
                            {t(`ویرایش سریع طبقه ${selectedStoryIdx + 1}`, `Quick Edit Floor ${selectedStoryIdx + 1}`)}
                          </span>
                          {state.stories.length > 1 && (
                            <button
 type="button"
 onClick={() => removeStory(selectedStoryIdx)}
 className="text-rose-600 hover:text-rose-700 inline-flex items-center gap-0.5 cursor-pointer"
 >
                              <Trash2 className="w-3 h-3" />
                              <span>{t('حذف', 'Del')}</span>
                            </button>
                          )}
                        </div>
                        <SliderField
                          label={t('جرم طبقه m', 'Floor Mass m')}
                          value={state.stories[selectedStoryIdx].mass_ton}
                          min={20}
                          max={300}
                          step={5}
                          unit="ton"
                          onChange={(v) => updateStory(selectedStoryIdx, 'mass_ton', v)}
                        />
                        <SliderField
                          label={t('سختی طبقه k', 'Story Stiffness k')}
                          value={state.stories[selectedStoryIdx].stiffness_kNm}
                          min={3000}
                          max={120000}
                          step={1000}
                          unit="kN/m"
                          onChange={(v) => updateStory(selectedStoryIdx, 'stiffness_kNm', v)}
                        />
                        <SliderField
                          label={t('برش تسلیم V_y', 'Yield Shear V_y')}
                          value={state.stories[selectedStoryIdx].yieldShear_kN}
                          min={150}
                          max={2500}
                          step={25}
                          unit="kN"
                          onChange={(v) => updateStory(selectedStoryIdx, 'yieldShear_kN', v)}
                        />
                      </div>
                    )}

                    {/* Compact Clickable Story List */}
                    <div className="max-h-[190px] overflow-y-auto space-y-1 pe-0.5">
                      {[...state.stories]
                        .map((st, idx) => ({ st, idx }))
                        .reverse()
                        .map(({ st, idx }) => (
                          <button
 key={st.id}
 type="button"
 onClick={() => setSelectedStoryIdx(idx)}
 className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-mono border transition-colors cursor-pointer ${
 selectedStoryIdx === idx
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-[#243B4E] text-slate-700 dark:text-slate-300 hover:border-[#007AFF]/65'
 }`}
 dir="ltr"
 >
                            <span className="font-bold">F{idx + 1}</span>
                            <span>m={st.mass_ton}t</span>
                            <span>k={(st.stiffness_kNm / 1000).toFixed(0)}k</span>
                            <span>Vy={st.yieldShear_kN}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
