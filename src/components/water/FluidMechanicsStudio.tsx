import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Compass,
  Droplets,
  Gauge,
  GitMerge,
  LineChart,
  RotateCcw,
  Scale,
  Table2,
  Waves,
  Wind,
} from 'lucide-react';
import {
  WATER_PROPERTIES_TABLE,
  getWaterProperties,
  solveBoundaryLayerDragSimilitude,
  solveBuoyancyStability,
  solveCapillaryRise,
  solveHydrostaticGate,
  solvePipeBendMomentum,
  solveVenturiAndPitot,
  type CivilDragBodyShape,
} from '../../lib/fluids/fluid_mechanics_lab';
import { SvgSymText } from '../lesson/TextbookMath';
import {
  ManometerAndStreamlinesPanel,
  OpenChannelJumpPanel,
  PipeEglMoodyPanel,
} from './FluidSimulations';
import type { FluidWorkbenchTabId } from '../../data/fluids_course/types';

interface FluidMechanicsStudioProps {
  langMode?: 'fa' | 'en' | 'bi' | 'bilingual';
  requestedTab?: FluidWorkbenchTabId;
  requestedTabTick?: number;
}

type StudioTabId =
  | 'manometer_continuity'
  | 'hydrostatics'
  | 'venturi'
  | 'momentum'
  | 'pipe_egl_moody'
  | 'open_channel_jump'
  | 'drag_similitude';
type HydroSubMode = 'gate' | 'buoyancy';

function mapWorkbenchTabToStudio(tab?: FluidWorkbenchTabId): StudioTabId | undefined {
  if (!tab) return undefined;
  switch (tab) {
    case 'manometer_continuity':
      return 'manometer_continuity';
    case 'gate_buoyancy':
      return 'hydrostatics';
    case 'venturi_cavitation':
      return 'venturi';
    case 'momentum_bend':
      return 'momentum';
    case 'pipe_egl_moody':
      return 'pipe_egl_moody';
    case 'open_channel_jump':
      return 'open_channel_jump';
    case 'drag_similitude':
      return 'drag_similitude';
  }
}

interface SvgLabelProps {
  x: number;
  y: number;
  text: string;
  fill?: string;
  fontSize?: number;
  fontWeight?: number | string;
  textAnchor?: 'start' | 'middle' | 'end';
  dominantBaseline?: 'auto' | 'middle' | 'hanging';
}

const SvgLabel: React.FC<SvgLabelProps> = ({
  x,
  y,
  text,
  fill = 'currentColor',
  fontSize = 11,
  fontWeight = 600,
  textAnchor = 'middle',
  dominantBaseline = 'auto',
}) => (
  <text
    x={x}
    y={y}
    fill={fill}
    fontSize={fontSize}
    fontWeight={fontWeight}
    textAnchor={textAnchor}
    dominantBaseline={dominantBaseline}
    style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
  >
    <SvgSymText text={text} />
  </text>
);

interface SliderControlProps {
  id: string;
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  decimals?: number;
}

function formatSymSub(text: string): React.ReactNode {
  const parts = text.split(/([A-Za-zΔαβγδρμνσφθτ]+_[A-Za-z0-9,]+)/g);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    const m = /^([A-Za-zΔαβγδρμνσφθτ]+)_([A-Za-z0-9,]+)$/.exec(part);
    if (!m) return <React.Fragment key={idx}>{part}</React.Fragment>;
    return (
      <span key={idx} dir="ltr" className="inline-block">
        {m[1]}
        <sub className="text-[0.72em] leading-none">{m[2]}</sub>
      </span>
    );
  });
}

const SliderControl: React.FC<SliderControlProps> = ({
  id,
  label,
  value,
  unit,
  min,
  max,
  step,
  onChange,
  decimals = 2,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between gap-2 text-xs">
      <label htmlFor={id} className="font-medium text-slate-700 dark:text-slate-200">
        {formatSymSub(label)}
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

interface KpiMetricProps {
  label: string;
  value: string;
  sub?: string;
  tone?: 'default' | 'ok' | 'warn' | 'danger';
}

const KpiMetric: React.FC<KpiMetricProps> = ({ label, value, sub, tone = 'default' }) => {
  const toneClasses =
    tone === 'danger'
      ? 'border-red-300 dark:border-red-800/70 bg-red-50/70 dark:bg-red-950/30'
      : tone === 'warn'
        ? 'border-[#D97706]/45 bg-[#FEF3C7]/55 dark:bg-[#78350F]/25'
        : tone === 'ok'
          ? 'border-emerald-300 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-950/25'
          : 'border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#0E1E2C]';

  const valColor =
    tone === 'danger'
      ? 'text-red-700 dark:text-red-300'
      : tone === 'warn'
        ? 'text-[#92400E] dark:text-[#FCD34D]'
        : tone === 'ok'
          ? 'text-emerald-700 dark:text-emerald-300'
          : 'text-[#173B59] dark:text-white';

  return (
    <div className={`rounded-xl border px-3 py-2.5 ${toneClasses}`}>
      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{formatSymSub(label)}</div>
      <div dir="ltr" className={`mt-0.5 text-base font-bold font-mono tabular-nums ${valColor}`}>
        {formatSymSub(value)}
      </div>
      {sub && <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 leading-tight">{formatSymSub(sub)}</div>}
    </div>
  );
};

export const FluidMechanicsStudio: React.FC<FluidMechanicsStudioProps> = ({
  langMode = 'fa',
  requestedTab,
  requestedTabTick,
}) => {
  const isFa = langMode !== 'en';
  const t = (fa: string, en: string) => (isFa ? fa : en);

  const [activeTab, setActiveTab] = useState<StudioTabId>(
    () => mapWorkbenchTabToStudio(requestedTab) || 'hydrostatics'
  );
  const [hydroMode, setHydroMode] = useState<HydroSubMode>('gate');
  const [showPropsDrawer, setShowPropsDrawer] = useState(false);

  useEffect(() => {
    const mapped = mapWorkbenchTabToStudio(requestedTab);
    if (mapped) {
      setActiveTab(mapped);
    }
  }, [requestedTab, requestedTabTick]);

  // Shared Fluid Temperature & Capillarity
  const [tempC, setTempC] = useState(20);
  const [capDiaMm, setCapDiaMm] = useState(2.0);

  // Lab 1A: Submerged Inclined Gate
  const [gateTopDepth, setGateTopDepth] = useState(1.6);
  const [gateLength, setGateLength] = useState(3.0);
  const [gateWidth, setGateWidth] = useState(2.5);
  const [gateAngle, setGateAngle] = useState(60);
  const [gateFluidSG, setGateFluidSG] = useState(1.0);

  // Lab 1B: Floating Caisson Metacentric Stability
  const [caissonB, setCaissonB] = useState(6.0);
  const [caissonL, setCaissonL] = useState(14.0);
  const [caissonH, setCaissonH] = useState(4.5);
  const [caissonDraft, setCaissonDraft] = useState(2.2);
  const [caissonKG, setCaissonKG] = useState(2.0);

  // Lab 2: Venturi & Pitot Cavitation
  const [ventD1, setVentD1] = useState(200);
  const [ventD2, setVentD2] = useState(100);
  const [ventQ, setVentQ] = useState(62);
  const [ventP1, setVentP1] = useState(140);
  const [ventElev, setVentElev] = useState(1200);
  const [ventManSG, setVentManSG] = useState(13.6);

  // Lab 3: Pipe Bend Momentum
  const [bendD1, setBendD1] = useState(500);
  const [bendD2, setBendD2] = useState(400);
  const [bendQ, setBendQ] = useState(450);
  const [bendAngle, setBendAngle] = useState(90);
  const [bendP1, setBendP1] = useState(350);
  const [bendK, setBendK] = useState(0.25);

  // Lab 4: Boundary Layer, Drag & Similitude
  const [dragVel, setDragVel] = useState(2.8);
  const [dragCharL, setDragCharL] = useState(1.2);
  const [dragHeight, setDragHeight] = useState(4.5);
  const [dragShape, setDragShape] = useState<CivilDragBodyShape>('circular_pier');
  const [dragFluid, setDragFluid] = useState<'water' | 'air'>('water');
  const [simLr, setSimLr] = useState(50);
  const [simQp, setSimQp] = useState(500);
  const [stokesDpMm, setStokesDpMm] = useState(0.06);

  // Pure Physics Calculations
  const waterProps = useMemo(() => getWaterProperties(tempC), [tempC]);
  const capRes = useMemo(() => solveCapillaryRise({ diameterMm: capDiaMm, tempC }), [capDiaMm, tempC]);

  const gateRes = useMemo(
    () =>
      solveHydrostaticGate({
        topDepthM: gateTopDepth,
        gateLengthM: gateLength,
        gateWidthM: gateWidth,
        inclinationDeg: gateAngle,
        fluidSG: gateFluidSG,
        tempC,
      }),
    [gateTopDepth, gateLength, gateWidth, gateAngle, gateFluidSG, tempC]
  );

  const buoyRes = useMemo(
    () =>
      solveBuoyancyStability({
        beamWidthM: caissonB,
        lengthM: caissonL,
        totalHeightM: caissonH,
        draftM: caissonDraft,
        cgHeightFromKeelM: caissonKG,
        fluidSG: 1.025,
        tempC,
      }),
    [caissonB, caissonL, caissonH, caissonDraft, caissonKG, tempC]
  );

  const ventRes = useMemo(
    () =>
      solveVenturiAndPitot({
        d1Mm: ventD1,
        d2Mm: Math.min(ventD2, Math.round(ventD1 * 0.85)),
        dischargeLs: ventQ,
        inletPressureKpa: ventP1,
        manometerSG: ventManSG,
        dischargeCoeffCd: 0.98,
        elevationM: ventElev,
        tempC,
      }),
    [ventD1, ventD2, ventQ, ventP1, ventManSG, ventElev, tempC]
  );

  const bendRes = useMemo(
    () =>
      solvePipeBendMomentum({
        d1Mm: bendD1,
        d2Mm: bendD2,
        dischargeLs: bendQ,
        bendAngleDeg: bendAngle,
        inletPressureKpa: bendP1,
        minorLossK: bendK,
        tempC,
      }),
    [bendD1, bendD2, bendQ, bendAngle, bendP1, bendK, tempC]
  );

  const dragRes = useMemo(
    () =>
      solveBoundaryLayerDragSimilitude({
        velocityMs: dragVel,
        charLengthM: dragCharL,
        frontalHeightM: dragHeight,
        bodyShape: dragShape,
        fluidType: dragFluid,
        tempC,
        modelScaleLr: simLr,
        prototypeDischargeM3s: simQp,
        particleDiameterMm: stokesDpMm,
      }),
    [dragVel, dragCharL, dragHeight, dragShape, dragFluid, tempC, simLr, simQp, stokesDpMm]
  );

  const resetActiveTab = () => {
    if (activeTab === 'hydrostatics') {
      setGateTopDepth(1.6);
      setGateLength(3.0);
      setGateWidth(2.5);
      setGateAngle(60);
      setGateFluidSG(1.0);
      setCaissonB(6.0);
      setCaissonL(14.0);
      setCaissonH(4.5);
      setCaissonDraft(2.2);
      setCaissonKG(2.0);
    } else if (activeTab === 'venturi') {
      setVentD1(200);
      setVentD2(100);
      setVentQ(62);
      setVentP1(140);
      setVentElev(1200);
      setVentManSG(13.6);
      setTempC(20);
    } else if (activeTab === 'momentum') {
      setBendD1(500);
      setBendD2(400);
      setBendQ(450);
      setBendAngle(90);
      setBendP1(350);
      setBendK(0.25);
    } else {
      setDragVel(2.8);
      setDragCharL(1.2);
      setDragHeight(4.5);
      setDragShape('circular_pier');
      setDragFluid('water');
      setSimLr(50);
      setSimQp(500);
      setStokesDpMm(0.06);
    }
  };

  const tabs: { id: StudioTabId; label: string; icon: React.ReactNode }[] = [
    {
      id: 'manometer_continuity',
      label: t('۱. مانومتر و خطوط جریان', '1. Manometer & Streamlines'),
      icon: <GitMerge className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'hydrostatics',
      label: t('۲. دریچه مایل و شناوری', '2. Gate & Buoyancy'),
      icon: <Scale className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'venturi',
      label: t('۳. ونتوری و کاویتاسیون', '3. Venturi & Cavitation'),
      icon: <Gauge className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'momentum',
      label: t('۴. مومنتوم زانویی', '4. Pipe-Bend Momentum'),
      icon: <Compass className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'pipe_egl_moody',
      label: t('۵. EGL/HGL و نمودار مودی', '5. EGL/HGL & Moody'),
      icon: <LineChart className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'open_channel_jump',
      label: t('۶. انرژی مخصوص و پرش هیدرولیکی', '6. Channel E(y) & Jump'),
      icon: <Waves className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'drag_similitude',
      label: t('۷. لایه مرزی، درگ و تشابه', '7. Drag & Similitude'),
      icon: <Wind className="w-3.5 h-3.5 shrink-0" />,
    },
  ];

  // ---------------------------------------------------------------------------
  // Parametric SVG 1A: Inclined Submerged Gate & Pressure Prism
  // ---------------------------------------------------------------------------
  const renderGateSvg = () => {
    const thetaRad = (gateAngle * Math.PI) / 180;
    const waterY = 48;
    const maxDepthVis = Math.max(4.5, gateTopDepth + gateLength * Math.sin(thetaRad) + 0.8);
    const scaleY = 175 / maxDepthVis;

    const topY = waterY + gateTopDepth * scaleY;
    const botY = waterY + (gateTopDepth + gateLength * Math.sin(thetaRad)) * scaleY;
    const gateRunPx = gateLength * Math.cos(thetaRad) * scaleY;

    const topX = 275;
    const botX = topX - gateRunPx;

    // Centroid & Center of Pressure points along the gate segment
    const fracC = 0.5;
    const fracP = Math.min(0.95, (gateRes.centerOfPressureSlantM - (gateRes.centroidSlantM - gateLength / 2)) / gateLength);

    const cx = topX + (botX - topX) * fracC;
    const cy = topY + (botY - topY) * fracC;
    const px = topX + (botX - topX) * fracP;
    const py = topY + (botY - topY) * fracP;

    // Normal vector pointing into water (left/up-left perpendicular to gate)
    const dx = botX - topX;
    const dy = botY - topY;
    const len = Math.hypot(dx, dy) || 1;
    // Outward from gate toward left (water side): (-dy/len, dx/len)
    const nx = -dy / len;
    const ny = dx / len;

    const maxP = Math.max(10, gateRes.bottomPressureKpa);
    const prismMaxPx = 78;
    const topPrismLen = (gateRes.topPressureKpa / maxP) * prismMaxPx;
    const botPrismLen = prismMaxPx;

    const pTopOutX = topX + nx * topPrismLen;
    const pTopOutY = topY + ny * topPrismLen;
    const pBotOutX = botX + nx * botPrismLen;
    const pBotOutY = botY + ny * botPrismLen;

    const arrowTailX = px + nx * 62;
    const arrowTailY = py + ny * 62;

    return (
      <svg viewBox="0 0 460 260" className="w-full h-auto select-none text-slate-700 dark:text-slate-200">
        <defs>
          <linearGradient id="fmWaterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.34" />
          </linearGradient>
          <marker id="fmForceArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
          </marker>
        </defs>

        {/* Water body on left of gate */}
        <polygon
          points={`28,${waterY} ${topX + (waterY - topY) * (dx / (dy || 1))},${waterY} ${topX},${topY} ${botX},${botY} ${botX},238 28,238`}
          fill="url(#fmWaterGrad)"
        />

        {/* Free water surface */}
        <line x1="28" y1={waterY} x2="380" y2={waterY} stroke="#0284C7" strokeWidth="2" strokeDasharray="5 3" />
        <polygon points="55,48 63,38 47,38" fill="#0284C7" />
        <line x1="48" y1="53" x2="62" y2="53" stroke="#0284C7" strokeWidth="1.3" />
        <SvgLabel x={115} y={36} text="Free Surface (p = 0)" fill="#0284C7" fontSize={10.5} />

        {/* Channel floor */}
        <line x1="28" y1="238" x2="430" y2="238" stroke="#64748B" strokeWidth="2.5" />

        {/* Hydrostatic Pressure Prism */}
        <polygon
          points={`${topX},${topY} ${pTopOutX},${pTopOutY} ${pBotOutX},${pBotOutY} ${botX},${botY}`}
          fill="#0284C7"
          fillOpacity="0.22"
          stroke="#0284C7"
          strokeWidth="1.5"
        />

        {/* Inclined Gate Wall */}
        <line x1={topX} y1={topY} x2={botX} y2={botY} stroke="#1E293B" strokeWidth="6" strokeLinecap="round" className="dark:stroke-slate-100" />
        {/* Bottom hinge pin */}
        <circle cx={botX} cy={botY} r="5.5" fill="#D97706" stroke="#fff" strokeWidth="1.5" />
        <SvgLabel x={botX + 12} y={botY + 14} text="Hinge" fill="#D97706" fontSize={10} textAnchor="start" />

        {/* Centroid C and Center of Pressure P */}
        <circle cx={cx} cy={cy} r="4" fill="#059669" />
        <SvgLabel x={cx + 18} y={cy - 4} text={`C (h_bar=${gateRes.centroidDepthM.toFixed(2)}m)`} fill="#059669" fontSize={10} textAnchor="start" />

        <circle cx={px} cy={py} r="4.5" fill="#DC2626" />
        <line
          x1={arrowTailX}
          y1={arrowTailY}
          x2={px + nx * 6}
          y2={py + ny * 6}
          stroke="#DC2626"
          strokeWidth="2.6"
          markerEnd="url(#fmForceArrow)"
        />
        <SvgLabel
          x={Math.max(76, arrowTailX - 8)}
          y={arrowTailY - 8}
          text={`F_R = ${gateRes.resultantForceKn.toFixed(1)} kN`}
          fill="#DC2626"
          fontSize={11}
          fontWeight={700}
        />
        <SvgLabel
          x={px + 18}
          y={py + 12}
          text={`P (y_p=${gateRes.centerOfPressureSlantM.toFixed(2)}m)`}
          fill="#DC2626"
          fontSize={10}
          textAnchor="start"
        />

        {/* Angle arc annotation */}
        <line x1={botX} y1={botY} x2={botX + 46} y2={botY} stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
        <SvgLabel x={botX + 54} y={botY - 6} text={`θ = ${gateAngle}°`} fill="#64748B" fontSize={10.5} textAnchor="start" />

        {/* Depth pressure labels */}
        <SvgLabel x={34} y={topY + 4} text={`p_top=${gateRes.topPressureKpa.toFixed(1)} kPa`} fill="#0369A1" fontSize={9.5} textAnchor="start" />
        <SvgLabel x={34} y={botY - 4} text={`p_bot=${gateRes.bottomPressureKpa.toFixed(1)} kPa`} fill="#0369A1" fontSize={9.5} textAnchor="start" />
      </svg>
    );
  };

  // ---------------------------------------------------------------------------
  // Parametric SVG 1B: Floating Caisson Metacentric Stability (K, B, G, M)
  // ---------------------------------------------------------------------------
  const renderBuoyancySvg = () => {
    const waterY = 128;
    const pxPerM = Math.min(26, 130 / Math.max(caissonB, caissonH + 1));
    const wPx = caissonB * pxPerM;
    const hPx = caissonH * pxPerM;
    const dPx = caissonDraft * pxPerM;

    const cx = 230;
    const keelY = waterY + dPx;
    const deckY = keelY - hPx;

    const kbY = keelY - buoyRes.kbM * pxPerM;
    const kgY = keelY - caissonKG * pxPerM;
    const kmY = Math.max(20, Math.min(242, keelY - (buoyRes.kbM + buoyRes.bmM) * pxPerM));
    const isStable = buoyRes.stabilityStatus === 'stable';
    const statusColor = isStable ? '#059669' : buoyRes.stabilityStatus === 'neutral' ? '#D97706' : '#DC2626';

    return (
      <svg viewBox="0 0 460 260" className="w-full h-auto select-none text-slate-700 dark:text-slate-200">
        {/* Water region */}
        <rect x="20" y={waterY} width="420" height={250 - waterY} fill="#0EA5E9" fillOpacity="0.18" />
        <line x1="20" y1={waterY} x2="440" y2={waterY} stroke="#0284C7" strokeWidth="2" strokeDasharray="6 3" />
        <SvgLabel x={66} y={waterY - 8} text="Waterline (WL)" fill="#0284C7" fontSize={10} />

        {/* Caisson hull */}
        <rect
          x={cx - wPx / 2}
          y={deckY}
          width={wPx}
          height={hPx}
          rx="3"
          fill="#E2E8F0"
          fillOpacity="0.88"
          stroke="#334155"
          strokeWidth="2.5"
          className="dark:fill-slate-700 dark:stroke-slate-300"
        />
        {/* Submerged zone tint inside caisson */}
        <rect
          x={cx - wPx / 2 + 1}
          y={waterY}
          width={Math.max(2, wPx - 2)}
          height={Math.max(2, dPx - 1)}
          fill="#0284C7"
          fillOpacity="0.22"
        />
        {/* Centerline */}
        <line x1={cx} y1={Math.min(deckY, kmY) - 16} x2={cx} y2={keelY + 14} stroke="#64748B" strokeWidth="1.2" strokeDasharray="4 3" />

        {/* K, B, G, M markers */}
        <circle cx={cx} cy={keelY} r="3.5" fill="#475569" />
        <SvgLabel x={cx + 10} y={keelY + 12} text="K (Keel)" fill="#475569" fontSize={10} textAnchor="start" />

        <circle cx={cx} cy={kbY} r="4.5" fill="#0284C7" />
        <SvgLabel x={cx - wPx / 2 - 12} y={kbY + 3} text={`B (KB=${buoyRes.kbM.toFixed(2)}m)`} fill="#0284C7" fontSize={10} textAnchor="end" />

        <circle cx={cx} cy={kgY} r="4.5" fill="#D97706" />
        <SvgLabel x={cx + wPx / 2 + 12} y={kgY + 3} text={`G (KG=${caissonKG.toFixed(2)}m)`} fill="#D97706" fontSize={10} textAnchor="start" />

        <circle cx={cx} cy={kmY} r="5" fill={statusColor} stroke="#fff" strokeWidth="1.5" />
        <SvgLabel x={cx + wPx / 2 + 12} y={kmY + 3} text={`M (GM=${buoyRes.gmM >= 0 ? '+' : ''}${buoyRes.gmM.toFixed(2)}m)`} fill={statusColor} fontSize={10.5} fontWeight={700} textAnchor="start" />

        {/* GM bracket line */}
        <line x1={cx - 8} y1={kgY} x2={cx - 8} y2={kmY} stroke={statusColor} strokeWidth="2.2" />

        {/* Dimension labels */}
        <SvgLabel x={cx} y={deckY - 8} text={`Beam B = ${caissonB.toFixed(1)} m  ·  Draft d = ${caissonDraft.toFixed(1)} m`} fill="#334155" fontSize={10} />
      </svg>
    );
  };

  // ---------------------------------------------------------------------------
  // Parametric SVG 2: Venturi Meter, EGL/HGL & Differential Manometer
  // ---------------------------------------------------------------------------
  const renderVenturiSvg = () => {
    const r1 = 34;
    const r2 = Math.max(12, r1 * ventRes.betaRatio);
    const pipeCy = 152;

    const hgl1Y = 62;
    const dropPx = Math.min(72, Math.max(10, (ventRes.measuredDeltaPKpa / 160) * 62));
    const hgl2Y = hgl1Y + dropPx;
    const egl1Y = Math.max(24, hgl1Y - Math.min(18, ventRes.velHead1M * 4));
    const egl2Y = Math.max(28, egl1Y + 6);

    const manDefPx = Math.min(34, Math.max(4, (ventRes.manometerDeflectionMm / 1200) * 32));
    const isCav = ventRes.cavitationStatus === 'cavitation';

    return (
      <svg viewBox="0 0 460 265" className="w-full h-auto select-none text-slate-700 dark:text-slate-200">
        {/* EGL and HGL lines */}
        <polyline
          points={`55,${egl1Y} 230,${egl2Y} 405,${egl2Y + 8}`}
          fill="none"
          stroke="#059669"
          strokeWidth="2"
          strokeDasharray="6 3"
        />
        <SvgLabel x={392} y={egl2Y - 4} text="EGL" fill="#059669" fontSize={10.5} fontWeight={700} />

        <polyline
          points={`55,${hgl1Y} 160,${hgl1Y + 4} 230,${hgl2Y} 310,${hgl1Y + 14} 405,${hgl1Y + 18}`}
          fill="none"
          stroke="#0284C7"
          strokeWidth="2.2"
        />
        <SvgLabel x={392} y={hgl1Y + 12} text="HGL" fill="#0284C7" fontSize={10.5} fontWeight={700} />

        {/* Piezometer columns at Section 1 & Throat 2 */}
        <rect x="96" y={hgl1Y} width="8" height={pipeCy - r1 - hgl1Y} fill="#0EA5E9" fillOpacity="0.45" stroke="#0284C7" strokeWidth="1.2" />
        <rect x="226" y={hgl2Y} width="8" height={pipeCy - r2 - hgl2Y} fill={isCav ? '#EF4444' : '#0EA5E9'} fillOpacity="0.45" stroke={isCav ? '#DC2626' : '#0284C7'} strokeWidth="1.2" />

        {/* Venturi body */}
        <path
          d={`M 36,${pipeCy - r1} L 145,${pipeCy - r1} L 205,${pipeCy - r2} L 255,${pipeCy - r2} L 345,${pipeCy - r1} L 424,${pipeCy - r1}
              L 424,${pipeCy + r1} L 345,${pipeCy + r1} L 255,${pipeCy + r2} L 205,${pipeCy + r2} L 145,${pipeCy + r1} L 36,${pipeCy + r1} Z`}
          fill="#0EA5E9"
          fillOpacity="0.20"
          stroke="#1E293B"
          strokeWidth="2.4"
          className="dark:stroke-slate-200"
        />

        {/* Flow arrows inside Venturi */}
        <line x1="56" y1={pipeCy} x2="112" y2={pipeCy} stroke="#0369A1" strokeWidth="2" />
        <polygon points="116,152 108,148 108,156" fill="#0369A1" />
        <line x1="205" y1={pipeCy} x2="255" y2={pipeCy} stroke={isCav ? '#DC2626' : '#0369A1'} strokeWidth="2.6" />
        <polygon points="260,152 251,147 251,157" fill={isCav ? '#DC2626' : '#0369A1'} />

        {/* Cavitation vapor bubbles at throat when p2_abs <= p_v */}
        {isCav && (
          <g fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.2">
            <circle cx="222" cy={pipeCy - r2 + 5} r="3.2" />
            <circle cx="234" cy={pipeCy - r2 + 7} r="2.5" />
            <circle cx="244" cy={pipeCy + r2 - 6} r="3.0" />
            <circle cx="228" cy={pipeCy + r2 - 5} r="2.2" />
          </g>
        )}

        {/* Differential U-Tube Manometer below Venturi */}
        <path
          d={`M 100,${pipeCy + r1} L 100,242 L 230,242 L 230,${pipeCy + r2}`}
          fill="none"
          stroke="#475569"
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <path
          d={`M 100,${pipeCy + r1} L 100,242 L 230,242 L 230,${pipeCy + r2}`}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
        {/* Heavy manometer fluid column */}
        <path
          d={`M 100,${226 + manDefPx * 0.4} L 100,242 L 230,242 L 230,${226 - manDefPx * 0.6}`}
          fill="none"
          stroke="#D97706"
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
        <SvgLabel
          x={165}
          y={257}
          text={`U-Tube Δh_m = ${ventRes.manometerDeflectionMm.toFixed(0)} mm (SG=${ventManSG.toFixed(1)})`}
          fill="#92400E"
          fontSize={10}
          fontWeight={700}
        />

        {/* Section Readout Labels */}
        <SvgLabel x={88} y={pipeCy - r1 - 10} text={`V_1=${ventRes.v1Ms.toFixed(2)} m/s`} fill="#0369A1" fontSize={10} textAnchor="end" />
        <SvgLabel x={230} y={Math.max(16, Math.min(egl2Y - 12, hgl2Y - 10))} text={`V_2=${ventRes.v2Ms.toFixed(2)} m/s`} fill={isCav ? '#DC2626' : '#0369A1'} fontSize={10.5} fontWeight={700} />
        <SvgLabel
          x={355}
          y={pipeCy + r1 + 22}
          text={`p_2,abs = ${ventRes.p2AbsKpa.toFixed(1)} kPa (p_v=${ventRes.vaporPressureKpa.toFixed(2)})`}
          fill={isCav ? '#DC2626' : '#059669'}
          fontSize={10}
          fontWeight={700}
        />
      </svg>
    );
  };

  // ---------------------------------------------------------------------------
  // Parametric SVG 3: Horizontal Pipe Bend Momentum & Concrete Thrust Block
  // ---------------------------------------------------------------------------
  const renderMomentumSvg = () => {
    const cx = 210;
    const cy = 148;
    const thetaRad = (bendAngle * Math.PI) / 180;
    const lenOut = 92;
    const outX = cx + Math.cos(thetaRad) * lenOut;
    const outY = cy - Math.sin(thetaRad) * lenOut;

    const fAngleRad = (bendRes.blockAngleDeg * Math.PI) / 180;
    const fLen = 74;
    // Flip SVG y for mathematical +y upwards
    const fxEnd = cx + Math.cos(fAngleRad) * fLen;
    const fyEnd = cy - Math.sin(fAngleRad) * fLen;

    return (
      <svg viewBox="0 0 460 260" className="w-full h-auto select-none text-slate-700 dark:text-slate-200">
        <defs>
          <marker id="fmMomRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
          </marker>
          <marker id="fmMomBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
          </marker>
        </defs>

        {/* Concrete Thrust Block behind outer elbow */}
        <path
          d={`M ${cx - 10},${cy + 26} L ${cx + 58},${cy + 46} L ${cx + 68},${cy - 8} L ${cx + 22},${cy - 22} Z`}
          fill="#94A3B8"
          fillOpacity="0.28"
          stroke="#475569"
          strokeWidth="1.5"
          strokeDasharray="4 2"
        />
        <SvgLabel x={cx + 76} y={cy - 14} text="Concrete Thrust Block" fill="#64748B" fontSize={10} textAnchor="start" />

        {/* Inlet Pipe along +x */}
        <line x1="78" y1={cy} x2={cx} y2={cy} stroke="#0284C7" strokeWidth="26" strokeLinecap="round" strokeOpacity="0.25" />
        <line x1="78" y1={cy - 13} x2={cx} y2={cy - 13} stroke="#1E293B" strokeWidth="2.4" className="dark:stroke-slate-200" />
        <line x1="78" y1={cy + 13} x2={cx} y2={cy + 13} stroke="#1E293B" strokeWidth="2.4" className="dark:stroke-slate-200" />

        {/* Outlet Pipe at angle theta */}
        <line x1={cx} y1={cy} x2={outX} y2={outY} stroke="#0284C7" strokeWidth={Math.max(14, 26 * (bendD2 / bendD1))} strokeLinecap="round" strokeOpacity="0.25" />
        <line x1={cx} y1={cy} x2={outX} y2={outY} stroke="#0284C7" strokeWidth="2.4" markerEnd="url(#fmMomBlue)" />

        {/* Inlet velocity arrow */}
        <line x1="88" y1={cy} x2="155" y2={cy} stroke="#0284C7" strokeWidth="2.4" markerEnd="url(#fmMomBlue)" />

        {/* Control Volume dashed circle */}
        <circle cx={cx} cy={cy} r="36" fill="none" stroke="#D97706" strokeWidth="1.6" strokeDasharray="5 3" />
        <SvgLabel x={cx - 48} y={cy - 34} text="Control Volume" fill="#D97706" fontSize={9.5} textAnchor="end" />

        {/* Resultant Thrust Force vector ON block */}
        <line x1={cx} y1={cy} x2={fxEnd} y2={fyEnd} stroke="#DC2626" strokeWidth="3" markerEnd="url(#fmMomRed)" />
        <SvgLabel
          x={Math.min(345, Math.max(70, fxEnd + 10))}
          y={Math.min(244, Math.max(24, fyEnd + 16))}
          text={`F_block = ${bendRes.blockResultantKn.toFixed(1)} kN (${bendRes.blockAngleDeg.toFixed(0)}°)`}
          fill="#DC2626"
          fontSize={11}
          fontWeight={700}
          textAnchor="start"
        />

        {/* Section 1 & 2 annotations */}
        <SvgLabel x={115} y={cy - 22} text={`V_1=${bendRes.v1Ms.toFixed(2)} m/s`} fill="#0369A1" fontSize={10} />
        <SvgLabel x={115} y={cy + 30} text={`p_1=${bendP1.toFixed(0)} kPa`} fill="#0369A1" fontSize={10} />
        <SvgLabel x={outX + 12} y={outY} text={`V_2=${bendRes.v2Ms.toFixed(2)} m/s`} fill="#0369A1" fontSize={10} textAnchor="start" />
        <SvgLabel x={outX + 12} y={outY + 14} text={`θ=${bendAngle}°`} fill="#64748B" fontSize={10} textAnchor="start" />
      </svg>
    );
  };

  // ---------------------------------------------------------------------------
  // Parametric SVG 4: Boundary Layer Growth & Bridge Pier Wake Drag
  // ---------------------------------------------------------------------------
  const renderDragSvg = () => {
    const isLam = dragRes.blRegime === 'laminar';
    const wakeSpread = dragRes.dragCrisisActive ? 16 : dragRes.dragCoeffCd > 1.5 ? 46 : 32;
    const bodyCx = 185;
    const bodyCy = 130;

    return (
      <svg viewBox="0 0 460 250" className="w-full h-auto select-none text-slate-700 dark:text-slate-200">
        <defs>
          <marker id="fmStreamArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
          </marker>
          <marker id="fmDragArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
          </marker>
        </defs>

        {/* Free-stream velocity arrows */}
        {[70, 100, 130, 160, 190].map((y) => (
          <line key={y} x1="32" y1={y} x2="108" y2={y} stroke="#0284C7" strokeWidth="1.6" strokeOpacity="0.65" markerEnd="url(#fmStreamArr)" />
        ))}
        <SvgLabel x={68} y={54} text={`V_0 = ${dragVel.toFixed(1)} m/s`} fill="#0284C7" fontSize={10.5} fontWeight={700} />

        {/* Separated turbulent wake behind civil body */}
        <path
          d={`M ${bodyCx},${bodyCy - 24} Q ${bodyCx + 95},${bodyCy - wakeSpread} 420,${bodyCy - wakeSpread * 1.15}
              L 420,${bodyCy + wakeSpread * 1.15} Q ${bodyCx + 95},${bodyCy + wakeSpread} ${bodyCx},${bodyCy + 24} Z`}
          fill="#64748B"
          fillOpacity="0.16"
          stroke="#64748B"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        {/* Karman vortex eddies */}
        <circle cx={bodyCx + 110} cy={bodyCy - wakeSpread * 0.45} r="9" fill="none" stroke="#0284C7" strokeWidth="1.2" strokeDasharray="3 2" />
        <circle cx={bodyCx + 158} cy={bodyCy + wakeSpread * 0.45} r="11" fill="none" stroke="#0284C7" strokeWidth="1.2" strokeDasharray="3 2" />

        {/* Civil Engineering Shape */}
        {dragShape === 'circular_pier' || dragShape === 'smooth_sphere' ? (
          <circle cx={bodyCx} cy={bodyCy} r="28" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.5" className="dark:fill-slate-600 dark:stroke-slate-200" />
        ) : dragShape === 'square_pier' ? (
          <rect x={bodyCx - 26} y={bodyCy - 26} width="52" height="52" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.5" className="dark:fill-slate-600 dark:stroke-slate-200" />
        ) : dragShape === 'diamond_pier' ? (
          <polygon
            points={`${bodyCx},${bodyCy - 32} ${bodyCx + 32},${bodyCy} ${bodyCx},${bodyCy + 32} ${bodyCx - 32},${bodyCy}`}
            fill="#CBD5E1"
            stroke="#1E293B"
            strokeWidth="2.5"
            className="dark:fill-slate-600 dark:stroke-slate-200"
          />
        ) : (
          <rect x={bodyCx - 6} y={bodyCy - 32} width="12" height="64" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.5" className="dark:fill-slate-600 dark:stroke-slate-200" />
        )}

        {/* Drag Force Arrow */}
        <line x1={bodyCx + 10} y1={bodyCy} x2={bodyCx + 96} y2={bodyCy} stroke="#DC2626" strokeWidth="3" markerEnd="url(#fmDragArr)" />
        <SvgLabel x={bodyCx + 60} y={bodyCy - 18} text={`F_D = ${dragRes.dragForceKn.toFixed(2)} kN`} fill="#DC2626" fontSize={11} fontWeight={700} textAnchor="middle" />

        {/* Boundary-layer thickness bar at bottom */}
        <line x1="36" y1="226" x2="424" y2="226" stroke="#334155" strokeWidth="2" />
        <path
          d={`M 36,226 Q 210,${226 - (isLam ? 14 : 26)} 424,${226 - (isLam ? 22 : 38)}`}
          fill="none"
          stroke={isLam ? '#059669' : '#D97706'}
          strokeWidth="2"
        />
        <SvgLabel
          x={230}
          y={242}
          text={`Flat-Plate Boundary Layer δ(L) = ${dragRes.activeDeltaMm.toFixed(1)} mm (${isLam ? 'Blasius Laminar' : 'Turbulent 1/7'})`}
          fill={isLam ? '#059669' : '#92400E'}
          fontSize={10}
          fontWeight={700}
        />

        {/* Drag Coefficient Header */}
        <SvgLabel
          x={310}
          y={44}
          text={`C_D = ${dragRes.dragCoeffCd.toFixed(2)} · Re = ${dragRes.reynoldsNumber.toExponential(2)}`}
          fill="#1E293B"
          fontSize={10.5}
          fontWeight={700}
        />
      </svg>
    );
  };

  return (
    <section
      id="fluid-mechanics-studio"
      className="scroll-mt-24 rounded-2xl border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] overflow-hidden shadow-sm"
    >
      {/* Header Bar */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0D1C2A] flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0284C7] dark:text-sky-300">
            <Waves className="w-4 h-4 shrink-0" />
            <span>{t('آزمایشگاه تعاملی مکانیک سیالات (CE-801 Studio)', 'Interactive Fluid Mechanics Workbench (CE-801 Studio)')}</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-600 dark:text-slate-300 font-normal">
              {t('۷ ماژول زنده SI (پوشش کامل ۱۲ شبیه‌سازی CE-801)', '7 Live SI Solvers · All 12 CE-801 Simulations')}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white">
            {t(
              'استودیوی زنده مکانیک سیالات: مانومتری، هیدروستاتیک، ونتوری، EGL/مودی، کانال باز و پرش هیدرولیکی',
              'Live Fluid Mechanics Studio: Manometry, Hydrostatics, Venturi, EGL/Moody, Open Channels & Hydraulic Jump'
            )}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPropsDrawer((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-[#2B465C] bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 hover:border-[#0284C7] transition-colors whitespace-nowrap shrink-0"
          >
            <Table2 className="w-3.5 h-3.5 text-[#0284C7]" />
            <span>
              {t(`خواص آب (${tempC}°C) و مویینگی`, `Water Props (${tempC}°C) & Capillarity`)}
            </span>
          </button>
          {(activeTab === 'hydrostatics' ||
            activeTab === 'venturi' ||
            activeTab === 'momentum' ||
            activeTab === 'drag_similitude') && (
            <button
              type="button"
              onClick={resetActiveTab}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-[#243B4E] text-slate-600 dark:text-slate-300 hover:text-[#173B59] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              title={t('بازنشانی مقادیر این آزمایش', 'Reset active lab parameters')}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('بازنشانی', 'Reset')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Live Water Physical Properties & Capillarity Drawer (0-100°C) */}
      {showPropsDrawer && (
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#243B4E] bg-sky-50/45 dark:bg-[#0B1722] space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
            <div className="space-y-3 rounded-xl border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5">
              <div className="text-xs font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>{t('کاوشگر دمایی خواص آب و لوله مویین', 'Water Temperature & Capillary Explorer')}</span>
              </div>
              <SliderControl
                id="fm-temp-c"
                label={t('دمای آب (T)', 'Water Temp (T)')}
                value={tempC}
                unit="°C"
                min={0}
                max={100}
                step={1}
                decimals={0}
                onChange={setTempC}
              />
              <SliderControl
                id="fm-cap-dia"
                label={t('قطر لوله شیشه‌ای مویین (D)', 'Glass Capillary Diameter (D)')}
                value={capDiaMm}
                unit="mm"
                min={0.5}
                max={10}
                step={0.1}
                decimals={1}
                onChange={setCapDiaMm}
              />
              <div className="pt-1 border-t border-slate-100 dark:border-[#243B4E] flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{t('صعود مویینگی (θ=0°):', 'Capillary Rise h_c:')}</span>
                <span dir="ltr" className="font-mono font-bold text-[#0284C7] dark:text-sky-300">
                  {capRes.riseMm.toFixed(2)} mm
                </span>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <KpiMetric label={t('چگالی ρ', 'Density ρ')} value={`${waterProps.rho.toFixed(1)} kg/m³`} />
                <KpiMetric label={t('وزن مخصوص γ', 'Specific Weight γ')} value={`${waterProps.gammaKnM3.toFixed(3)} kN/m³`} />
                <KpiMetric label={t('ویسکوزیته دینامیک μ', 'Dynamic Viscosity μ')} value={`${(waterProps.muPaS * 1000).toFixed(3)} mPa·s`} />
                <KpiMetric label={t('ویسکوزیته سینماتیک ν', 'Kinematic Viscosity ν')} value={`${(waterProps.nuM2S * 1e6).toFixed(3)}×10⁻⁶ m²/s`} />
                <KpiMetric label={t('فشار بخار p_v', 'Vapor Pressure p_v')} value={`${waterProps.pvKpa.toFixed(2)} kPa`} tone={waterProps.pvKpa > 15 ? 'warn' : 'default'} />
                <KpiMetric label={t('مدول حجمی E_v / کشش سطحی σ', 'Bulk Mod E_v · σ')} value={`${waterProps.bulkModulusGpa.toFixed(2)} GPa · ${waterProps.sigmaNM.toFixed(4)}`} />
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#122333]">
                <table className="w-full text-[11px] text-center font-mono tabular-nums">
                  <thead className="bg-slate-50 dark:bg-[#0D1C2A] text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="py-1.5 px-2">T (°C)</th>
                      <th className="py-1.5 px-2">ρ (kg/m³)</th>
                      <th className="py-1.5 px-2">μ (mPa·s)</th>
                      <th className="py-1.5 px-2">ν (10⁻⁶ m²/s)</th>
                      <th className="py-1.5 px-2">σ (N/m)</th>
                      <th className="py-1.5 px-2">p<sub>v</sub> (kPa)</th>
                      <th className="py-1.5 px-2">E<sub>v</sub> (GPa)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E3346] text-slate-700 dark:text-slate-200">
                    {WATER_PROPERTIES_TABLE.filter((r) => [0, 10, 20, 30, 40, 60, 100].includes(r.tempC)).map((row) => (
                      <tr
                        key={row.tempC}
                        onClick={() => setTempC(row.tempC)}
                        className={`cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-900/25 ${
                          Math.abs(row.tempC - tempC) <= 2 ? 'bg-sky-50/80 dark:bg-sky-900/30 font-semibold' : ''
                        }`}
                      >
                        <td className="py-1 px-2">{row.tempC}</td>
                        <td className="py-1 px-2">{row.rho.toFixed(1)}</td>
                        <td className="py-1 px-2">{(row.muPaS * 1000).toFixed(3)}</td>
                        <td className="py-1 px-2">{(row.nuM2S * 1e6).toFixed(3)}</td>
                        <td className="py-1 px-2">{row.sigmaNM.toFixed(4)}</td>
                        <td className="py-1 px-2">{row.pvKpa.toFixed(2)}</td>
                        <td className="py-1 px-2">{row.bulkModulusGpa.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7 Live SI Lab Tabs */}
      <div
        role="tablist"
        aria-label={t('زبانه‌های ۷گانه استودیوی مکانیک سیالات', '7-Tab Fluid Mechanics Studio')}
        className="px-4 pt-3 border-b border-slate-200 dark:border-[#243B4E] flex flex-wrap gap-2 bg-white dark:bg-[#122333]"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[#0284C7] text-[#0284C7] dark:text-sky-300 bg-sky-50/60 dark:bg-sky-950/30'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Two-Zone Educational Sandbox Body */}
      {activeTab === 'manometer_continuity' ||
      activeTab === 'pipe_egl_moody' ||
      activeTab === 'open_channel_jump' ? (
        <div className="p-5">
          {activeTab === 'manometer_continuity' && (
            <ManometerAndStreamlinesPanel isFa={isFa} tempC={tempC} />
          )}
          {activeTab === 'pipe_egl_moody' && (
            <PipeEglMoodyPanel isFa={isFa} tempC={tempC} />
          )}
          {activeTab === 'open_channel_jump' && (
            <OpenChannelJumpPanel isFa={isFa} tempC={tempC} />
          )}
        </div>
      ) : (
      <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT/TOP STAGE (7 cols): Interactive Parametric Canvas + KPIs */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3">
            {activeTab === 'hydrostatics' && (hydroMode === 'gate' ? renderGateSvg() : renderBuoyancySvg())}
            {activeTab === 'venturi' && renderVenturiSvg()}
            {activeTab === 'momentum' && renderMomentumSvg()}
            {activeTab === 'drag_similitude' && renderDragSvg()}
          </div>

          {/* Live Readout KPI Grid */}
          {activeTab === 'hydrostatics' && hydroMode === 'gate' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <KpiMetric
                label={t('نیروی برآیند F_R', 'Resultant Force F_R')}
                value={`${gateRes.resultantForceKn.toFixed(1)} kN`}
                sub={`A = ${gateRes.areaM2.toFixed(2)} m² · h̄ = ${gateRes.centroidDepthM.toFixed(2)} m`}
                tone="ok"
              />
              <KpiMetric
                label={t('مرکز فشار شیب‌دار y_p', 'Center of Pressure y_p')}
                value={`${gateRes.centerOfPressureSlantM.toFixed(3)} m`}
                sub={`e = +${(gateRes.eccentricityM * 100).toFixed(1)} cm ${t('زیر مرکز سطح', 'below centroid')}`}
              />
              <KpiMetric
                label={t('لنگر لولای کف و نیروی جک بالا', 'Bottom Hinge Moment')}
                value={`${gateRes.hingeBottomMomentKnm.toFixed(1)} kN·m`}
                sub={t(`نیروی مهار لبه بالا: ${gateRes.topHoldForceKn.toFixed(1)} kN`, `Top hold force: ${gateRes.topHoldForceKn.toFixed(1)} kN`)}
              />
            </div>
          )}

          {activeTab === 'hydrostatics' && hydroMode === 'buoyancy' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <KpiMetric
                label={t('ارتفاع متاسنتریک GM', 'Metacentric Height GM')}
                value={`${buoyRes.gmM >= 0 ? '+' : ''}${buoyRes.gmM.toFixed(3)} m`}
                sub={
                  buoyRes.stabilityStatus === 'stable'
                    ? t('● پایدار در برابر واژگونی', '● STABLE (M above G)')
                    : buoyRes.stabilityStatus === 'neutral'
                      ? t('▲ تعادل بحرانی خنثی', '▲ NEUTRAL MARGIN')
                      : t('▲ ناپایدار — خطر واژگونی!', '▲ UNSTABLE — CAPSIZES!')
                }
                tone={buoyRes.stabilityStatus === 'stable' ? 'ok' : buoyRes.stabilityStatus === 'neutral' ? 'warn' : 'danger'}
              />
              <KpiMetric
                label={t('شعاع متاسنتریک BM و BG', 'BM & BG Offsets')}
                value={`BM = ${buoyRes.bmM.toFixed(2)} m`}
                sub={`KB = ${buoyRes.kbM.toFixed(2)} m · BG = ${buoyRes.bgM.toFixed(2)} m`}
              />
              <KpiMetric
                label={t('نیروی شناوری و لنگر بازگردان ۱°', 'Buoyancy & Righting M(1°)')}
                value={`${buoyRes.buoyantForceKn.toFixed(0)} kN`}
                sub={`M(1°) = ${buoyRes.rightingMoment1DegKnm.toFixed(1)} kN·m`}
              />
            </div>
          )}

          {activeTab === 'venturi' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <KpiMetric
                label={t('فشار مطلق گلوگاه و وضعیت کاویتاسیون', 'Throat Absolute Pressure')}
                value={`${ventRes.p2AbsKpa.toFixed(1)} kPa`}
                sub={
                  ventRes.cavitationStatus === 'cavitation'
                    ? t(`▲ کاویتاسیون فعال! (p_v=${ventRes.vaporPressureKpa.toFixed(2)} kPa)`, `▲ CAVITATION! (p_v=${ventRes.vaporPressureKpa.toFixed(2)} kPa)`)
                    : ventRes.cavitationStatus === 'marginal'
                      ? t(`▲ حاشیه کم (${ventRes.cavitationMarginKpa.toFixed(1)} kPa)`, `▲ LOW MARGIN (${ventRes.cavitationMarginKpa.toFixed(1)} kPa)`)
                      : t(`● ایمن (حاشیه +${ventRes.cavitationMarginKpa.toFixed(1)} kPa)`, `● SAFE (+${ventRes.cavitationMarginKpa.toFixed(1)} kPa)`)
                }
                tone={ventRes.cavitationStatus === 'cavitation' ? 'danger' : ventRes.cavitationStatus === 'marginal' ? 'warn' : 'ok'}
              />
              <KpiMetric
                label={t('اختلاف ستون مانومتر Δh_m', 'Manometer Deflection')}
                value={`${ventRes.manometerDeflectionMm.toFixed(0)} mm`}
                sub={`Δp = ${ventRes.measuredDeltaPKpa.toFixed(1)} kPa · p_atm = ${ventRes.pAtmKpa.toFixed(1)} kPa`}
              />
              <KpiMetric
                label={t('سرعت گلوگاه V_2 و فشار ایستایی پیتوت', 'Throat V_2 & Pitot p_0')}
                value={`${ventRes.v2Ms.toFixed(2)} m/s`}
                sub={`p_stag,1 = ${ventRes.pitotStagnation1Kpa.toFixed(1)} kPa · Re₂=${(ventRes.reynoldsThroat / 1e5).toFixed(2)}×10⁵`}
              />
            </div>
          )}

          {activeTab === 'momentum' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <KpiMetric
                label={t('نیروی برآیند روی بلوک بتنی', 'Thrust Block Resultant')}
                value={`${bendRes.blockResultantKn.toFixed(1)} kN`}
                sub={t(`زاویه اثر: ${bendRes.blockAngleDeg.toFixed(1)}°`, `Action angle: ${bendRes.blockAngleDeg.toFixed(1)}°`)}
                tone="danger"
              />
              <KpiMetric
                label={t('مؤلفه‌های افقی و قائم (F_x, F_y)', 'Block Components')}
                value={`${bendRes.blockForceXKn.toFixed(1)}, ${bendRes.blockForceYKn.toFixed(1)} kN`}
                sub={`p_2 = ${bendRes.p2GaugeKpa.toFixed(1)} kPa · ṁ = ${bendRes.massFlowKgS.toFixed(0)} kg/s`}
              />
              <KpiMetric
                label={t('سهم فشار استاتیک در برابر مومنتوم', 'Pressure vs Momentum Share')}
                value={`${bendRes.pressureSharePct.toFixed(1)}%`}
                sub={t(
                  `فشار: ${bendRes.pressureComponentKn.toFixed(1)} kN · مومنتوم: ${bendRes.momentumComponentKn.toFixed(2)} kN`,
                  `Press: ${bendRes.pressureComponentKn.toFixed(1)} kN · Mom: ${bendRes.momentumComponentKn.toFixed(2)} kN`
                )}
                tone="warn"
              />
            </div>
          )}

          {activeTab === 'drag_similitude' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <KpiMetric
                label={t('نیروی درگ هیدرودینامیکی F_D', 'Total Drag Force F_D')}
                value={`${dragRes.dragForceKn.toFixed(2)} kN`}
                sub={
                  dragRes.dragCrisisActive
                    ? t(`● بحران درگ فعال (C_D=${dragRes.dragCoeffCd.toFixed(2)})`, `● DRAG CRISIS (C_D=${dragRes.dragCoeffCd.toFixed(2)})`)
                    : `C_D = ${dragRes.dragCoeffCd.toFixed(2)} · P = ${dragRes.dragPowerKw.toFixed(1)} kW`
                }
                tone={dragRes.dragCrisisActive ? 'ok' : 'default'}
              />
              <KpiMetric
                label={t(`مدل فیزیکی فرود (1:${simLr})`, `Froude Model (1:${simLr})`)}
                value={`Q_m = ${dragRes.modelDischargeLs.toFixed(2)} L/s`}
                sub={`V_r = ${dragRes.froudeVelocityRatioVr.toFixed(2)} · Q_r = ${dragRes.froudeDischargeRatioQr.toFixed(0)}`}
                tone="ok"
              />
              <KpiMetric
                label={t('ته‌نشینی استوکس (ذره سیلت/ماسه)', 'Stokes Terminal Velocity')}
                value={`${dragRes.stokesSettlingMmS.toFixed(2)} mm/s`}
                sub={
                  dragRes.stokesValid
                    ? t(`● معتبر (Re_p = ${dragRes.particleReynolds.toFixed(3)} ≤ 0.5)`, `● VALID (Re_p = ${dragRes.particleReynolds.toFixed(3)})`)
                    : t(`▲ خارج از محدوده استوکس (Re_p=${dragRes.particleReynolds.toFixed(2)})`, `▲ EXCEEDS STOKES (Re_p=${dragRes.particleReynolds.toFixed(2)})`)
                }
                tone={dragRes.stokesValid ? 'ok' : 'warn'}
              />
            </div>
          )}
        </div>

        {/* RIGHT/BOTTOM CONTROL & CONCEPT DECK (5 cols) */}
        <div className="lg:col-span-5 space-y-4 rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC]/80 dark:bg-[#0D1C2A] p-4">
          {/* TAB 1 CONTROLS */}
          {activeTab === 'hydrostatics' && (
            <>
              <div className="flex items-center gap-2 border-b border-slate-200 dark:border-[#243B4E] pb-3">
                <button
                  type="button"
                  onClick={() => setHydroMode('gate')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                    hydroMode === 'gate'
                      ? 'bg-[#0284C7] text-white border-[#0284C7]'
                      : 'bg-white dark:bg-[#122333] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#243B4E]'
                  }`}
                >
                  {t('دریچه مایل غوطه‌ور', 'Inclined Gate')}
                </button>
                <button
                  type="button"
                  onClick={() => setHydroMode('buoyancy')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                    hydroMode === 'buoyancy'
                      ? 'bg-[#0284C7] text-white border-[#0284C7]'
                      : 'bg-white dark:bg-[#122333] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#243B4E]'
                  }`}
                >
                  {t('پایداری کیسون (GM)', 'Caisson Stability (GM)')}
                </button>
              </div>

              {hydroMode === 'gate' ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => { setGateTopDepth(0); setGateLength(3.0); setGateWidth(2.0); setGateAngle(90); setGateFluidSG(1.0); }}
                      className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-300 dark:border-[#2B465C] bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 hover:border-[#0284C7]"
                    >
                      {t('دریچه مثلثی سد (90°)', 'Flush Dam Gate (90°)')}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setGateTopDepth(2.5); setGateLength(3.0); setGateWidth(2.0); setGateAngle(45); setGateFluidSG(1.0); }}
                      className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-300 dark:border-[#2B465C] bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 hover:border-[#0284C7]"
                    >
                      {t('مثال دریچه مایل 45°', '45° Inclined Gate')}
                    </button>
                  </div>
                  <SliderControl id="g-top" label={t('عمق قائم لبه بالایی (h_top)', 'Top Edge Depth (h_top)')} value={gateTopDepth} unit="m" min={0} max={8} step={0.1} decimals={1} onChange={setGateTopDepth} />
                  <SliderControl id="g-len" label={t('طول شیب‌دار دریچه (L)', 'Gate Slant Length (L)')} value={gateLength} unit="m" min={1} max={6} step={0.1} decimals={1} onChange={setGateLength} />
                  <SliderControl id="g-wid" label={t('عرض دریچه (b)', 'Gate Width (b)')} value={gateWidth} unit="m" min={0.5} max={8} step={0.1} decimals={1} onChange={setGateWidth} />
                  <SliderControl id="g-ang" label={t('زاویه شیب با افق (θ)', 'Inclination Angle (θ)')} value={gateAngle} unit="°" min={25} max={90} step={1} decimals={0} onChange={setGateAngle} />
                  <SliderControl id="g-sg" label={t('چگالی نسبی سیال (SG)', 'Fluid Specific Gravity (SG)')} value={gateFluidSG} unit="—" min={0.8} max={1.3} step={0.025} decimals={3} onChange={setGateFluidSG} />
                  <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-[#243B4E]">
                    {formatSymSub(
                      t(
                        'نکته کلیدی: با افزایش عمق لبه بالایی، اختلاف مرکز فشار و مرکز هندسی (y_p − ȳ) کوچک‌تر می‌شود اما نیروی کل و لنگر لولا به‌سرعت افزایش می‌یابند.',
                        'Key insight: Deeper submergence shrinks the offset (y_p − ȳ), while total hydrostatic force and hinge overturning moment grow rapidly.'
                      )
                    )}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => { setCaissonB(8.0); setCaissonL(16.0); setCaissonH(4.5); setCaissonDraft(2.0); setCaissonKG(2.1); }}
                      className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200"
                    >
                      {t('کیسون پهن پایدار', 'Stable Wide Caisson')}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setCaissonB(2.4); setCaissonL(12.0); setCaissonH(5.0); setCaissonDraft(2.3); setCaissonKG(2.8); }}
                      className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-red-300 dark:border-red-700 bg-red-50/70 dark:bg-red-950/30 text-red-800 dark:text-red-200"
                    >
                      {t('کیسون باریک ناپایدار', 'Unstable Narrow Caisson')}
                    </button>
                  </div>
                  <SliderControl id="c-b" label={t('عرض کیسون (B)', 'Caisson Beam Width (B)')} value={caissonB} unit="m" min={1.5} max={12} step={0.2} decimals={1} onChange={setCaissonB} />
                  <SliderControl id="c-l" label={t('طول کیسون (L)', 'Caisson Length (L)')} value={caissonL} unit="m" min={4} max={25} step={0.5} decimals={1} onChange={setCaissonL} />
                  <SliderControl id="c-d" label={t('آبخور غوطه‌ور (d)', 'Submerged Draft (d)')} value={caissonDraft} unit="m" min={0.6} max={caissonH - 0.3} step={0.1} decimals={1} onChange={setCaissonDraft} />
                  <SliderControl id="c-kg" label={t('ارتفاع مرکز ثقل از کف (KG)', 'CG Height from Keel (KG)')} value={caissonKG} unit="m" min={0.5} max={4.5} step={0.1} decimals={1} onChange={setCaissonKG} />
                  <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-[#243B4E]">
                    {t(
                      'شرط پایداری شناوری: متاسنتر M باید بالاتر از مرکز ثقل G قرار گیرد (GM = I/∀ − BG > 0). عرض B به توان ۲ در BM = B²/(12d) اثر می‌گذارد!',
                      'Stability criterion: Metacenter M must stay above gravity center G (GM = I/∀ − BG > 0). Beam width B enters BM = B²/(12d) quadratically!'
                    )}
                  </p>
                </div>
              )}
            </>
          )}

          {/* TAB 2 CONTROLS */}
          {activeTab === 'venturi' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => { setVentD1(200); setVentD2(100); setVentQ(55); setVentP1(180); setVentElev(0); setTempC(20); }}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200"
                >
                  {t('دبی‌سنجی ایمن (سطح دریا)', 'Safe Flow (Sea Level)')}
                </button>
                <button
                  type="button"
                  onClick={() => { setVentD1(200); setVentD2(80); setVentQ(96); setVentP1(65); setVentElev(1500); setTempC(30); }}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-red-300 dark:border-red-700 bg-red-50/70 dark:bg-red-950/30 text-red-800 dark:text-red-200"
                >
                  {t('سناریوی کاویتاسیون (ارتفاع ۱۵۰۰m)', 'High-Altitude Cavitation')}
                </button>
              </div>
              <SliderControl id="v-d1" label={t('قطر ورودی لوله (D₁)', 'Inlet Diameter (D₁)')} value={ventD1} unit="mm" min={120} max={400} step={10} decimals={0} onChange={(v) => { setVentD1(v); if (ventD2 > v * 0.8) setVentD2(Math.round(v * 0.5)); }} />
              <SliderControl id="v-d2" label={t('قطر گلوگاه ونتوری (D₂)', 'Throat Diameter (D₂)')} value={Math.min(ventD2, Math.round(ventD1 * 0.85))} unit="mm" min={50} max={Math.round(ventD1 * 0.85)} step={5} decimals={0} onChange={setVentD2} />
              <SliderControl id="v-q" label={t('دبی عبوری (Q)', 'Volumetric Discharge (Q)')} value={ventQ} unit="L/s" min={10} max={180} step={2} decimals={0} onChange={setVentQ} />
              <SliderControl id="v-p1" label={t('فشار نسبی ورودی (p₁)', 'Inlet Gauge Pressure (p₁)')} value={ventP1} unit="kPa" min={20} max={350} step={5} decimals={0} onChange={setVentP1} />
              <SliderControl id="v-el" label={t('ارتفاع سایت از سطح دریا (z)', 'Site Altitude (z)')} value={ventElev} unit="m" min={0} max={3000} step={100} decimals={0} onChange={setVentElev} />
              <div className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-[#243B4E]">
                {ventRes.cavitationStatus === 'cavitation' ? (
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                )}
                <span>
                  {ventRes.cavitationStatus === 'cavitation'
                    ? t(
                        'فشار مطلق گلوگاه به زیر فشار بخار آب رسیده است! حباب‌های بخار در گلوگاه شکل گرفته و در دیفیوزر با موج ضربه‌ای منفجر می‌شوند.',
                        'Throat absolute pressure fell below water vapor pressure! Vapor bubbles form and collapse violently in the diffuser.'
                      )
                    : t(
                        'فشار مطلق گلوگاه بالاتر از فشار بخار است. در ارتفاعات بالاتر (مثل تهران)، فشار جو کمتر بوده و حاشیه کاویتاسیون کاهش می‌یابد.',
                        'Throat pressure remains safely above vapor pressure. Higher site elevation lowers atmospheric pressure and shrinks cavitation margin.'
                      )}
                </span>
              </div>
            </div>
          )}

          {/* TAB 3 CONTROLS */}
          {activeTab === 'momentum' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => { setBendD1(500); setBendD2(500); setBendQ(450); setBendAngle(90); setBendP1(350); setBendK(0); }}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-300 dark:border-[#2B465C] bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200"
                >
                  {t('زانویی 90° خط انتقال DN500', 'DN500 90° Main Bend')}
                </button>
                <button
                  type="button"
                  onClick={() => { setBendD1(400); setBendD2(400); setBendQ(1); setBendAngle(90); setBendP1(1000); setBendK(0); }}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-[#D97706]/50 bg-[#FEF3C7]/60 dark:bg-[#78350F]/30 text-[#92400E] dark:text-[#FCD34D]"
                >
                  {t('تست هیدرواستاتیک 10 bar (Q≈0)', '10-bar Hydro-Test (Q≈0)')}
                </button>
              </div>
              <SliderControl id="b-d1" label={t('قطر ورودی (D₁)', 'Inlet Diameter (D₁)')} value={bendD1} unit="mm" min={150} max={1000} step={25} decimals={0} onChange={setBendD1} />
              <SliderControl id="b-d2" label={t('قطر خروجی (D₂)', 'Outlet Diameter (D₂)')} value={bendD2} unit="mm" min={100} max={1000} step={25} decimals={0} onChange={setBendD2} />
              <SliderControl id="b-q" label={t('دبی عبوری (Q)', 'Discharge (Q)')} value={bendQ} unit="L/s" min={1} max={1200} step={10} decimals={0} onChange={setBendQ} />
              <SliderControl id="b-ang" label={t('زاویه انحراف زانویی (θ)', 'Deflection Angle (θ)')} value={bendAngle} unit="°" min={30} max={180} step={5} decimals={0} onChange={setBendAngle} />
              <SliderControl id="b-p1" label={t('فشار نسبی ورودی (p₁)', 'Inlet Pressure (p₁)')} value={bendP1} unit="kPa" min={50} max={1200} step={25} decimals={0} onChange={setBendP1} />
              <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-[#243B4E]">
                {t(
                  'مشاهده مهندسی: حتی در دبی نزدیک صفر (تست هیدرواستاتیک)، نیروی فشار p·A بیش از ۹۵٪ بار طراحی بلوک مهاربند بتنی را تشکیل می‌دهد!',
                  'Engineering insight: Even near Q=0 (hydrostatic pressure test), static p·A forces contribute >95% of thrust block load!'
                )}
              </p>
            </div>
          )}

          {/* TAB 4 CONTROLS */}
          {activeTab === 'drag_similitude' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label htmlFor="drag-shape" className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {t('هندسه سازه در جریان', 'Bluff-Body Geometry')}
                  </label>
                  <select
                    id="drag-shape"
                    value={dragShape}
                    onChange={(e) => setDragShape(e.target.value as CivilDragBodyShape)}
                    className="w-full rounded-lg border border-slate-300 dark:border-[#2B465C] bg-white dark:bg-[#122333] px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-100"
                  >
                    <option value="circular_pier">{t('پایه دایره‌ای (1.2)', 'Circular Pier (1.2)')}</option>
                    <option value="square_pier">{t('ستون مربعی (2.05)', 'Square Column (2.05)')}</option>
                    <option value="diamond_pier">{t('ستون لوزی ۴۵° (1.6)', '45° Diamond (1.6)')}</option>
                    <option value="flat_plate_perp">{t('دیواره تخت (1.98)', 'Flat Plate (1.98)')}</option>
                    <option value="smooth_sphere">{t('کره صیقلی (0.47)', 'Smooth Sphere (0.47)')}</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {t('سیال پیرامون', 'Fluid Medium')}
                  </span>
                  <div className="flex rounded-lg border border-slate-300 dark:border-[#2B465C] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setDragFluid('water')}
                      className={`flex-1 py-1.5 text-xs font-semibold ${
                        dragFluid === 'water'
                          ? 'bg-[#0284C7] text-white'
                          : 'bg-white dark:bg-[#122333] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t('آب', 'Water')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDragFluid('air')}
                      className={`flex-1 py-1.5 text-xs font-semibold ${
                        dragFluid === 'air'
                          ? 'bg-[#0284C7] text-white'
                          : 'bg-white dark:bg-[#122333] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t('هوا (باد)', 'Air')}
                    </button>
                  </div>
                </div>
              </div>

              <SliderControl id="d-vel" label={t('سرعت جریان آزاد (V)', 'Free-Stream Velocity (V)')} value={dragVel} unit="m/s" min={0.2} max={dragFluid === 'air' ? 40 : 8} step={0.1} decimals={1} onChange={setDragVel} />
              <SliderControl id="d-len" label={t('قطر/طول مشخصه (D or L)', 'Characteristic Size (D/L)')} value={dragCharL} unit="m" min={0.1} max={4.0} step={0.1} decimals={1} onChange={setDragCharL} />
              <SliderControl id="d-lr" label={t('مقیاس مدل هیدرولیکی فرود (L_r)', 'Froude Model Scale (1 : L_r)')} value={simLr} unit="×" min={10} max={100} step={5} decimals={0} onChange={setSimLr} />
              <SliderControl id="d-qp" label={t('دبی سیلاب پروتوتایپ (Q_p)', 'Prototype Spillway Q_p')} value={simQp} unit="m³/s" min={50} max={2500} step={25} decimals={0} onChange={setSimQp} />
              <SliderControl id="d-dp" label={t('قطر ذره رسوب برای استوکس (d_p)', 'Sediment Grain Size (d_p)')} value={stokesDpMm} unit="mm" min={0.01} max={0.25} step={0.01} decimals={2} onChange={setStokesDpMm} />

              <div className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-[#243B4E]">
                <Activity className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
                <span>
                  {t(
                    `تضاد تشابه: مدل فرود 1:${simLr} سرعت ${dragRes.modelVelocityFroudeMs.toFixed(2)} m/s می‌خواهد، در حالی که تشابه رینولدز با آب سرعت غیرعملی ${dragRes.modelVelocityReynoldsMs.toFixed(0)} m/s می‌طلبید!`,
                    `Similitude conflict: 1:${simLr} Froude scaling needs V_m=${dragRes.modelVelocityFroudeMs.toFixed(2)} m/s, whereas Reynolds matching in water demands an impractical ${dragRes.modelVelocityReynoldsMs.toFixed(0)} m/s!`
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </section>
  );
};

export default FluidMechanicsStudio;
