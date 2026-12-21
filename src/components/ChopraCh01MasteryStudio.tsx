import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Camera,
  CheckCircle2,
  Download,
  Expand,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { RichMathText, TextbookMath } from './TextbookMath';
import {
  UniversityGlassButton,
  UniversityGlassSlider,
  UniversityGlassTabs,
  notifyGlassToast,
} from './university-glass';
import {
  CHOPRA_CH01_EPISODES,
  CHOPRA_CH01_PRESETS,
  CHOPRA_PART1_ROADMAP,
  GRAVITY_IN_S2,
  buildElCentroCsv,
  buildResponseCsv,
  clampNumber,
  computeChopraCh01Simulation,
  convertDisp,
  convertForce,
  convertStiffness,
  getUnitLabels,
  sampleSimulationAt,
  type ChopraEpisodeDef,
  type ExcitationMode,
  type PresetId,
  type UnitSystem,
} from '../lib/chopra/chopra_ch01_lab_engine';
import { ChopraCh01TimeCharts, ElCentroSparkline } from './ChopraCh01TimeCharts';
import { ChopraCh01PushoverWidget } from './ChopraCh01PushoverWidget';
import { ChopraCh01AudioPlayer } from './ChopraCh01AudioPlayer';
import { readDocumentDarkMode, subscribeDocumentDarkMode } from '../platform/liquid_glass_policy';

// Vite-bundled bespoke high-resolution studio illustrations generated specifically for Chopra Ch. 1
export const CH01_BESPOKE_PLATES = [
  {
    id: 'idealization',
    secTag: 'Sec. 1.1 – 1.2 & 1.6',
    src: new URL('../assets/images/ch01_sdof_idealization_1796384733338.webp', import.meta.url).href,
    titleFa: 'نگاره ۱.۱ · ایده‌آل‌سازی سازه‌های واقعی (سوله و برج آب) به مدل جرم–فنر–میراگر (SDOF)',
    titleEn: 'Plate 1.1 · Idealizing Real Civil Structures (Portal Frame & Water Tower) to an SDOF System',
    captionFa:
      'تبدیل قاب یک‌طبقه صنعتی و برج مخزن آب هوایی به یک درجه آزادی افقی $u(t)$: کل جرم در تراز بام/مخزن متمرکز ($m$)، سختی خمشی ستون‌ها معادل فنر خطی ($k$) و اتلاف انرژی معادل میراگر ویسکوز ($c$) مدل می‌شود.',
    captionEn:
      'Translating a real one-story industrial portal frame and elevated water tower into a single horizontal coordinate $u(t)$ with lumped mass $m$, equivalent elastic spring $k$, and viscous dashpot $c$.',
    calloutsFa: [
      'تمرکز جرم سقف و مخزن در تراز فوقانی و صرف‌نظر از جرم ناچیز ستون‌ها',
      'معادل‌سازی سختی جانبی ستون‌ها با فنر خطی بدون جرم ($f_S = ku$)',
      'تجمیع تمام مکانیزم‌های اتلاف انرژی در میراگر ویسکوز معادل ($f_D = c\\dot{u}$)',
    ],
    calloutsEn: [
      'Mass lumped at roof/tank level; column mass & axial shortening neglected',
      'Lateral column bending stiffness idealized as massless linear spring ($f_S = ku$)',
      'Distributed energy dissipation condensed into viscous dashpot ($f_D = c\\dot{u}$)',
    ],
  },
  {
    id: 'dalembert',
    secTag: 'Sec. 1.3 – 1.5',
    src: new URL('../assets/images/ch01_dalembert_equilibrium_1796384734317.webp', import.meta.url).href,
    titleFa: 'نگاره ۱.۲ · تعادل دینامیکی دالامبر، سختی خمشی و میراگر ویسکوز تحت جک دینامیکی',
    titleEn: "Plate 1.2 · d'Alembert Dynamic Equilibrium, Column Double-Curvature & Hydraulic Dashpot",
    captionFa:
      'آزمایشگاه دینامیک سازه: جک هیدرولیک نیروی $p(t)$ را به دال سقف وارد می‌کند و در هر لحظه تعادل دقیق میان نیروی اینرسی $f_I = m\\ddot{u}$، نیروی میرایی ویسکوز $f_D = c\\dot{u}$ و نیروی بازگرداننده ستون‌ها $f_S = ku$ برقرار است.',
    captionEn:
      'Dynamic testing rig: a horizontal actuator drives the heavy roof slab while columns flex in double curvature alongside a helical spring and cutaway viscous oil dashpot obeying $f_I + f_D + f_S = p(t)$.',
    calloutsFa: [
      'خمش دوگانه (S-شکل) ستون‌ها بین فونداسیون گیردار و دال صلب سقف',
      'مقاومت متناسب با سرعت پیستون سوراخ‌دار داخل سیال ویسکوز میراگر',
      'تعادل لحظه‌ای بردارها: $f_I(t) + f_D(t) + f_S(t) = p(t)$',
    ],
    calloutsEn: [
      'S-shaped double curvature in columns between rigid roof slab and fixed base',
      'Velocity-proportional resistance inside the hydraulic viscous dashpot',
      'Instantaneous dynamic equilibrium: $f_I(t) + f_D(t) + f_S(t) = p(t)$',
    ],
  },
  {
    id: 'earthquake_peff',
    secTag: 'Sec. 1.7',
    src: new URL('../assets/images/ch01_earthquake_effective_force_1796384735676.webp', import.meta.url).href,
    titleFa: 'نگاره ۱.۳ · تحریک زلزله روی میز لرزه، جابه‌جایی نسبی $u(t)$ و نیروی زلزله مؤثر $p_{\\text{eff}}(t)$',
    titleEn: 'Plate 1.3 · Shake-Table Earthquake Excitation, Relative Drift $u(t)$ & Effective Force $p_{\\text{eff}}(t)$',
    captionFa:
      'حرکت افقی میز لرزه $u_g(t)$ به پای ستون‌ها وارد می‌شود؛ اما دال سنگین سقف به‌دلیل اینرسی عقب می‌ماند و تغییرشکل نسبی $u = u^t - u_g$ ایجاد می‌کند که دقیقاً معادل اعمال نیروی $-m\\ddot{u}_g(t)$ به سازه پایه‌ثابت است.',
    captionEn:
      'Horizontal shake-table motion $u_g(t)$ shifts the foundation while roof inertia creates relative column drift $u = u^t - u_g$ — dynamically identical to applying $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$ on a fixed-base frame.',
    calloutsFa: [
      'شتاب کل بام ($\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$) عامل تولید نیروی اینرسی در تراز سقف است',
      'نیروهای داخلی ستون‌ها ($f_S = ku$) فقط تابع تغییرشکل نسبی $u$ هستند نه $u_g$',
      'هم‌ارزی بنیادین فصل ۱: $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$',
    ],
    calloutsEn: [
      'Total roof acceleration ($\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$) mobilizes roof inertial force',
      'Column shear & bending depend strictly on relative drift $u$, never rigid-body $u_g$',
      'Core Ch. 1 equivalence: $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$',
    ],
  },
  {
    id: 'appendix1_stiffness',
    secTag: 'Sec. 1.8 & Appendix 1',
    src: new URL('../assets/images/ch01_flexural_stiffness_app1_1796384739344.webp', import.meta.url).href,
    titleFa: 'نگاره ۱.۴ · مقایسه آزمایشگاهی ضرایب سختی خمشی ضمیمه ۱ (پای گیردار، مفصلی و تیر انعطاف‌پذیر)',
    titleEn: 'Plate 1.4 · Appendix 1 Flexural Stiffness Comparison: Fixed Base, Pinned Base & Flexible Girder',
    captionFa:
      'سه نمونه قاب تحت جابه‌جایی جانبی برابر: (چپ) پای گیردار با تیر صلب و انحنای دوگانه ($12EI/h^3$)، (وسط) پای مفصلی با انحنای تک‌گانه و سختی یک‌چهارم ($3EI/h^3$)، و (راست) تیر انعطاف‌پذیر با دوران گره‌های فوقانی (تابع $\\rho$).',
    captionEn:
      'Three precision frame specimens under equal lateral sway: fixed-base double curvature ($12EI/h^3$), pinned single curvature ($3EI/h^3$ — 4× softer), and flexible-girder joint rotation governed by $\\rho$.',
    calloutsFa: [
      'تبدیل پای گیردار به مفصلی، سختی جانبی قاب را دقیقاً به یک‌چهارم (۲۵٪) کاهش می‌دهد',
      'در قاب با تیر انعطاف‌پذیر، دوران گره بام نقطه عطف ستون را جابه‌جا و سختی را کم می‌کند',
      'فرمول دقیق چوپرا: $k = \\frac{24EI_c}{h^3}\\cdot\\frac{12\\rho+1}{12\\rho+4}$',
    ],
    calloutsEn: [
      'Changing fixed column bases to pins drops lateral stiffness by exactly 75% (factor of 1/4)',
      'Flexible roof girder rotation reduces lateral stiffness continuously via $\\rho = \\frac{I_b/L}{2I_c/h}$',
      'Exact Chopra formula: $k = \\frac{24EI_c}{h^3}\\cdot\\frac{12\\rho+1}{12\\rho+4}$',
    ],
  },
] as const;

type StudioSectionId = 'audio' | 'lab' | 'concepts' | 'pushover' | 'data' | 'plates';

interface ChopraCh01MasteryStudioProps {
  langMode: LangMode;
  hideAudioPlayer?: boolean;
}

interface LabDisplayFlags {
  ghost: boolean;
  grid: boolean;
  trail: boolean;
  loop: boolean;
  vS: boolean;
  vD: boolean;
  vI: boolean;
  vP: boolean;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

function drawVectorArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  color: string,
  label: string
) {
  if (Math.abs(len) < 2.5) return;
  const dir = Math.sign(len);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + len - dir * 7, y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + len, y);
  ctx.lineTo(x + len - dir * 8.5, y - 4.5);
  ctx.lineTo(x + len - dir * 8.5, y + 4.5);
  ctx.closePath();
  ctx.fill();

  if (label) {
    ctx.font = '600 10.5px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = dir > 0 ? 'left' : 'right';
    ctx.fillText(label, x + len + dir * 6, y + 3.5);
  }
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const EPISODE_ACCENT_STYLES: Record<
  ChopraEpisodeDef['accent'],
  { badge: string; border: string; topBar: string }
> = {
  blue: {
    badge: 'text-[#0066D6] dark:text-[#64B5FF]',
    border: 'hover:border-[#007AFF]/50 dark:hover:border-[#64B5FF]/45',
    topBar: 'bg-[#007AFF] dark:bg-[#3291FF]',
  },
  cyan: {
    badge: 'text-sky-700 dark:text-sky-300',
    border: 'hover:border-sky-500/50 dark:hover:border-sky-400/45',
    topBar: 'bg-sky-500 dark:bg-sky-400',
  },
  indigo: {
    badge: 'text-indigo-700 dark:text-violet-300',
    border: 'hover:border-indigo-500/50 dark:hover:border-violet-400/45',
    topBar: 'bg-indigo-600 dark:bg-violet-400',
  },
  emerald: {
    badge: 'text-emerald-700 dark:text-emerald-300',
    border: 'hover:border-emerald-500/50 dark:hover:border-emerald-400/45',
    topBar: 'bg-emerald-600 dark:bg-emerald-400',
  },
  rose: {
    badge: 'text-rose-700 dark:text-rose-300',
    border: 'hover:border-rose-500/50 dark:hover:border-rose-400/45',
    topBar: 'bg-rose-600 dark:bg-rose-400',
  },
};

export const ChopraCh01MasteryStudio: React.FC<ChopraCh01MasteryStudioProps> = memo(({ langMode, hideAudioPlayer = false }) => {
  const isFa = langMode !== 'en';
  // Keep theme in a ref so Light/Dark toggle repaints the canvas directly with ZERO studio React re-render
  const isDarkRef = useRef<boolean>(readDocumentDarkMode());

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      !!window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  // Core simulation state
  const [activeNav, setActiveNav] = useState<StudioSectionId>('lab');
  const [sc, setSc] = useState<ExcitationMode>('eq');
  const [preset, setPreset] = useState<PresetId>('empty');
  const [w, setW] = useState<number>(20.03);
  const [Tn, setTn] = useState<number>(0.50);
  const [zeta, setZeta] = useState<number>(2.76);
  const [p0, setP0] = useState<number>(16.4);
  const [u0, setU0] = useState<number>(2.0);
  const [speed, setSpeed] = useState<number>(1.0);
  const [exag, setExag] = useState<number>(8);
  const [zoom, setZoom] = useState<number>(1.0);
  const [units, setUnits] = useState<UnitSystem>('us');
  const [playing, setPlaying] = useState<boolean>(!reducedMotion);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [zoomPlateId, setZoomPlateId] = useState<string | null>(null);
  const [flags, setFlags] = useState<LabDisplayFlags>({
    ghost: true,
    grid: true,
    trail: true,
    loop: true,
    vS: true,
    vD: true,
    vI: true,
    vP: true,
  });

  // Compute verified Newmark response whenever structural/excitation inputs change
  const sim = useMemo(
    () => computeChopraCh01Simulation({ sc, preset, w, Tn, zeta, p0, u0 }),
    [sc, preset, w, Tn, zeta, p0, u0]
  );

  const unitLabels = useMemo(() => getUnitLabels(units), [units]);

  // Section refs for smooth navigation
  const audioSecRef = useRef<HTMLDivElement | null>(null);
  const labSecRef = useRef<HTMLDivElement | null>(null);
  const conceptsSecRef = useRef<HTMLDivElement | null>(null);
  const pushoverSecRef = useRef<HTMLDivElement | null>(null);
  const dataSecRef = useRef<HTMLDivElement | null>(null);
  const roadmapRef = useRef<HTMLDivElement | null>(null);
  const platesSecRef = useRef<HTMLDivElement | null>(null);

  // High-frequency mutable animation refs (zero React re-renders at 60Hz)
  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef<number>(0);
  const prevTRef = useRef<number>(0);
  const pulseRef = useRef<number>(0);
  const trailRef = useRef<Array<{ x: number; y: number }>>([]);
  const dustRef = useRef<DustParticle[]>([]);
  const isStageVisibleRef = useRef<boolean>(true);
  const wasPlayingBeforeScrubRef = useRef<boolean>(false);
  const cursorDrawersRef = useRef<Set<() => void>>(new Set());

  // Direct DOM refs for 60Hz numeric HUD values
  const hudTRef = useRef<HTMLElement | null>(null);
  const hudURef = useRef<HTMLElement | null>(null);
  const hudARef = useRef<HTMLElement | null>(null);
  const trTRef = useRef<HTMLElement | null>(null);
  const trRatioRef = useRef<HTMLElement | null>(null);
  const exBadgeRef = useRef<HTMLDivElement | null>(null);

  // Cached stage viewport dimensions updated solely by ResizeObserver (zero 60fps forced layout)
  const stageSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const lastHudUpdateRef = useRef<number>(0);

  // Latest render config mirror for RAF loop
  const liveCfgRef = useRef({
    sim,
    sc,
    Tn,
    speed,
    exag,
    zoom,
    units,
    playing,
    isDark: isDarkRef.current,
    isFa,
    soundEnabled,
    flags,
  });
  liveCfgRef.current = {
    sim,
    sc,
    Tn,
    speed,
    exag,
    zoom,
    units,
    playing,
    isDark: isDarkRef.current,
    isFa,
    soundEnabled,
    flags,
  };

  // Reset trail & clamp time when simulation recomputes
  useEffect(() => {
    timeRef.current = clampNumber(timeRef.current, 0, sim.dur);
    prevTRef.current = timeRef.current;
    trailRef.current = [];
    dustRef.current = [];
    pulseRef.current = 0;
  }, [sim]);

  // Optional Web Audio seismic rumble & excitation cue engine
  const audioRef = useRef<{
    ctx: AudioContext | null;
    eqGain: GainNode | null;
    comp: DynamicsCompressorNode | null;
  }>({ ctx: null, eqGain: null, comp: null });

  const ensureAudio = useCallback(() => {
    if (audioRef.current.ctx) {
      if (audioRef.current.ctx.state === 'suspended') {
        void audioRef.current.ctx.resume().catch(() => {});
      }
      return true;
    }
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return false;
      const ctx = new Ctx();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 4;
      comp.connect(ctx.destination);

      const len = 2 * ctx.sampleRate;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let l = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        l = (l + 0.04 * white) / 1.04;
        data[i] = clampNumber(l * 3.2 + white * 0.12, -1, 1);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 180;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 320;
      bp.Q.value = 1.2;

      const lpG = ctx.createGain();
      lpG.gain.value = 0.85;
      const bpG = ctx.createGain();
      bpG.gain.value = 0.55;
      const eqGain = ctx.createGain();
      eqGain.gain.value = 0;

      src.connect(lp);
      lp.connect(lpG);
      lpG.connect(eqGain);
      src.connect(bp);
      bp.connect(bpG);
      bpG.connect(eqGain);
      eqGain.connect(comp);
      src.start();

      audioRef.current = { ctx, eqGain, comp };
      return true;
    } catch {
      return false;
    }
  }, []);

  const playCue = useCallback(
    (type: 'step' | 'free') => {
      if (!liveCfgRef.current.soundEnabled || document.hidden) return;
      if (!ensureAudio()) return;
      const { ctx, comp } = audioRef.current;
      if (!ctx || !comp || ctx.state !== 'running') return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        if (type === 'step') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(190, now);
          osc.frequency.exponentialRampToValueAtTime(58, now + 0.14);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.28, now + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        } else {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(160, now + 0.12);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.22, now + 0.008);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        }
        osc.connect(g);
        g.connect(comp);
        osc.start(now);
        osc.stop(now + 0.2);
      } catch {
        // ignore audio errors
      }
    },
    [ensureAudio]
  );

  useEffect(() => {
    return () => {
      if (audioRef.current.ctx) {
        void audioRef.current.ctx.close().catch(() => {});
        audioRef.current = { ctx: null, eqGain: null, comp: null };
      }
    };
  }, []);

  const registerCursorDrawer = useCallback((fn: () => void) => {
    cursorDrawersRef.current.add(fn);
    return () => {
      cursorDrawersRef.current.delete(fn);
    };
  }, []);

  // Paint one crisp frame of the live SDOF stage canvas + HUD + chart cursors
  const drawStageFrame = useCallback((forceHud = false) => {
    const cv = stageCanvasRef.current;
    const wrap = stageWrapRef.current;
    if (!cv || !wrap) return;

    let SW = stageSizeRef.current.w;
    let SH = stageSizeRef.current.h;
    if (SW < 20 || SH < 20) {
      const rect = wrap.getBoundingClientRect();
      SW = rect.width;
      SH = rect.height;
      stageSizeRef.current = { w: SW, h: SH };
    }
    if (SW < 20 || SH < 20) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(SW * dpr);
    const targetH = Math.round(SH * dpr);
    if (cv.width !== targetW || cv.height !== targetH) {
      cv.width = targetW;
      cv.height = targetH;
    }

    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const cfg = liveCfgRef.current;
    const curSim = cfg.sim;
    const curT = clampNumber(timeRef.current, 0, curSim.dur);
    const cur = sampleSimulationAt(curSim, curT);
    const dark = cfg.isDark;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.direction = 'ltr';

    // Dual-theme architectural drafting backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, SH);
    if (dark) {
      bgGrad.addColorStop(0, '#0C1524');
      bgGrad.addColorStop(1, '#080F1A');
    } else {
      bgGrad.addColorStop(0, '#F6FAFE');
      bgGrad.addColorStop(1, '#EBF2FA');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, SW, SH);

    const glow = ctx.createRadialGradient(
      SW * 0.5,
      SH,
      10,
      SW * 0.5,
      SH,
      Math.max(SW, SH) * 0.65
    );
    glow.addColorStop(0, dark ? 'rgba(50, 145, 255, 0.11)' : 'rgba(0, 122, 255, 0.08)');
    glow.addColorStop(1, 'rgba(0, 122, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, SW, SH);

    const zm = cfg.zoom;
    const groundY = SH * 0.8;
    const L = SH * 0.52 * zm;
    const cx = SW * 0.5;
    const baseScale = ((Math.min(SW, SH) * 0.54 * zm) / 160) * cfg.exag;
    const maxAllowed = SW * 0.42;
    const rawPeakPx = curSim.dispPeak * baseScale;
    const capped = rawPeakPx > maxAllowed && rawPeakPx > 1;
    const ds = capped ? maxAllowed / curSim.dispPeak : baseScale;

    if (exBadgeRef.current) {
      const nextBadge = capped
        ? cfg.isFa
          ? `×${cfg.exag} (محدودشده)`
          : `×${cfg.exag} (capped)`
        : cfg.isFa
          ? `×${cfg.exag} · مقیاس نمایشی`
          : `×${cfg.exag} · visual scale`;
      if (exBadgeRef.current.textContent !== nextBadge) {
        exBadgeRef.current.textContent = nextBadge;
      }
    }

    const gx = cx + cur.ug * ds;
    const ux = cur.u * ds;
    const topX = gx + ux;

    // Engineering grid
    if (cfg.flags.grid) {
      ctx.strokeStyle = dark ? 'rgba(100, 181, 255, 0.07)' : 'rgba(23, 59, 89, 0.065)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < SW; x += 40) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, SH);
      }
      for (let y = 0; y < SH; y += 40) {
        ctx.moveTo(0, y);
        ctx.lineTo(SW, y);
      }
      ctx.stroke();
    }

    // Center reference line
    ctx.strokeStyle = dark ? 'rgba(226, 232, 240, 0.18)' : 'rgba(23, 59, 89, 0.2)';
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(cx, SH * 0.08);
    ctx.lineTo(cx, groundY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving shake-table / ground slab with hatch
    const gw = SW * 0.94;
    ctx.fillStyle = dark ? '#16243A' : '#DCE7F3';
    ctx.fillRect(gx - gw / 2, groundY, gw, SH * 0.14);
    ctx.save();
    ctx.beginPath();
    ctx.rect(gx - gw / 2, groundY, gw, SH * 0.14);
    ctx.clip();
    ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.3)' : 'rgba(23, 59, 89, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = gx - gw / 2 - 20; x < gx + gw / 2 + 20; x += 14) {
      ctx.moveTo(x, groundY + SH * 0.14);
      ctx.lineTo(x + 16, groundY);
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = dark ? '#3B587A' : '#173B59';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx - gw / 2, groundY);
    ctx.lineTo(gx + gw / 2, groundY);
    ctx.stroke();

    const tankW = 114 * zm;
    const tankH = 58 * zm;
    const tankTop = groundY - L - tankH;
    const isFrameLike = curSim.struct === 'frame' || curSim.struct === 'braced';
    const shape = (z: number) =>
      curSim.struct === 'frame'
        ? ux * (3 * z * z - 2 * z * z * z)
        : curSim.struct === 'braced'
          ? ux * z
          : ux * (1.5 * z * z - 0.5 * z * z * z);

    // Ghost undeformed outline
    if (cfg.flags.ghost) {
      ctx.strokeStyle = dark ? 'rgba(226, 232, 240, 0.24)' : 'rgba(23, 59, 89, 0.25)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.4;
      if (isFrameLike) {
        ctx.strokeRect(gx - 82 * zm, groundY - L - 16 * zm, 164 * zm, 16 * zm);
        ctx.beginPath();
        ctx.moveTo(gx - 68 * zm, groundY);
        ctx.lineTo(gx - 68 * zm, groundY - L);
        ctx.moveTo(gx + 68 * zm, groundY);
        ctx.lineTo(gx + 68 * zm, groundY - L);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(gx - 12 * zm, groundY);
        ctx.lineTo(gx - 9 * zm, groundY - L);
        ctx.lineTo(gx + 9 * zm, groundY - L);
        ctx.lineTo(gx + 12 * zm, groundY);
        ctx.stroke();
        ctx.strokeRect(gx - tankW / 2, tankTop, tankW, tankH);
      }
      ctx.setLineDash([]);
    }

    // Active structure geometry
    let massY = tankTop + tankH / 2;
    const primaryBlue = dark ? '#38BDF8' : '#007AFF';

    if (isFrameLike) {
      const colW = 10.5 * zm;
      const by = groundY - L;
      massY = by - 8 * zm;

      if (curSim.struct === 'braced') {
        const b1Tension = cur.u >= 0;
        ctx.save();
        ctx.lineWidth = b1Tension ? 2.7 * zm : 1.3 * zm;
        ctx.strokeStyle = b1Tension
          ? primaryBlue
          : dark
            ? 'rgba(148, 163, 184, 0.3)'
            : 'rgba(100, 116, 139, 0.32)';
        if (!b1Tension) ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(gx - 68 * zm, groundY);
        ctx.lineTo(topX + 68 * zm, by);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.lineWidth = !b1Tension ? 2.7 * zm : 1.3 * zm;
        ctx.strokeStyle = !b1Tension
          ? primaryBlue
          : dark
            ? 'rgba(148, 163, 184, 0.3)'
            : 'rgba(100, 116, 139, 0.32)';
        if (b1Tension) ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(gx + 68 * zm, groundY);
        ctx.lineTo(topX - 68 * zm, by);
        ctx.stroke();
        ctx.restore();
      }

      for (const side of [-1, 1]) {
        const bx = gx + side * 68 * zm;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const z = i / 24;
          const x = bx + shape(z) - colW / 2;
          const y = groundY - z * L;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        for (let i = 24; i >= 0; i--) {
          const z = i / 24;
          ctx.lineTo(bx + shape(z) + colW / 2, groundY - z * L);
        }
        ctx.closePath();
        const colGrad = ctx.createLinearGradient(bx - colW, 0, bx + colW, 0);
        if (dark) {
          colGrad.addColorStop(0, '#4E5D75');
          colGrad.addColorStop(0.5, '#9BA9BF');
          colGrad.addColorStop(1, '#3D4B63');
        } else {
          colGrad.addColorStop(0, '#334E68');
          colGrad.addColorStop(0.5, '#627D98');
          colGrad.addColorStop(1, '#243B53');
        }
        ctx.fillStyle = colGrad;
        ctx.fill();
      }

      ctx.fillStyle = dark ? '#7C8FA9' : '#173B59';
      ctx.fillRect(topX - 82 * zm, by - 16 * zm, 164 * zm, 16 * zm);
      ctx.fillStyle = primaryBlue;
      ctx.fillRect(topX - 28 * zm, by - 26 * zm, 56 * zm, 10 * zm);
    } else {
      // Tapered concrete shaft + elevated water tank
      ctx.beginPath();
      for (let i = 0; i <= 26; i++) {
        const z = i / 26;
        const x = gx + shape(z) - (13 - 4 * z) * zm;
        const y = groundY - z * L;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = 26; i >= 0; i--) {
        const z = i / 26;
        ctx.lineTo(gx + shape(z) + (13 - 4 * z) * zm, groundY - z * L);
      }
      ctx.closePath();
      const shaftGrad = ctx.createLinearGradient(gx - 14 * zm, 0, gx + 14 * zm, 0);
      if (dark) {
        shaftGrad.addColorStop(0, '#53627A');
        shaftGrad.addColorStop(0.45, '#A3B1C6');
        shaftGrad.addColorStop(1, '#414F66');
      } else {
        shaftGrad.addColorStop(0, '#486581');
        shaftGrad.addColorStop(0.45, '#829AB1');
        shaftGrad.addColorStop(1, '#334E68');
      }
      ctx.fillStyle = shaftGrad;
      ctx.fill();

      ctx.strokeStyle = dark ? 'rgba(15, 23, 42, 0.35)' : 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1;
      for (const z of [0.25, 0.5, 0.75]) {
        ctx.beginPath();
        ctx.moveTo(gx + shape(z) - (13 - 4 * z) * zm, groundY - z * L);
        ctx.lineTo(gx + shape(z) + (13 - 4 * z) * zm, groundY - z * L);
        ctx.stroke();
      }

      const tx = topX - tankW / 2;
      const tankGrad = ctx.createLinearGradient(tx, 0, tx + tankW, 0);
      if (dark) {
        tankGrad.addColorStop(0, '#5C6C84');
        tankGrad.addColorStop(0.4, '#B2C0D4');
        tankGrad.addColorStop(1, '#4A5970');
      } else {
        tankGrad.addColorStop(0, '#627D98');
        tankGrad.addColorStop(0.4, '#BCCCDC');
        tankGrad.addColorStop(1, '#486581');
      }
      ctx.fillStyle = tankGrad;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(tx, tankTop, tankW, tankH, 7 * zm);
      } else {
        ctx.rect(tx, tankTop, tankW, tankH);
      }
      ctx.fill();

      // Sloshing water inside tank
      if (curSim.water > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(tx + 2, tankTop + 2, tankW - 4, tankH - 4);
        ctx.clip();
        const wl = tankTop + tankH * (1 - curSim.water);
        const tilt = clampNumber(-(cur.a + cur.ag) / GRAVITY_IN_S2, -1, 1) * 0.14;
        ctx.fillStyle = dark ? 'rgba(56, 189, 248, 0.48)' : 'rgba(0, 122, 255, 0.42)';
        ctx.beginPath();
        ctx.moveTo(tx, wl + (Math.tan(tilt) * tankW) / 2);
        ctx.lineTo(tx + tankW, wl - (Math.tan(tilt) * tankW) / 2);
        ctx.lineTo(tx + tankW, tankTop + tankH);
        ctx.lineTo(tx, tankTop + tankH);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Conical roof + Liquid Glass beacon
      ctx.fillStyle = dark ? '#8294AD' : '#334E68';
      ctx.beginPath();
      ctx.moveTo(tx - 6 * zm, tankTop);
      ctx.lineTo(topX, tankTop - 20 * zm);
      ctx.lineTo(tx + tankW + 6 * zm, tankTop);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = primaryBlue;
      ctx.fillRect(topX - 3 * zm, tankTop - 26 * zm, 6 * zm, 7 * zm);
    }

    // Motion trail
    if (cfg.flags.trail && cfg.playing) {
      trailRef.current.push({ x: topX, y: massY });
      if (trailRef.current.length > 240) trailRef.current.shift();
    }
    if (cfg.flags.trail && trailRef.current.length > 1) {
      const pts = trailRef.current;
      for (let i = 1; i < pts.length; i++) {
        const alpha = (i / pts.length) * (dark ? 0.42 : 0.34);
        ctx.strokeStyle = dark
          ? `rgba(56, 189, 248, ${alpha})`
          : `rgba(0, 122, 255, ${alpha})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
    }

    // Relative displacement vector u
    const uY = isFrameLike ? groundY - L - 40 * zm : tankTop - 16 * zm;
    if (Math.abs(ux) > 2.5) {
      drawVectorArrow(ctx, gx, uY, ux, primaryBlue, 'u');
    }

    // D'Alembert FBD vectors (p/p_eff, fS, fD, fI)
    const fScale = (Math.min(88, SW * 0.22) * zm) / curSim.fmax;
    const rows: Array<[number, string, string, number]> = [];
    if (cfg.flags.vP && Math.abs(cur.pe) > 1e-6) {
      rows.push([
        cur.pe,
        dark ? '#E2E8F0' : '#0F273B',
        cfg.sc === 'eq' ? 'p_eff' : 'p',
        -30,
      ]);
    }
    if (cfg.flags.vS) {
      rows.push([-cur.fS, dark ? '#A78BFA' : '#6D28D9', 'fS', -10]);
    }
    if (cfg.flags.vD) {
      rows.push([-cur.fD, dark ? '#34D399' : '#059669', 'fD', 10]);
    }
    if (cfg.flags.vI) {
      rows.push([-cur.fI, dark ? '#F87171' : '#E11D48', 'fI', 30]);
    }
    for (const [val, col, lab, dy] of rows) {
      drawVectorArrow(ctx, topX, massY + dy * zm, val * fScale, col, lab);
    }

    // Subtle ground dust during strong El Centro shaking
    if (
      !reducedMotion &&
      cfg.sc === 'eq' &&
      cfg.playing &&
      Math.abs(cur.ag) / GRAVITY_IN_S2 > 0.1 &&
      dustRef.current.length < 75
    ) {
      for (let i = 0; i < 2; i++) {
        dustRef.current.push({
          x: gx + (Math.random() - 0.5) * gw * 0.78,
          y: groundY,
          vx: (Math.random() - 0.5) * 30,
          vy: -20 - Math.random() * 38,
          life: 1,
        });
      }
    }
    for (let i = dustRef.current.length - 1; i >= 0; i--) {
      const pt = dustRef.current[i];
      pt.x += pt.vx * 0.016;
      pt.y += pt.vy * 0.016;
      pt.vy += 30 * 0.016;
      pt.life -= 0.022;
      if (pt.life <= 0) {
        dustRef.current.splice(i, 1);
        continue;
      }
      ctx.fillStyle = dark
        ? `rgba(148, 163, 184, ${pt.life * 0.34})`
        : `rgba(23, 59, 89, ${pt.life * 0.2})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Peak response pulse ring
    if (prevTRef.current < curSim.tp && curT >= curSim.tp && curSim.uo > 0.01) {
      pulseRef.current = 1;
    }
    if (pulseRef.current > 0.02) {
      ctx.strokeStyle = dark
        ? `rgba(56, 189, 248, ${pulseRef.current})`
        : `rgba(0, 122, 255, ${pulseRef.current})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(topX, massY, (1 - pulseRef.current) * 62 + 18, 0, Math.PI * 2);
      ctx.stroke();
      pulseRef.current *= 0.93;
    }
    prevTRef.current = curT;

    // Update live HUD DOM spans directly (0 React re-renders, throttled to ~15Hz while playing)
    const nowMs = typeof performance !== 'undefined' ? performance.now() : 0;
    if (forceHud || !cfg.playing || nowMs - lastHudUpdateRef.current >= 66) {
      lastHudUpdateRef.current = nowMs;
      if (hudTRef.current) hudTRef.current.textContent = curT.toFixed(2);
      if (hudURef.current) hudURef.current.textContent = convertDisp(cur.u, cfg.units).toFixed(2);
      if (hudARef.current) hudARef.current.textContent = (cur.ag / GRAVITY_IN_S2).toFixed(3);
      if (trTRef.current) trTRef.current.textContent = curT.toFixed(2);
      if (trRatioRef.current) trRatioRef.current.textContent = (curT / cfg.Tn).toFixed(2);
    }

    // Sync time-chart cursors
    cursorDrawersRef.current.forEach((fn) => fn());

    // Update Web Audio seismic rumble level if enabled
    const { ctx: actx, eqGain } = audioRef.current;
    if (actx && eqGain && actx.state === 'running') {
      const mag = Math.abs(cur.ag) / GRAVITY_IN_S2;
      const level = Math.pow(clampNumber(mag / 0.32, 0, 1), 0.72);
      const targetGain =
        !document.hidden && cfg.soundEnabled && cfg.playing && cfg.sc === 'eq' ? level * 0.58 : 0;
      eqGain.gain.setTargetAtTime(targetGain, actx.currentTime, 0.045);
    }
  }, [reducedMotion]);

  // Repaint stage immediately when global Light/Dark mode toggles (zero React re-render)
  useEffect(() => {
    const applyDark = (dark: boolean) => {
      isDarkRef.current = dark;
      liveCfgRef.current.isDark = dark;
      drawStageFrame(true);
    };
    applyDark(readDocumentDarkMode());
    return subscribeDocumentDarkMode(applyDark);
  }, [drawStageFrame]);

  // Pause animation automatically when stage is off-screen or tab is hidden
  useEffect(() => {
    const el = stageWrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        isStageVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Re-draw on resize or any static configuration change (update cached stage size only on resize)
  useEffect(() => {
    drawStageFrame(true);
    const wrap = stageWrapRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const cr = entries[0]?.contentRect;
      if (cr && cr.width >= 20 && cr.height >= 20) {
        stageSizeRef.current = { w: cr.width, h: cr.height };
      } else {
        stageSizeRef.current = { w: wrap.clientWidth, h: wrap.clientHeight };
      }
      drawStageFrame(true);
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [drawStageFrame, sim, units, exag, zoom, flags]);

  // Main animation loop — runs only while playing
  useEffect(() => {
    if (!playing) {
      const { ctx: actx, eqGain } = audioRef.current;
      if (actx && eqGain && actx.state === 'running') {
        eqGain.gain.setTargetAtTime(0, actx.currentTime, 0.03);
      }
      drawStageFrame();
      return;
    }

    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dtms = Math.min(50, Math.max(0, now - last));
      last = now;

      if (!document.hidden && isStageVisibleRef.current) {
        const cfg = liveCfgRef.current;
        let nextT = timeRef.current + (dtms / 1000) * cfg.speed;
        if (nextT >= cfg.sim.dur) {
          if (cfg.flags.loop) {
            nextT = 0;
            trailRef.current = [];
          } else {
            nextT = cfg.sim.dur;
            timeRef.current = nextT;
            drawStageFrame();
            setPlaying(false);
            return;
          }
        }
        timeRef.current = nextT;
        drawStageFrame();
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [playing, drawStageFrame]);

  // Preset & control helpers
  const applyPreset = useCallback(
    (key: PresetId, announce = false) => {
      setPreset(key);
      if (key !== 'custom') {
        const p = CHOPRA_CH01_PRESETS[key];
        setW(p.w);
        setTn(p.Tn);
        setZeta(p.zeta);
        if (announce) {
          notifyGlassToast(
            isFa ? `سازه به «${p.labelFa}» تغییر یافت` : `Switched to ${p.labelEn}`
          );
        }
      }
    },
    [isFa]
  );

  const handleExcitationChange = useCallback(
    (nextSc: ExcitationMode) => {
      setSc(nextSc);
      timeRef.current = 0;
      trailRef.current = [];
      if (nextSc === 'step') playCue('step');
      else if (nextSc === 'free') playCue('free');
      notifyGlassToast(
        nextSc === 'eq'
          ? isFa
            ? 'رکورد واقعی زلزلهٔ El Centro 1940 NS اعمال شد'
            : 'El Centro 1940 NS earthquake record applied'
          : nextSc === 'step'
            ? isFa
              ? 'تحریک نیروی پلهٔ ناگهانی (مثال ۱.۸) فعال شد'
              : 'Sudden step force (Ex. 1.8) active'
            : isFa
              ? 'آزمایش ارتعاش آزاد با رهاسازی ناگهانی (مثال ۲.۶) فعال شد'
              : 'Free vibration release (Ex. 2.6) active'
      );
    },
    [isFa, playCue]
  );

  const handleJumpPeak = useCallback(() => {
    timeRef.current = sim.tp;
    setPlaying(false);
    drawStageFrame();
    notifyGlassToast(
      isFa
        ? `توقف در لحظهٔ پیک پاسخ t* = ${sim.tp.toFixed(2)} s`
        : `Paused at peak response t* = ${sim.tp.toFixed(2)} s`
    );
  }, [sim.tp, drawStageFrame, isFa]);

  const handleRestart = useCallback(() => {
    timeRef.current = 0;
    trailRef.current = [];
    setPlaying(true);
    if (sc === 'step') playCue('step');
    else if (sc === 'free') playCue('free');
    drawStageFrame();
  }, [sc, playCue, drawStageFrame]);

  const handleResetAll = useCallback(() => {
    setSc('eq');
    setPreset('empty');
    setW(20.03);
    setTn(0.50);
    setZeta(2.76);
    setP0(16.4);
    setU0(2.0);
    setSpeed(1.0);
    setExag(8);
    setZoom(1.0);
    setUnits('us');
    setFlags({
      ghost: true,
      grid: true,
      trail: true,
      loop: true,
      vS: true,
      vD: true,
      vI: true,
      vP: true,
    });
    timeRef.current = 0;
    trailRef.current = [];
    setPlaying(!reducedMotion);
    notifyGlassToast(
      isFa ? 'تمام پارامترها به حالت پیش‌فرض کتاب بازنشانی شد' : 'Reset to verified Chopra 4e defaults'
    );
  }, [isFa, reducedMotion]);

  const handleRandomize = useCallback(() => {
    const scs: ExcitationMode[] = ['eq', 'step', 'free'];
    const prs: Array<Exclude<PresetId, 'custom'>> = ['empty', 'full', 'bldgNS', 'bldgEW'];
    const nextSc = scs[Math.floor(Math.random() * scs.length)];
    const basePreset = CHOPRA_CH01_PRESETS[prs[Math.floor(Math.random() * prs.length)]];
    setSc(nextSc);
    setPreset('custom');
    setW(basePreset.w);
    setZeta(Math.round((1 + Math.random() * 7) * 20) / 20);
    setTn(Math.round((0.15 + Math.random() * 1.25) * 100) / 100);
    setExag(4 + Math.floor(Math.random() * 9));
    timeRef.current = 0;
    trailRef.current = [];
    setPlaying(true);
    notifyGlassToast(
      isFa
        ? 'چیدمان تصادفی اعمال شد — حل عددی نیومارک همچنان دقیق است'
        : 'Randomized configuration solved with exact Newmark integration'
    );
  }, [isFa]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        ensureAudio();
        notifyGlassToast(
          isFa ? 'صدای لرزش زمین وصل شد' : 'Seismic audio feedback enabled'
        );
      } else {
        const { ctx, eqGain } = audioRef.current;
        if (ctx && eqGain) eqGain.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
        notifyGlassToast(isFa ? 'صدا قطع شد' : 'Audio muted');
      }
      return next;
    });
  }, [ensureAudio, isFa]);

  const scrollToSection = useCallback((id: StudioSectionId | 'roadmap') => {
    const map: Record<StudioSectionId | 'roadmap', React.RefObject<HTMLDivElement | null>> = {
      audio: audioSecRef,
      lab: labSecRef,
      concepts: conceptsSecRef,
      pushover: pushoverSecRef,
      data: dataSecRef,
      plates: platesSecRef,
      roadmap: roadmapRef,
    };
    if (id !== 'roadmap') setActiveNav(id);
    map[id]?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleRunEpisode = useCallback(
    (ep: ChopraEpisodeDef) => {
      if (ep.scrollTarget) {
        scrollToSection(ep.scrollTarget);
        return;
      }
      const cfg = ep.cfg;
      if (!cfg) return;
      const targetPreset = cfg.preset ?? 'empty';
      const p = CHOPRA_CH01_PRESETS[targetPreset];
      const nextW = p.w;
      const nextTn = p.Tn;
      const nextZeta = cfg.zeta !== undefined ? cfg.zeta : p.zeta;
      const nextSc = cfg.sc ?? 'eq';

      setPreset(cfg.zeta !== undefined ? 'custom' : targetPreset);
      setW(nextW);
      setTn(nextTn);
      setZeta(nextZeta);
      setSc(nextSc);
      setFlags((prev) => ({
        ...prev,
        ghost: cfg.ghost ?? prev.ghost,
        grid: cfg.grid ?? prev.grid,
        trail: cfg.trail ?? prev.trail,
        vS: cfg.vS ?? prev.vS,
        vD: cfg.vD ?? prev.vD,
        vI: cfg.vI ?? prev.vI,
        vP: cfg.vP ?? prev.vP,
      }));

      // Compute immediate peak time when atPeak is requested
      if (cfg.atPeak) {
        const nextSim = computeChopraCh01Simulation({
          sc: nextSc,
          preset: targetPreset,
          w: nextW,
          Tn: nextTn,
          zeta: nextZeta,
          p0,
          u0,
        });
        timeRef.current = nextSim.tp;
        setPlaying(false);
      } else {
        timeRef.current = 0;
        setPlaying(true);
      }
      trailRef.current = [];
      if (nextSc === 'step') playCue('step');
      else if (nextSc === 'free') playCue('free');

      scrollToSection('lab');
      notifyGlassToast(
        isFa
          ? `گام ${ep.id} روی آزمایشگاه زنده اعمال شد`
          : `Episode ${ep.id} loaded in the live simulator`
      );
    },
    [p0, u0, playCue, scrollToSection, isFa]
  );

  // Export handlers
  const handleDownloadCsv = useCallback(() => {
    triggerDownload('chopra-ch1-response.csv', buildResponseCsv(sim, units), 'text/csv;charset=utf-8');
    notifyGlassToast(isFa ? 'فایل CSV تاریخچهٔ پاسخ دانلود شد' : 'Response CSV downloaded');
  }, [sim, units, isFa]);

  const handleDownloadPng = useCallback(() => {
    const cv = stageCanvasRef.current;
    if (!cv) return;
    try {
      const a = document.createElement('a');
      a.href = cv.toDataURL('image/png');
      a.download = 'chopra-ch1-stage.png';
      a.click();
      notifyGlassToast(isFa ? 'تصویر فریم فعلی صحنه دانلود شد' : 'Stage PNG downloaded');
    } catch {
      notifyGlassToast(isFa ? 'خروجی PNG در دسترس نیست' : 'PNG export unavailable');
    }
  }, [isFa]);

  const handleDownloadElCentro = useCallback(() => {
    triggerDownload('elcentro-1940-NS-0-11s.csv', buildElCentroCsv(), 'text/csv;charset=utf-8');
    notifyGlassToast(isFa ? 'رکورد واقعی El Centro (0–11s) دانلود شد' : 'El Centro 1940 NS CSV downloaded');
  }, [isFa]);

  // Chart scrub callbacks
  const handleScrubStart = useCallback(() => {
    wasPlayingBeforeScrubRef.current = liveCfgRef.current.playing;
    setPlaying(false);
    trailRef.current = [];
  }, []);

  const handleScrubTime = useCallback(
    (tSec: number) => {
      timeRef.current = tSec;
      drawStageFrame(true);
    },
    [drawStageFrame]
  );

  const handleScrubEnd = useCallback(() => {
    if (wasPlayingBeforeScrubRef.current) setPlaying(true);
  }, []);

  // Derived display strings
  const scenarioLabel = useMemo(() => {
    const scName =
      sc === 'eq'
        ? isFa
          ? 'زلزلهٔ El Centro 1940 NS'
          : 'El Centro 1940 NS Earthquake'
        : sc === 'step'
          ? isFa
            ? 'نیروی پله (مثال ۱.۸)'
            : 'Sudden Step Force (Ex. 1.8)'
          : isFa
            ? 'ارتعاش آزاد (مثال ۲.۶)'
            : 'Free Vibration (Ex. 2.6)';
    const prName =
      preset !== 'custom'
        ? isFa
          ? CHOPRA_CH01_PRESETS[preset].labelFa
          : CHOPRA_CH01_PRESETS[preset].labelEn
        : isFa
          ? 'پیکربندی سفارشی'
          : 'Custom SDOF';
    return `${scName} · ${prName}`;
  }, [sc, preset, isFa]);

  const balText = sim.bal < 1e-14 ? '< 1e-14' : sim.bal.toExponential(1);
  const activeZoomPlate = zoomPlateId
    ? CH01_BESPOKE_PLATES.find((p) => p.id === zoomPlateId) ?? null
    : null;

  const navOptions = useMemo(
    () =>
      [
        ...(hideAudioPlayer ? [] : [{ value: 'audio' as const, label: isFa ? 'پادکست صوتی' : 'Audio Podcast' }]),
        { value: 'lab' as const, label: isFa ? 'آزمایشگاه زنده' : 'Live Lab' },
        { value: 'concepts' as const, label: isFa ? '۱۰ گام آموزشی' : '10 Episodes' },
        { value: 'pushover' as const, label: isFa ? 'پسماند پلاستیک' : 'Hysteresis' },
        { value: 'data' as const, label: isFa ? 'داده‌ها و QC' : 'Data & QC' },
        { value: 'plates' as const, label: isFa ? 'نگاره‌های استودیویی' : 'Studio Plates' },
      ],
    [isFa, hideAudioPlayer]
  );

  return (
    <section
      className="space-y-6"
      aria-label={
        isFa
          ? 'آزمایشگاه یکپارچه لیکویید گلس فصل ۱ کتاب چوپرا'
          : 'Integrated Liquid Glass Chopra Chapter 1 Structural Dynamics Lab'
      }
      data-testid="chopra-ch01-studio"
    >
      {/* 1. Hero Studio Header + Section Switcher */}
      <div className="lg-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#007AFF]/25 dark:border-[#64B5FF]/30 bg-[#007AFF]/10 dark:bg-[#0A84FF]/15 px-3 py-1 text-[11px] font-bold text-[#0066D6] dark:text-[#7CC4FF]">
              <Activity className="w-3.5 h-3.5" />
              <span dir="ltr">CHOPRA 4E · CH. 1 · NEWMARK (β=1/4, γ=1/2)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#0F273B] dark:text-white leading-snug">
              {isFa ? (
                <>
                  آزمایشگاه دینامیک سازه فصل ۱ چوپرا —{' '}
                  <span className="text-[#007AFF] dark:text-[#64B5FF]">
                    ببینید، لمس کنید و عمیق بفهمید
                  </span>
                </>
              ) : (
                <>
                  Chopra Ch. 1 Structural Dynamics Lab —{' '}
                  <span className="text-[#007AFF] dark:text-[#64B5FF]">
                    See, Touch &amp; Master SDOF Physics
                  </span>
                </>
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isFa ? (
                <>
                  حل عددی واقعی معادله حرکت{' '}
                  <span dir="ltr" className="inline-flex mx-1 align-middle">
                    <TextbookMath expr="m\ddot{u} + c\dot{u} + ku = p(t)" displayMode={false} size="xs" />
                  </span>{' '}
                  روی سازه‌های اصیل کتاب (مخزن آب هوایی مثال ۲.۶ و ۲.۷ و ساختمان صنعتی مثال ۱.۲ و ۲.۱) با شتاب‌نگاشت واقعی{' '}
                  <span dir="ltr" className="font-mono-tabular font-semibold text-[#0066D6] dark:text-[#7CC4FF]">
                    El Centro 1940 NS
                  </span>{' '}
                  و خطای تعادل لحظه‌ای کمتر از{' '}
                  <span dir="ltr" className="inline-flex align-middle">
                    <TextbookMath expr="10^{-11}" displayMode={false} size="xs" />
                  </span>
                  .
                </>
              ) : (
                <>
                  Exact Newmark integration of{' '}
                  <span dir="ltr" className="inline-flex mx-1 align-middle">
                    <TextbookMath expr="m\ddot{u} + c\dot{u} + ku = p(t)" displayMode={false} size="xs" />
                  </span>{' '}
                  on authentic Chopra 4th Ed. structures (Elevated Water Tank Ex. 2.6–2.7 &amp; Industrial Building Ex. 1.2/2.1) under the real{' '}
                  <span dir="ltr" className="font-mono-tabular font-semibold text-[#0066D6] dark:text-[#7CC4FF]">
                    El Centro 1940 NS
                  </span>{' '}
                  record.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <UniversityGlassButton
              size="sm"
              material="clear"
              cssOnly
              onClick={handleToggleSound}
              aria-pressed={soundEnabled}
              aria-label={isFa ? 'قطع یا وصل صدای شبیه‌سازی' : 'Toggle simulation audio'}
              icon={soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              iconPosition="start"
            >
              {isFa ? (soundEnabled ? 'صدا وصل' : 'صدا قطع') : soundEnabled ? 'Audio On' : 'Audio Off'}
            </UniversityGlassButton>
            <UniversityGlassButton
              size="sm"
              material="tinted"
              cssOnly
              onClick={() => {
                setPlaying(true);
                scrollToSection('lab');
              }}
              icon={<Play className="w-3.5 h-3.5" />}
              iconPosition="start"
            >
              {isFa ? 'اجرای شبیه‌سازی' : 'Run Lab'}
            </UniversityGlassButton>
          </div>
        </div>

        {/* Liquid Glass Section Switcher + Key Physics Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/75 dark:border-white/10">
          <div className="overflow-x-auto max-w-full pb-0.5">
            <UniversityGlassTabs
              options={navOptions}
              value={activeNav}
              onValueChange={(val) => scrollToSection(val)}
              aria-label={isFa ? 'بخش‌های آزمایشگاه فصل ۱' : 'Chapter 1 lab sections'}
              size="sm"
              cssOnly
            />
          </div>

          <div dir="ltr" className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono-tabular">
            <span className="lg-surface rounded-full px-2.5 py-1 text-[#0F273B] dark:text-slate-200">
              Tn = {Tn.toFixed(Tn < 0.3 && Math.round(Tn * 1000) % 10 !== 0 ? 3 : 2)} s
            </span>
            <span className="lg-surface rounded-full px-2.5 py-1 text-[#0F273B] dark:text-slate-200">
              ζ = {zeta.toFixed(2)}%
            </span>
            <span className="lg-surface rounded-full px-2.5 py-1 text-[#0066D6] dark:text-[#7CC4FF] font-semibold">
              PGA = 0.319g
            </span>
            <span className="lg-surface rounded-full px-2.5 py-1 text-[#0F273B] dark:text-slate-200">
              Δt = 4 ms
            </span>
          </div>
        </div>
      </div>

      {/* 1.5. Liquid Glass Deep-Dive Audio Podcast Player */}
      {!hideAudioPlayer && (
        <div ref={audioSecRef} className="scroll-mt-24">
          <ChopraCh01AudioPlayer isFa={isFa} />
        </div>
      )}

      {/* 2. Live Lab Section */}
      <div ref={labSecRef} className="space-y-4 scroll-mt-24">
        {/* Quick Structural Preset Bar */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label={isFa ? 'انتخاب سریع سازه' : 'Quick structure presets'}
        >
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 me-1">
            {isFa ? 'انتخاب سریع سازه:' : 'Quick Preset:'}
          </span>
          {(['empty', 'full', 'bldgNS', 'bldgEW'] as const).map((key) => {
            const item = CHOPRA_CH01_PRESETS[key];
            const active = preset === key;
            return (
              <button
                key={key}
                type="button"
                data-testid={`preset-btn-${key}`}
                aria-pressed={active}
                onClick={() => applyPreset(key, true)}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-[#007AFF] text-white border-[#007AFF] shadow-sm dark:bg-[#0A84FF] dark:border-[#64B5FF]/60'
                    : 'lg-surface text-[#173B59] dark:text-slate-200 border-slate-300/70 dark:border-white/15 hover:border-[#007AFF]/60 dark:hover:border-[#64B5FF]/50'
                }`}
              >
                <span>{isFa ? item.shortFa : item.shortEn}</span>
                <span
                  dir="ltr"
                  className={`font-mono-tabular text-[10px] ${
                    active ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.refTag}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Lab Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Left: Stage + Transport + Dual Time Charts */}
          <div className="xl:col-span-8 lg-card rounded-2xl overflow-hidden min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200/75 dark:border-white/10">
              <div className="flex items-center gap-2 font-bold text-sm text-[#0F273B] dark:text-white">
                <span className="w-2.5 h-2.5 rounded-full bg-[#007AFF] dark:bg-[#64B5FF] shadow-xs" />
                <span>{isFa ? 'صحنهٔ شبیه‌سازی زنده SDOF' : 'Live SDOF Simulation Stage'}</span>
              </div>
              <span
                dir="ltr"
                className="font-mono-tabular text-[10.5px] text-slate-500 dark:text-slate-400"
              >
                NEWMARK · β=1/4, γ=1/2
              </span>
            </div>

            {/* Canvas Stage */}
            <div
              ref={stageWrapRef}
              className="relative h-[320px] sm:h-[400px] lg:h-[430px] overflow-hidden"
              data-testid="chopra-ch01-stage"
            >
              <canvas ref={stageCanvasRef} className="absolute inset-0 w-full h-full block" />

              {/* Floating Frosted HUD */}
              <div className="absolute top-3 end-3 z-10 flex flex-col gap-1.5 pointer-events-none">
                <div
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/75 dark:border-white/15 bg-white/92 dark:bg-[#0B1524]/92 px-2.5 py-1 text-[11px] font-mono-tabular text-[#0F273B] dark:text-slate-100 shadow-xs"
                >
                  <span className="text-slate-500 dark:text-slate-400">t =</span>
                  <strong ref={hudTRef} className="text-[#0066D6] dark:text-[#64B5FF]">
                    0.00
                  </strong>
                  <span>s</span>
                </div>
                <div
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/75 dark:border-white/15 bg-white/92 dark:bg-[#0B1524]/92 px-2.5 py-1 text-[11px] font-mono-tabular text-[#0F273B] dark:text-slate-100 shadow-xs"
                >
                  <span className="text-slate-500 dark:text-slate-400">u =</span>
                  <strong ref={hudURef} className="text-[#0066D6] dark:text-[#64B5FF]">
                    0.00
                  </strong>
                  <span>{unitLabels.disp}</span>
                </div>
                <div
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/75 dark:border-white/15 bg-white/92 dark:bg-[#0B1524]/92 px-2.5 py-1 text-[11px] font-mono-tabular text-[#0F273B] dark:text-slate-100 shadow-xs"
                >
                  <span className="text-slate-500 dark:text-slate-400">üg =</span>
                  <strong ref={hudARef} className="text-rose-600 dark:text-rose-400">
                    0.000
                  </strong>
                  <span>g</span>
                </div>
              </div>

              {/* Bottom Stage Info Bar */}
              <div className="absolute bottom-2.5 inset-x-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                <div className="rounded-xl border border-slate-300/75 dark:border-white/15 bg-white/92 dark:bg-[#0B1524]/92 px-2.5 py-1 text-[11px] font-semibold text-[#0F273B] dark:text-slate-100">
                  {scenarioLabel}
                </div>
                <div
                  ref={exBadgeRef}
                  dir="ltr"
                  className="rounded-xl border border-[#007AFF]/35 dark:border-[#64B5FF]/35 bg-[#E8F3FF]/95 dark:bg-[#0B2340]/92 px-2.5 py-1 text-[10.5px] font-mono-tabular font-semibold text-[#0066D6] dark:text-[#7CC4FF]"
                >
                  ×{exag} · {isFa ? 'مقیاس نمایشی' : 'visual scale'}
                </div>
              </div>
            </div>

            {/* Transport Controls Bar */}
            <div className="flex flex-wrap items-center gap-2 px-3.5 py-2.5 border-t border-slate-200/75 dark:border-white/10 bg-white/55 dark:bg-[#0B1524]/60">
              <UniversityGlassButton
                size="sm"
                material="tinted"
                cssOnly
                aria-label={isFa ? (playing ? 'توقف شبیه‌سازی' : 'پخش شبیه‌سازی') : playing ? 'Pause' : 'Play'}
                onClick={() => {
                  setPlaying((prev) => {
                    const next = !prev;
                    if (next && timeRef.current >= sim.dur - 1e-6) {
                      timeRef.current = 0;
                    }
                    return next;
                  });
                }}
                icon={playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                iconPosition="start"
              >
                {isFa ? (playing ? 'توقف' : 'پخش') : playing ? 'Pause' : 'Play'}
              </UniversityGlassButton>

              <UniversityGlassButton
                size="sm"
                material="clear"
                cssOnly
                onClick={handleRestart}
                icon={<RotateCcw className="w-3.5 h-3.5" />}
                iconPosition="start"
              >
                {isFa ? 'از ابتدا' : 'Restart'}
              </UniversityGlassButton>

              <div
                dir="ltr"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300/70 dark:border-white/15 bg-white/80 dark:bg-[#0B1524]/80 px-3 py-1.5 text-[11.5px] font-mono-tabular text-[#0F273B] dark:text-slate-100"
              >
                <span className="text-slate-500 dark:text-slate-400">t =</span>
                <strong ref={trTRef} className="text-[#0066D6] dark:text-[#64B5FF]">
                  0.00
                </strong>
                <span>s · t/Tn =</span>
                <span ref={trRatioRef}>0.00</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 ms-auto">
                <UniversityGlassButton
                  size="sm"
                  material="clear"
                  cssOnly
                  onClick={handleJumpPeak}
                  icon={<Target className="w-3.5 h-3.5" />}
                  iconPosition="start"
                >
                  {isFa ? 'پرش به پیک' : 'Jump Peak'}
                </UniversityGlassButton>
                <UniversityGlassButton
                  size="sm"
                  material="clear"
                  cssOnly
                  onClick={handleDownloadCsv}
                  icon={<Download className="w-3.5 h-3.5" />}
                  iconPosition="start"
                >
                  CSV
                </UniversityGlassButton>
                <UniversityGlassButton
                  size="sm"
                  material="clear"
                  cssOnly
                  onClick={handleDownloadPng}
                  icon={<Camera className="w-3.5 h-3.5" />}
                  iconPosition="start"
                >
                  PNG
                </UniversityGlassButton>
              </div>
            </div>

            {/* Dual Interactive Scrubbable Time-History Charts */}
            <ChopraCh01TimeCharts
              sim={sim}
              units={units}
              isFa={isFa}
              timeRef={timeRef}
              registerCursorDrawer={registerCursorDrawer}
              onScrubStart={handleScrubStart}
              onScrubTime={handleScrubTime}
              onScrubEnd={handleScrubEnd}
            />
          </div>

          {/* Right: Live Controls Sidebar */}
          <aside className="xl:col-span-4 lg-card rounded-2xl overflow-hidden min-w-0">
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200/75 dark:border-white/10">
              <div className="flex items-center gap-2 font-bold text-sm text-[#0F273B] dark:text-white">
                <SlidersHorizontal className="w-4 h-4 text-[#007AFF] dark:text-[#64B5FF]" />
                <span>{isFa ? 'تنظیمات و پارامترها' : 'Live Parameters'}</span>
              </div>
              <span
                dir="ltr"
                className="font-mono-tabular text-[10px] font-bold text-[#0066D6] dark:text-[#7CC4FF]"
              >
                LIVE UPDATE
              </span>
            </div>

            <div className="p-3.5 space-y-3.5">
              {/* Excitation Selector */}
              <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-[#0B1524]/55 p-3 space-y-2.5">
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <span className="w-3 h-0.5 rounded-full bg-[#007AFF] dark:bg-[#64B5FF]" />
                  <span>{isFa ? 'نوع تحریک (EXCITATION)' : 'EXCITATION MODE'}</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'eq', fa: 'زلزله', en: 'Earthquake', sub: 'El Centro' },
                      { id: 'step', fa: 'نیروی پله', en: 'Step Load', sub: 'Ex 1.8' },
                      { id: 'free', fa: 'ارتعاش آزاد', en: 'Free Vib.', sub: 'Ex 2.6' },
                    ] as const
                  ).map((item) => {
                    const active = sc === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`excitation-btn-${item.id}`}
                        aria-pressed={active}
                        onClick={() => handleExcitationChange(item.id)}
                        className={`rounded-xl px-2 py-2 text-center border transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'bg-[#007AFF]/14 dark:bg-[#0A84FF]/22 border-[#007AFF] dark:border-[#64B5FF] text-[#0066D6] dark:text-[#7CC4FF]'
                            : 'bg-white/70 dark:bg-[#112035]/70 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-[#007AFF]/50'
                        }`}
                      >
                        <div className="text-[11.5px] font-bold leading-tight">
                          {isFa ? item.fa : item.en}
                        </div>
                        <div dir="ltr" className="font-mono-tabular text-[9.5px] opacity-75 mt-0.5">
                          {item.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Structural System Parameters */}
              <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-[#0B1524]/55 p-3 space-y-2.5">
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <span className="w-3 h-0.5 rounded-full bg-[#007AFF] dark:bg-[#64B5FF]" />
                  <span>{isFa ? 'سیستم سازه‌ای (SYSTEM)' : 'STRUCTURAL SYSTEM'}</span>
                </div>

                <select
                  aria-label={isFa ? 'انتخاب سیستم سازه‌ای' : 'Select structural system'}
                  value={preset}
                  onChange={(e) => applyPreset(e.target.value as PresetId, true)}
                  className="w-full rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/90 dark:bg-[#0E1A2D] px-2.5 py-2 text-xs font-medium text-[#0F273B] dark:text-slate-100 outline-none focus:border-[#007AFF]"
                >
                  <option value="empty">
                    {isFa
                      ? 'مخزن آب خالی — مثال ۲.۶ (Tn=0.50s, ζ=2.76%, w=20.03k)'
                      : 'Water Tank Empty — Ex. 2.6 (Tn=0.50s, ζ=2.76%)'}
                  </option>
                  <option value="full">
                    {isFa
                      ? 'مخزن آب پر — مثال ۲.۷ (Tn=1.12s, ζ=1.23%, w=100.03k)'
                      : 'Water Tank Full — Ex. 2.7 (Tn=1.12s, ζ=1.23%)'}
                  </option>
                  <option value="bldgNS">
                    {isFa
                      ? 'ساختمان صنعتی N–S (قاب خمشی) — مثال ۱.۲ و ۲.۱ (Tn=0.219s)'
                      : 'Industrial Bldg N–S (Frame) — Ex. 1.2 & 2.1 (0.219s)'}
                  </option>
                  <option value="bldgEW">
                    {isFa
                      ? 'ساختمان صنعتی E–W (مهاربند کششی) — مثال ۱.۲ و ۲.۱ (Tn=0.124s)'
                      : 'Industrial Bldg E–W (Braced) — Ex. 1.2 & 2.1 (0.124s)'}
                  </option>
                  <option value="custom">
                    {isFa ? 'پیکربندی سفارشی (Custom)' : 'Custom Configuration'}
                  </option>
                </select>

                {/* Sliders: Tn, zeta, w */}
                <div className="space-y-2.5">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-0.5">
                      <label htmlFor="ch01-slider-tn" className="text-slate-600 dark:text-slate-300 inline-flex items-center gap-1">
                        <span>{isFa ? 'دورهٔ تناوب' : 'Period'}</span>
                        <span dir="ltr"><TextbookMath expr="T_n" displayMode={false} size="xs" /></span>
                      </label>
                      <output dir="ltr" className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                        {Tn.toFixed(Tn < 0.3 && Math.round(Tn * 1000) % 10 !== 0 ? 3 : 2)} s
                      </output>
                    </div>
                    <UniversityGlassSlider
                      id="ch01-slider-tn"
                      min={0.1}
                      max={2.5}
                      step={0.001}
                      value={Tn}
                      onChange={(val) => {
                        setTn(val);
                        setPreset('custom');
                      }}
                      ariaLabel={isFa ? 'دوره تناوب طبیعی Tn' : 'Natural period Tn'}
                      cssOnly
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-0.5">
                      <label htmlFor="ch01-slider-zeta" className="text-slate-600 dark:text-slate-300 inline-flex items-center gap-1">
                        <span>{isFa ? 'نسبت میرایی' : 'Damping'}</span>
                        <span dir="ltr"><TextbookMath expr="\zeta" displayMode={false} size="xs" /></span>
                      </label>
                      <output dir="ltr" className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                        {zeta.toFixed(2)} %
                      </output>
                    </div>
                    <UniversityGlassSlider
                      id="ch01-slider-zeta"
                      min={0}
                      max={20}
                      step={0.01}
                      value={zeta}
                      onChange={(val) => {
                        setZeta(val);
                        setPreset('custom');
                      }}
                      ariaLabel={isFa ? 'نسبت میرایی زتا' : 'Damping ratio zeta'}
                      cssOnly
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-0.5">
                      <label htmlFor="ch01-slider-w" className="text-slate-600 dark:text-slate-300 inline-flex items-center gap-1">
                        <span>{isFa ? 'وزن سازه' : 'Weight'}</span>
                        <span dir="ltr"><TextbookMath expr="w" displayMode={false} size="xs" /></span>
                      </label>
                      <output dir="ltr" className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                        {convertForce(w, units).toFixed(units === 'us' ? 2 : 1)} {unitLabels.forceShort}
                      </output>
                    </div>
                    <UniversityGlassSlider
                      id="ch01-slider-w"
                      min={5}
                      max={200}
                      step={0.01}
                      value={w}
                      onChange={(val) => {
                        setW(val);
                        setPreset('custom');
                      }}
                      ariaLabel={isFa ? 'وزن سازه w' : 'Structural weight w'}
                      cssOnly
                    />
                  </div>
                </div>

                {/* Derived k, c, m, fn */}
                <div dir="ltr" className="grid grid-cols-2 gap-1.5 pt-1 text-[10.5px] font-mono-tabular">
                  <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/85 dark:bg-[#08101C] px-2.5 py-1.5">
                    <span className="text-slate-500 dark:text-slate-400">k</span>
                    <div className="font-bold text-[#0F273B] dark:text-slate-100">
                      {convertStiffness(sim.k, units).toFixed(units === 'us' ? 2 : 1)} {unitLabels.stiff}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/85 dark:bg-[#08101C] px-2.5 py-1.5">
                    <span className="text-slate-500 dark:text-slate-400">c</span>
                    <div className="font-bold text-[#0F273B] dark:text-slate-100">
                      {convertStiffness(sim.c, units).toFixed(3)} {unitLabels.damp}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/85 dark:bg-[#08101C] px-2.5 py-1.5">
                    <span className="text-slate-500 dark:text-slate-400">m</span>
                    <div className="font-bold text-[#0F273B] dark:text-slate-100">
                      {units === 'us'
                        ? `${sim.m.toFixed(4)} ${unitLabels.mass}`
                        : `${((w * 4.44822) / 9.80665).toFixed(2)} Mg`}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/85 dark:bg-[#08101C] px-2.5 py-1.5">
                    <span className="text-slate-500 dark:text-slate-400">fn</span>
                    <div className="font-bold text-[#0F273B] dark:text-slate-100">
                      {(1 / Tn).toFixed(2)} Hz
                    </div>
                  </div>
                </div>
              </div>

              {/* Conditional Amplitude Slider (Step or Free) */}
              {sc !== 'eq' && (
                <div className="rounded-xl border border-[#007AFF]/30 dark:border-[#64B5FF]/30 bg-[#007AFF]/6 dark:bg-[#0A84FF]/10 p-3 space-y-2">
                  <div className="text-[11px] font-bold text-[#0066D6] dark:text-[#7CC4FF]">
                    {isFa ? 'دامنهٔ تحریک' : 'EXCITATION AMPLITUDE'}
                  </div>
                  {sc === 'step' ? (
                    <div>
                      <div className="flex items-center justify-between text-xs mb-0.5">
                        <label htmlFor="ch01-slider-p0" className="text-slate-700 dark:text-slate-200 inline-flex items-center gap-1">
                          <span>{isFa ? 'نیروی پله' : 'Step Force'}</span>
                          <span dir="ltr"><TextbookMath expr="p_0" displayMode={false} size="xs" /></span>
                        </label>
                        <output dir="ltr" className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                          {convertForce(p0, units).toFixed(1)} {unitLabels.forceShort}
                        </output>
                      </div>
                      <UniversityGlassSlider
                        id="ch01-slider-p0"
                        min={1}
                        max={50}
                        step={0.1}
                        value={p0}
                        onChange={setP0}
                        ariaLabel={isFa ? 'نیروی پله p0' : 'Step force p0'}
                        cssOnly
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between text-xs mb-0.5">
                        <label htmlFor="ch01-slider-u0" className="text-slate-700 dark:text-slate-200 inline-flex items-center gap-1">
                          <span>{isFa ? 'کشش اولیه' : 'Initial Pull'}</span>
                          <span dir="ltr"><TextbookMath expr="u_0" displayMode={false} size="xs" /></span>
                        </label>
                        <output dir="ltr" className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                          {convertDisp(u0, units).toFixed(2)} {unitLabels.disp}
                        </output>
                      </div>
                      <UniversityGlassSlider
                        id="ch01-slider-u0"
                        min={0.2}
                        max={5.0}
                        step={0.05}
                        value={u0}
                        onChange={setU0}
                        ariaLabel={isFa ? 'جابه‌جایی اولیه u0' : 'Initial displacement u0'}
                        cssOnly
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Playback & Visual Scale */}
              <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-[#0B1524]/55 p-3 space-y-2">
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <span className="w-3 h-0.5 rounded-full bg-[#007AFF] dark:bg-[#64B5FF]" />
                  <span>{isFa ? 'پخش و مقیاس نمایش' : 'PLAYBACK & SCALE'}</span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-0.5">
                    <label htmlFor="ch01-slider-spd" className="text-slate-600 dark:text-slate-300">
                      {isFa ? 'سرعت پخش' : 'Playback Speed'}
                    </label>
                    <output dir="ltr" className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                      {speed.toFixed(2)}×
                    </output>
                  </div>
                  <UniversityGlassSlider
                    id="ch01-slider-spd"
                    min={0.1}
                    max={2.0}
                    step={0.05}
                    value={speed}
                    onChange={setSpeed}
                    ariaLabel={isFa ? 'سرعت پخش' : 'Playback speed'}
                    cssOnly
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-0.5">
                    <label htmlFor="ch01-slider-exag" className="text-slate-600 dark:text-slate-300">
                      {isFa ? 'مقیاس تغییرشکل' : 'Deformation Scale'}
                    </label>
                    <output dir="ltr" className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                      ×{exag}
                    </output>
                  </div>
                  <UniversityGlassSlider
                    id="ch01-slider-exag"
                    min={1}
                    max={16}
                    step={1}
                    value={exag}
                    onChange={(v) => {
                      setExag(Math.round(v));
                      trailRef.current = [];
                    }}
                    ariaLabel={isFa ? 'مقیاس نمایش تغییرشکل' : 'Deformation exaggeration'}
                    cssOnly
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-0.5">
                    <label htmlFor="ch01-slider-zoom" className="text-slate-600 dark:text-slate-300">
                      {isFa ? 'بزرگ‌نمایی دوربین' : 'Camera Zoom'}
                    </label>
                    <output dir="ltr" className="font-mono-tabular font-bold text-[#0066D6] dark:text-[#64B5FF]">
                      {zoom.toFixed(2)}×
                    </output>
                  </div>
                  <UniversityGlassSlider
                    id="ch01-slider-zoom"
                    min={0.7}
                    max={1.4}
                    step={0.05}
                    value={zoom}
                    onChange={(v) => {
                      setZoom(v);
                      trailRef.current = [];
                    }}
                    ariaLabel={isFa ? 'بزرگ‌نمایی دوربین' : 'Camera zoom'}
                    cssOnly
                  />
                </div>
              </div>

              {/* Layers & D'Alembert FBD Toggles */}
              <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-[#0B1524]/55 p-3 space-y-2">
                <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <span className="w-3 h-0.5 rounded-full bg-[#007AFF] dark:bg-[#64B5FF]" />
                  <span>{isFa ? 'لایه‌ها و بردارهای دالامبر' : "LAYERS & D'ALEMBERT FBD"}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { key: 'ghost', fa: 'حالت اولیه', en: 'Ghost Shape' },
                      { key: 'grid', fa: 'شبکه مهندسی', en: 'Grid' },
                      { key: 'trail', fa: 'مسیر حرکت', en: 'Motion Trail' },
                      { key: 'loop', fa: 'پخش پیوسته', en: 'Loop' },
                      { key: 'vS', fa: 'fS = ku', en: 'fS = ku', math: 'f_S = ku', tone: 'text-indigo-700 dark:text-violet-300' },
                      { key: 'vD', fa: 'fD = cu', en: 'fD = cu', math: 'f_D = c\\dot{u}', tone: 'text-emerald-700 dark:text-emerald-300' },
                      { key: 'vI', fa: 'fI = mu', en: 'fI = mu', math: 'f_I = m\\ddot{u}', tone: 'text-rose-700 dark:text-rose-300' },
                      { key: 'vP', fa: 'p / peff', en: 'p / peff', math: 'p / p_{\\text{eff}}', tone: 'text-[#0F273B] dark:text-slate-100' },
                    ] as Array<{ key: keyof LabDisplayFlags; fa: string; en: string; math?: string; tone?: string }>
                  ).map((item) => {
                    const checked = flags[item.key];
                    return (
                      <label
                        key={item.key}
                        className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-[11px] font-semibold cursor-pointer select-none transition-colors duration-150 ${
                          checked
                            ? 'border-[#007AFF]/45 dark:border-[#64B5FF]/45 bg-[#007AFF]/8 dark:bg-[#0A84FF]/15 text-[#0F273B] dark:text-white'
                            : 'border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setFlags((prev) => ({ ...prev, [item.key]: val }));
                            if (item.key === 'trail') trailRef.current = [];
                          }}
                          className="accent-[#007AFF] w-3.5 h-3.5 rounded"
                        />
                        {item.math ? (
                          <span dir="ltr" className={item.tone ?? ''}>
                            <TextbookMath expr={item.math} displayMode={false} size="xs" />
                          </span>
                        ) : (
                          <span className={item.tone ?? ''}>{isFa ? item.fa : item.en}</span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Units & Utility Actions */}
              <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/60 dark:bg-[#0B1524]/55 p-3 space-y-2.5">
                <div className="grid grid-cols-2 gap-1.5" dir="ltr">
                  {(['us', 'si'] as const).map((uKey) => {
                    const active = units === uKey;
                    return (
                      <button
                        key={uKey}
                        type="button"
                        data-testid={`unit-btn-${uKey}`}
                        aria-pressed={active}
                        onClick={() => {
                          setUnits(uKey);
                          notifyGlassToast(
                            uKey === 'us'
                              ? isFa
                                ? 'دستگاه یکاها به US (kips / in) تغییر یافت'
                                : 'Units switched to US (kips / in)'
                              : isFa
                                ? 'دستگاه یکاها به SI (kN / cm) تغییر یافت'
                                : 'Units switched to SI (kN / cm)'
                          );
                        }}
                        className={`rounded-xl py-1.5 text-xs font-mono-tabular font-bold border transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'bg-[#007AFF] text-white border-[#007AFF] dark:bg-[#0A84FF]'
                            : 'bg-white/80 dark:bg-[#112035] border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {uKey === 'us' ? 'US · kips/in' : 'SI · kN/cm'}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <UniversityGlassButton
                    size="sm"
                    material="clear"
                    cssOnly
                    onClick={handleResetAll}
                    icon={<RotateCcw className="w-3.5 h-3.5" />}
                    iconPosition="start"
                    className="w-full !rounded-xl text-[11px]"
                  >
                    {isFa ? 'بازنشانی' : 'Reset'}
                  </UniversityGlassButton>
                  <UniversityGlassButton
                    size="sm"
                    material="clear"
                    cssOnly
                    onClick={handleRandomize}
                    icon={<Shuffle className="w-3.5 h-3.5" />}
                    iconPosition="start"
                    className="w-full !rounded-xl text-[11px]"
                  >
                    {isFa ? 'تصادفی' : 'Randomize'}
                  </UniversityGlassButton>
                  <UniversityGlassButton
                    size="sm"
                    material="clear"
                    cssOnly
                    onClick={handleDownloadElCentro}
                    icon={<Download className="w-3.5 h-3.5" />}
                    iconPosition="start"
                    className="col-span-2 w-full !rounded-xl text-[11px]"
                  >
                    {isFa ? 'دانلود رکورد واقعی El Centro 1940 NS' : 'Download El Centro 1940 NS CSV'}
                  </UniversityGlassButton>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* 6 Live Quality-Control Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
          <div className="lg-card rounded-2xl p-3.5 border-t-2 border-t-[#007AFF] dark:border-t-[#38BDF8]">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1 flex-wrap">
              <span>{isFa ? 'بیشینهٔ جابه‌جایی نسبی' : 'Peak Relative Drift'}</span>
              <span dir="ltr"><TextbookMath expr="u_o" displayMode={false} size="xs" /></span>
            </div>
            <div
              dir="ltr"
              data-testid="qc-peak-u"
              className="font-mono-tabular text-lg font-extrabold text-[#0066D6] dark:text-[#64B5FF] my-1"
            >
              {convertDisp(sim.uo, units).toFixed(2)} {unitLabels.disp}
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
              <RichMathText
                text={isFa ? 'عامل خمش ستون‌ها تنها $u$ نسبی است' : 'Only relative $u$ bends columns'}
              />
            </div>
          </div>

          <div className="lg-card rounded-2xl p-3.5 border-t-2 border-t-sky-500 dark:border-t-sky-400">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1 flex-wrap">
              <span>{isFa ? 'لحظهٔ وقوع پیک' : 'Peak Time'}</span>
              <span dir="ltr"><TextbookMath expr="t^*" displayMode={false} size="xs" /></span>
            </div>
            <div
              dir="ltr"
              data-testid="qc-peak-t"
              className="font-mono-tabular text-lg font-extrabold text-sky-700 dark:text-sky-300 my-1"
            >
              {sim.tp.toFixed(2)} s
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
              {isFa ? 'زمان بحرانی نیروی استاتیکی معادل' : 'Critical equivalent-static instant'}
            </div>
          </div>

          <div className="lg-card rounded-2xl p-3.5 border-t-2 border-t-indigo-600 dark:border-t-violet-400">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1 flex-wrap">
              <span>{isFa ? 'بیشینهٔ نیروی فنر' : 'Peak Restoring'}</span>
              <span dir="ltr"><TextbookMath expr="f_{S,\max}" displayMode={false} size="xs" /></span>
            </div>
            <div
              dir="ltr"
              data-testid="qc-peak-fs"
              className="font-mono-tabular text-lg font-extrabold text-indigo-700 dark:text-violet-300 my-1"
            >
              {convertForce(sim.fSmax, units).toFixed(1)} {unitLabels.force}
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
              ≈ {((sim.fSmax / w) * 100).toFixed(0)}% {isFa ? 'وزن سازه' : 'of weight'}
            </div>
          </div>

          <div className="lg-card rounded-2xl p-3.5 border-t-2 border-t-[#173B59] dark:border-t-slate-300">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {sc === 'eq'
                ? isFa
                  ? 'بیشینهٔ نیروی مؤثر زلزله'
                  : 'Peak Effective Seismic'
                : sc === 'step'
                  ? isFa
                    ? 'نیروی پلهٔ واردشده'
                    : 'Applied Step Force'
                  : isFa
                    ? 'نیروی کشش اولیه'
                    : 'Initial Pull Force'}
            </div>
            <div
              dir="ltr"
              className="font-mono-tabular text-lg font-extrabold text-[#0F273B] dark:text-white my-1"
            >
              {convertForce(sc === 'free' ? sim.k * u0 : sim.pmax, units).toFixed(2)} {unitLabels.force}
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
              <RichMathText
                text={
                  sc === 'eq'
                    ? isFa
                      ? '$p_{\\text{eff}} = -m\\ddot{u}_g$ (متناسب با جرم)'
                      : '$p_{\\text{eff}} = -m\\ddot{u}_g \\propto m$'
                    : sc === 'step'
                      ? isFa
                        ? 'بار ثابت ناگهانی (مثال ۱.۸)'
                        : 'Sudden constant load'
                      : isFa
                        ? 'پیش از برش کابل ($p = 0$ برای $t > 0$)'
                        : 'Before cable release ($p = 0$ for $t > 0$)'
                }
              />
            </div>
          </div>

          <div className="lg-card rounded-2xl p-3.5 border-t-2 border-t-emerald-600 dark:border-t-emerald-400">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {isFa ? 'خطای تعادل عددی' : 'Equilibrium Residual'}
            </div>
            <div
              dir="ltr"
              data-testid="qc-balance"
              className="font-mono-tabular text-lg font-extrabold text-emerald-700 dark:text-emerald-400 my-1"
            >
              {balText}
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>{isFa ? 'تعادل دالامبر در تمام گام‌ها' : 'Exact at every step'}</span>
            </div>
          </div>

          <div className="lg-card rounded-2xl p-3.5 border-t-2 border-t-rose-600 dark:border-t-rose-400">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {isFa ? 'شتاب بیشینهٔ زمین (PGA)' : 'Peak Ground Accel.'}
            </div>
            <div
              dir="ltr"
              className="font-mono-tabular text-lg font-extrabold text-rose-600 dark:text-rose-400 my-1"
            >
              0.319 g
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
              <span dir="ltr" className="font-mono-tabular">t = 2.04 s</span> · El Centro NS
            </div>
          </div>
        </div>
      </div>

      {/* 3. Ten Interactive Chapter 1 Educational Episodes (E01–E10) */}
      <div ref={conceptsSecRef} className="cv-auto space-y-4 scroll-mt-24 pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#0F273B] dark:text-white">
              {isFa ? 'ده گام آموزشی فصل ۱ چوپرا' : 'Ten Interactive Chapter 1 Concepts'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              {isFa
                ? 'با کلیک روی دکمهٔ هر کارت، آزمایشگاه زنده با تنظیمات دقیق همان بخش کتاب (§1.1 تا §1.11 و ضمیمه ۱) اجرا می‌شود.'
                : 'Click any card to configure the live simulator to the exact Chopra section (§1.1–1.11 & Appendix 1).'}
            </p>
          </div>
          <span dir="ltr" className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
            EQUATIONS OF MOTION · §1.1–1.11 + APP. 1
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {CHOPRA_CH01_EPISODES.map((ep) => {
            const tone = EPISODE_ACCENT_STYLES[ep.accent];
            return (
              <article
                key={ep.id}
                className={`lg-card rounded-2xl p-4 flex flex-col gap-2.5 relative overflow-hidden border transition-colors duration-200 ${tone.border}`}
              >
                <div className={`absolute top-0 inset-x-0 h-[3px] ${tone.topBar} opacity-80`} />
                <div dir="ltr" className="flex items-center justify-between text-[11px] font-mono-tabular">
                  <span className={`font-extrabold ${tone.badge}`}>{ep.id}</span>
                  <span className="text-slate-500 dark:text-slate-400">{ep.sectionTag}</span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#0F273B] dark:text-white leading-snug">
                    {isFa ? ep.titleFa : ep.titleEn}
                  </h4>
                  {isFa && (
                    <div dir="ltr" className="font-mono-tabular text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {ep.titleEn}
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                  <RichMathText text={isFa ? ep.descFa : ep.descEn} />
                </p>
                <div
                  dir="ltr"
                  className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/90 dark:bg-[#08101C]/85 px-3 py-2 text-center overflow-x-auto text-[#0F273B] dark:text-slate-100"
                >
                  <TextbookMath expr={ep.formulaLatex} displayMode size="sm" />
                </div>
                <div className="pt-1">
                  <UniversityGlassButton
                    size="sm"
                    material="clear"
                    cssOnly
                    data-testid={`episode-go-${ep.id}`}
                    onClick={() => handleRunEpisode(ep)}
                    className="!rounded-xl text-xs"
                  >
                    {isFa ? ep.actionFa : ep.actionEn}
                  </UniversityGlassButton>
                </div>
              </article>
            );
          })}
        </div>

        {/* Part I Chapter Roadmap */}
        <div
          ref={roadmapRef}
          className="lg-card rounded-2xl p-4 flex flex-wrap items-center gap-2 scroll-mt-24"
        >
          <span className="text-xs font-bold text-[#0F273B] dark:text-white inline-flex items-center gap-1.5 me-1">
            <Sparkles className="w-3.5 h-3.5 text-[#007AFF] dark:text-[#64B5FF]" />
            <span>{isFa ? 'نقشه راه بخش اول کتاب (§1.11):' : 'Part I Roadmap (§1.11):'}</span>
          </span>
          {CHOPRA_PART1_ROADMAP.map((rm) => (
            <span
              key={rm.ch}
              className="lg-surface rounded-full px-3 py-1 text-[11.5px] text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <strong dir="ltr" className="font-mono-tabular text-[10.5px] text-[#0066D6] dark:text-[#64B5FF]">
                {rm.ch}
              </strong>
              <span>{isFa ? rm.fa : rm.en}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 4. Interactive Elastoplastic Pushover & Hysteresis Widget (§1.3) */}
      <div ref={pushoverSecRef} className="cv-auto space-y-3 scroll-mt-24 pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#0F273B] dark:text-white">
              {isFa
                ? 'ویجت تعاملی: رابطهٔ نیرو–تغییرشکل و حلقهٔ پسماند'
                : 'Interactive Widget: Force–Deformation & Elastoplastic Hysteresis'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              <RichMathText
                text={
                  isFa
                    ? 'اسلایدر را جابه‌جا کنید یا مستقیماً روی نمودار بکشید ($[-3u_y, +3u_y]$) تا تسلیم، باربرداری موازی شیب $k$ و تغییرشکل ماندگار $u_p$ را مشاهده کنید.'
                    : 'Drag directly across the chart or move the slider ($[-3u_y, +3u_y]$) to explore yielding, parallel unloading along $k$, permanent set $u_p$, and hysteretic energy.'
                }
              />
            </p>
          </div>
          <span dir="ltr" className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
            §1.3 · ELASTOPLASTIC HYSTERESIS
          </span>
        </div>

        <ChopraCh01PushoverWidget isFa={isFa} />
      </div>

      {/* 5. Verified Chopra 4e Parameters, El Centro Sparkline & Numerical QC */}
      <div ref={dataSecRef} className="cv-auto space-y-3 scroll-mt-24 pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#0F273B] dark:text-white">
              {isFa ? 'داده‌های راستی‌آزمایی‌شدهٔ کتاب و کنترل کیفیت عددی' : 'Verified Chopra 4e Parameters & Numerical QC'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              {isFa
                ? 'تمامی پارامترها مستقیماً با ویرایش چهارم کتاب Dynamics of Structures تطبیق داده شده‌اند.'
                : 'All benchmark parameters match Anil K. Chopra, Dynamics of Structures (4th Edition).'}
            </p>
          </div>
          <span dir="ltr" className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
            GROUND-TRUTH VERIFICATION
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
          {/* Verified Book Parameters Table */}
          <div className="lg-card rounded-2xl p-4 space-y-3">
            <h4 className="text-sm font-bold text-[#0F273B] dark:text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-xs bg-[#007AFF] dark:bg-[#64B5FF]" />
              <span>{isFa ? 'پارامترهای واقعی مثال‌های کتاب' : 'Verified Textbook Examples'}</span>
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-[11.5px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/15 text-slate-500 dark:text-slate-400">
                    <th className="py-1.5 text-start font-semibold">{isFa ? 'سازه' : 'System'}</th>
                    <th className="py-1.5 text-start font-semibold">{isFa ? 'پارامترها' : 'Parameters'}</th>
                    <th className="py-1.5 text-end font-semibold">{isFa ? 'مرجع' : 'Ref'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/10 text-slate-700 dark:text-slate-300">
                  <tr>
                    <td className="py-2 font-semibold">{isFa ? 'مخزن آب خالی' : 'Tank Empty'}</td>
                    <td dir="ltr" className="py-2 text-[10.5px] text-[#0066D6] dark:text-[#7CC4FF]">
                      <RichMathText text="$k=8.2\text{ k/in},\; w=20.03\text{ k},\; T_n=0.50\text{ s},\; \zeta=2.76\%$" />
                    </td>
                    <td dir="ltr" className="py-2 text-end font-mono-tabular text-[10.5px]">Ex 2.6</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-semibold">{isFa ? 'مخزن آب پر' : 'Tank Full'}</td>
                    <td dir="ltr" className="py-2 text-[10.5px] text-[#0066D6] dark:text-[#7CC4FF]">
                      <RichMathText text="$w=100.03\text{ k},\; m=0.2591,\; T_n=1.12\text{ s},\; \zeta=1.23\%$" />
                    </td>
                    <td dir="ltr" className="py-2 text-end font-mono-tabular text-[10.5px]">Ex 2.7</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-semibold">{isFa ? 'ساختمان صنعتی' : 'Ind. Bldg'}</td>
                    <td dir="ltr" className="py-2 text-[10.5px] text-[#0066D6] dark:text-[#7CC4FF]">
                      <RichMathText text="$w=18\text{ k},\; k_{\text{NS}}=38.58\;(0.219\text{ s}),\; k_{\text{EW}}=119.6\;(0.124\text{ s})$" />
                    </td>
                    <td dir="ltr" className="py-2 text-end font-mono-tabular text-[10.5px]">Ex 1.2, 2.1</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-semibold">{isFa ? 'قاب یک‌دهانه' : 'Portal Frame'}</td>
                    <td dir="ltr" className="py-2 text-[10.5px] text-[#0066D6] dark:text-[#7CC4FF]">
                      <RichMathText text="$L=2h,\; EI_b=EI_c,\; \rho=\frac{1}{4}\Rightarrow k=\frac{96}{7}EI_c/h^3$" />
                    </td>
                    <td dir="ltr" className="py-2 text-end font-mono-tabular text-[10.5px]">Ex 1.1</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-semibold">{isFa ? 'پل جعبه‌ای' : 'Box Bridge'}</td>
                    <td dir="ltr" className="py-2 text-[10.5px] text-[#0066D6] dark:text-[#7CC4FF]">
                      <RichMathText text="$w=6{,}919\text{ k},\; k=25{,}880\text{ k/ft}\Rightarrow T_n=0.573\text{ s}$" />
                    </td>
                    <td dir="ltr" className="py-2 text-end font-mono-tabular text-[10.5px]">Ex 1.3, 2.2</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-semibold">{isFa ? 'مدل پلکسی‌گلس' : 'Plexiglas'}</td>
                    <td dir="ltr" className="py-2 text-[10.5px] text-[#0066D6] dark:text-[#7CC4FF]">
                      <RichMathText text="$T_D=0.273\text{ s},\; \zeta=3.96\%$" />
                    </td>
                    <td dir="ltr" className="py-2 text-end font-mono-tabular text-[10.5px]">Ex 2.5</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* El Centro 1940 NS Sparkline Card */}
          <div className="lg-card rounded-2xl p-4 space-y-3">
            <h4 className="text-sm font-bold text-[#0F273B] dark:text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-xs bg-rose-600 dark:bg-rose-400" />
              <span>{isFa ? 'شتاب‌نگاشت واقعی El Centro 1940 NS' : 'Authentic El Centro 1940 NS'}</span>
            </h4>
            <ElCentroSparkline />
            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex justify-between gap-2 border-b border-slate-200/70 dark:border-white/10 pb-1">
                <span className="font-semibold">{isFa ? 'شتاب بیشینه (PGA)' : 'Peak Ground Accel.'}</span>
                <span dir="ltr" className="font-mono-tabular text-[#0066D6] dark:text-[#7CC4FF] font-bold">
                  0.319 g @ t = 2.04 s
                </span>
              </div>
              <div className="flex justify-between gap-2 border-b border-slate-200/70 dark:border-white/10 pb-1">
                <span className="font-semibold">{isFa ? 'پنجره زمانی' : 'Time Window'}</span>
                <span dir="ltr" className="font-mono-tabular">0–11.00 s (551 pts, Δt=0.02s)</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-semibold">{isFa ? 'مرجع داده' : 'Source'}</span>
                <span dir="ltr" className="font-mono-tabular">Chopra App. 6 · Table A6.1</span>
              </div>
            </div>
          </div>

          {/* Numerical QC & References Card */}
          <div className="lg-card rounded-2xl p-4 space-y-3">
            <h4 className="text-sm font-bold text-[#0F273B] dark:text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-xs bg-emerald-600 dark:bg-emerald-400" />
              <span>{isFa ? 'کنترل کیفیت عددی (QC) و منابع' : 'Numerical QC & Sources'}</span>
            </h4>
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex justify-between gap-2 border-b border-slate-200/70 dark:border-white/10 pb-1.5">
                <span className="font-semibold">{isFa ? 'الگوریتم انتگرال‌گیری' : 'Integrator'}</span>
                <span dir="ltr" className="text-[#0066D6] dark:text-[#7CC4FF]">
                  <RichMathText text="Newmark $\beta = \frac{1}{4},\; \gamma = \frac{1}{2},\; \Delta t = 4\text{ ms}$" />
                </span>
              </div>
              <div className="flex justify-between gap-2 border-b border-slate-200/70 dark:border-white/10 pb-1.5">
                <span className="font-semibold">{isFa ? 'اتحاد سینماتیکی' : 'Kinematic Identity'}</span>
                <span dir="ltr" className="text-emerald-700 dark:text-emerald-400">
                  <RichMathText text="$u^t = u + u_g$ ✓" />
                </span>
              </div>
              <div className="flex justify-between gap-2 border-b border-slate-200/70 dark:border-white/10 pb-1.5">
                <span className="font-semibold">{isFa ? 'باقیمانده تعادل نیرو' : 'Balance Residual'}</span>
                <span dir="ltr" className="font-mono-tabular text-emerald-700 dark:text-emerald-400 font-bold">
                  {balText} ✓
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-semibold">{isFa ? 'اصل برهم‌نهی (§1.9)' : 'Superposition (§1.9)'}</span>
                <span>{isFa ? 'فقط سیستم خطی الاستیک' : 'Linear elastic only'}</span>
              </div>
            </div>
            <ul className="space-y-1 text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-white/10">
              <li>• Anil K. Chopra, Dynamics of Structures (4th Ed.) — Ch. 1, App. 1 &amp; App. 6</li>
              <li>
                •{' '}
                {isFa
                  ? 'مخزن بتنی الهام‌بخش مثال ۲.۶: برج ۴۰ فوتی نزدیک فرودگاه والدیویا، شیلی (شکل 1.1.2)'
                  : 'Elevated RC tank inspiration: 40-ft shaft tower near Valdivia Airport, Chile (Fig. 1.1.2)'}
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* 6. Bespoke Chapter 1 Studio Plates (Liquid Glass Visual Gallery) */}
      <div ref={platesSecRef} className="cv-auto space-y-3 scroll-mt-24 pt-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#0F273B] dark:text-white">
              {isFa ? 'نگاره‌های مهندسی استودیویی فصل ۱' : 'Chapter 1 Architectural Studio Plates'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              {isFa
                ? 'چهار نگارهٔ اختصاصی با کیفیت بالا برای تثبیت شهود فیزیکی ایده‌آل‌سازی SDOF، تعادل دالامبر، میز لرزه و ضرایب سختی ضمیمه ۱.'
                : 'Four bespoke high-resolution illustrations anchoring SDOF idealization, d’Alembert balance, shake-table excitation, and Appendix 1 stiffness.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CH01_BESPOKE_PLATES.map((plate) => (
            <figure
              key={plate.id}
              className="lg-card rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/9] bg-slate-100 dark:bg-[#08101C] overflow-hidden">
                <img
                  src={plate.src}
                  alt={isFa ? plate.titleFa : plate.titleEn}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span
                  dir="ltr"
                  className="absolute top-2.5 start-2.5 rounded-full border border-white/30 bg-[#0F273B]/85 px-2.5 py-0.5 font-mono-tabular text-[10px] font-bold text-white"
                >
                  {plate.secTag}
                </span>
                <button
                  type="button"
                  onClick={() => setZoomPlateId(plate.id)}
                  aria-label={isFa ? `بزرگ‌نمایی ${plate.titleFa}` : `Zoom ${plate.titleEn}`}
                  className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 rounded-full border border-white/35 bg-[#0F273B]/85 hover:bg-[#007AFF] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors duration-150 cursor-pointer"
                >
                  <Expand className="w-3.5 h-3.5" />
                  <span>{isFa ? 'بزرگ‌نمایی' : 'Expand'}</span>
                </button>
              </div>
              <figcaption className="p-4 space-y-2 flex-1 flex flex-col">
                <h4 className="text-xs sm:text-sm font-bold text-[#0F273B] dark:text-white leading-snug">
                  <RichMathText text={isFa ? plate.titleFa : plate.titleEn} />
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <RichMathText text={isFa ? plate.captionFa : plate.captionEn} />
                </p>
                <ul className="space-y-1 pt-1.5 border-t border-slate-200/70 dark:border-white/10 text-[11px] text-slate-600 dark:text-slate-300">
                  {(isFa ? plate.calloutsFa : plate.calloutsEn).map((c, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] dark:bg-[#64B5FF] mt-1.5 shrink-0" />
                      <span><RichMathText text={c} /></span>
                    </li>
                  ))}
                </ul>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Lightbox Modal for Studio Plates */}
      {activeZoomPlate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={(isFa ? activeZoomPlate.titleFa : activeZoomPlate.titleEn).replace(/\$/g, '')}
          className="fixed inset-0 z-50 bg-[#08101C]/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setZoomPlateId(null)}
        >
          <div
            className="lg-card rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200/75 dark:border-white/10">
              <div className="text-sm font-bold text-[#0F273B] dark:text-white truncate">
                <RichMathText text={isFa ? activeZoomPlate.titleFa : activeZoomPlate.titleEn} />
              </div>
              <button
                type="button"
                onClick={() => setZoomPlateId(null)}
                aria-label={isFa ? 'بستن پنجره بزرگ‌نمایی' : 'Close lightbox'}
                className="w-8 h-8 rounded-full inline-flex items-center justify-center bg-slate-200/80 dark:bg-white/10 text-[#0F273B] dark:text-white hover:bg-[#007AFF] hover:text-white transition-colors duration-150 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={activeZoomPlate.src}
              alt={(isFa ? activeZoomPlate.titleFa : activeZoomPlate.titleEn).replace(/\$/g, '')}
              className="w-full max-h-[72vh] object-contain bg-slate-100 dark:bg-[#08101C]"
            />
            <div className="p-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <RichMathText text={isFa ? activeZoomPlate.captionFa : activeZoomPlate.captionEn} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
});
