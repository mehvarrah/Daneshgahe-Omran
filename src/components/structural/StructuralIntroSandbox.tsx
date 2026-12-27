import React, { useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  SlidersHorizontal,
  ShieldAlert,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';

export type SupportKind2D = 'fixed' | 'pin' | 'roller' | 'free';

export interface SupportDofAnalysis {
  rLeft: number;
  rRight: number;
  reactionsCount: number;
  conditionEqCount: number;
  equilibriumEqCount: number;
  membersCount: number;
  jointsCount: number;
  ds: number;
  dkGeneral: number;
  status: 'determinate_stable' | 'indeterminate_stable' | 'unstable_insufficient' | 'unstable_geometric';
  diagnosisFa: string;
  diagnosisEn: string;
  explanationFa: string;
  explanationEn: string;
}

export interface BeamFbdResult {
  valid: boolean;
  errorFa?: string;
  errorEn?: string;
  span_m: number;
  loadP_kN: number;
  posX_m: number;
  udlW_kNm: number;
  rAy_kN: number;
  rAx_kN: number;
  mA_kNm: number;
  rBy_kN: number;
  maxMoment_kNm: number;
  maxShear_kN: number;
  sumFyCheck: number;
  sumMaCheck: number;
}

function reactionsForSupport(kind: SupportKind2D): number {
  switch (kind) {
    case 'fixed':
      return 3;
    case 'pin':
      return 2;
    case 'roller':
      return 1;
    case 'free':
    default:
      return 0;
  }
}

function hasHorizontalRestraint(kind: SupportKind2D): boolean {
  return kind === 'fixed' || kind === 'pin';
}

export function analyzeSupportDofScenario(
  left: SupportKind2D,
  right: SupportKind2D,
  hasMiddleHinge: boolean
): SupportDofAnalysis {
  const rLeft = reactionsForSupport(left);
  const rRight = reactionsForSupport(right);
  const reactionsCount = rLeft + rRight;
  const membersCount = hasMiddleHinge ? 2 : 1;
  const jointsCount = hasMiddleHinge ? 3 : 2;
  const conditionEqCount = hasMiddleHinge ? 1 : 0;
  const equilibriumEqCount = 3 * membersCount;
  // Planar frame count: (3m + r) - (3j + c) -> simplifies to r - (3 + c) for a continuous line of members
  const dsRaw = (3 * membersCount + reactionsCount) - (3 * jointsCount + conditionEqCount);
  const dkGeneral = (hasMiddleHinge ? 10 : 6) - reactionsCount;

  // Geometric instability rules (strict structural mechanics checks)
  if (hasMiddleHinge && (left === 'free' || right === 'free')) {
    return {
      rLeft,
      rRight,
      reactionsCount,
      conditionEqCount,
      equilibriumEqCount,
      membersCount,
      jointsCount,
      ds: dsRaw,
      dkGeneral,
      status: 'unstable_geometric',
      diagnosisFa: 'ناپایدار هندسی (مکانیسم قطعه‌ی مفصل‌دار آزاد)',
      diagnosisEn: 'Geometrically Unstable (Free Hinged Cantilever Mechanism)',
      explanationFa:
        'وجود مفصل داخلی در حالی که یک سمت تیر آزاد است، باعث دوران آزادانه قطعه انتهایی حول مفصل می‌شود (M_C = 0 بدون تکیه‌گاه در آن بخش).',
      explanationEn:
        'An internal hinge next to an unsupported free end allows rigid-body rotation of that segment around the hinge (M_C = 0 with zero end restraint).',
    };
  }

  if (reactionsCount < 3 + conditionEqCount) {
    return {
      rLeft,
      rRight,
      reactionsCount,
      conditionEqCount,
      equilibriumEqCount,
      membersCount,
      jointsCount,
      ds: dsRaw,
      dkGeneral,
      status: 'unstable_insufficient',
      diagnosisFa: `ناپایدار استاتیکی (کمبود واکنش: r = ${reactionsCount} < ${3 + conditionEqCount})`,
      diagnosisEn: `Statically Unstable (Insufficient Reactions: r = ${reactionsCount} < ${3 + conditionEqCount})`,
      explanationFa:
        'تعداد واکنش‌های تکیه‌گاهی از مجموع معادلات تعادل و شرطی (3 + c) کمتر است؛ جسم می‌تواند حرکت صلب آزاد انجام دهد.',
      explanationEn:
        'Total support reactions are fewer than equilibrium plus hinge condition equations (3 + c), leaving an unrestrained rigid-body motion.',
    };
  }

  if (!hasHorizontalRestraint(left) && !hasHorizontalRestraint(right)) {
    return {
      rLeft,
      rRight,
      reactionsCount,
      conditionEqCount,
      equilibriumEqCount,
      membersCount,
      jointsCount,
      ds: dsRaw,
      dkGeneral,
      status: 'unstable_geometric',
      diagnosisFa: 'ناپایدار هندسی (موازی بودن واکنش‌ها / لغزش افقی)',
      diagnosisEn: 'Geometrically Unstable (Parallel Vertical Reactions / Horizontal Drift)',
      explanationFa:
        'با وجود r ≥ 3، هیچ‌یک از تکیه‌گاه‌ها مقاومت افقی ندارند؛ تمام واکنش‌ها عمودی و موازی‌اند و در برابر نیروی افقی ∑Fx ≠ 0 رخ می‌دهد.',
      explanationEn:
        'Even with r ≥ 3, neither support resists horizontal loads; parallel vertical reactions cannot satisfy ∑Fx = 0.',
    };
  }

  if (hasMiddleHinge && left === 'pin' && right === 'pin') {
    return {
      rLeft,
      rRight,
      reactionsCount,
      conditionEqCount,
      equilibriumEqCount,
      membersCount,
      jointsCount,
      ds: dsRaw,
      dkGeneral,
      status: 'unstable_geometric',
      diagnosisFa: 'ناپایدار لحظه‌ای (سه مفصل هم‌خط A-C-B)',
      diagnosisEn: 'Instantaneous Mechanism (Three Collinear Pins A-C-B)',
      explanationFa:
        'در یک تیر افقی مستقیم، قرار گرفتن دو مفصل تکیه‌گاهی و مفصل داخلی روی یک خط راست (بدون خیز قوس) در برابر بار قائم تغییرشکل لحظه‌ای ایجاد می‌کند.',
      explanationEn:
        'On a straight horizontal beam, three collinear pins (A, C, B) form an instantaneous mechanism against transverse load.',
    };
  }

  if (dsRaw === 0) {
    return {
      rLeft,
      rRight,
      reactionsCount,
      conditionEqCount,
      equilibriumEqCount,
      membersCount,
      jointsCount,
      ds: 0,
      dkGeneral,
      status: 'determinate_stable',
      diagnosisFa: 'پایدار و معین استاتیکی (Ds = 0)',
      diagnosisEn: 'Stable & Statically Determinate (Ds = 0)',
      explanationFa:
        'تمامی واکنش‌ها و نیروهای داخلی منحصراً با ۳ معادله تعادل استاتیکی (و معادله شرطی مفصل در صورت وجود) قابل محاسبه‌اند.',
      explanationEn:
        'All reactions and internal forces are uniquely solved using planar equilibrium (plus the internal hinge condition equation if present).',
    };
  }

  return {
    rLeft,
    rRight,
    reactionsCount,
    conditionEqCount,
    equilibriumEqCount,
    membersCount,
    jointsCount,
    ds: dsRaw,
    dkGeneral,
    status: 'indeterminate_stable',
    diagnosisFa: `پایدار و نامعین استاتیکی از درجه ${dsRaw} (Ds = ${dsRaw})`,
    diagnosisEn: `Stable & Statically Indeterminate (Ds = ${dsRaw})`,
    explanationFa: `تعداد ${dsRaw} نیروی اضافی بیش از معادلات تعادل وجود دارد؛ برای تحلیل به سازگاری تغییرشکل (روش نیرو یا سختی) نیاز است.`,
    explanationEn: `There are ${dsRaw} redundant force(s) beyond static equilibrium, requiring deformation compatibility (Force or Stiffness method).`,
  };
}

export function solveBeamFbdReactions(
  supportCase: 'simply_supported' | 'cantilever',
  spanRaw: number,
  loadPRaw: number,
  posXRaw: number,
  udlWRaw: number
): BeamFbdResult {
  if (
    !Number.isFinite(spanRaw) ||
    !Number.isFinite(loadPRaw) ||
    !Number.isFinite(posXRaw) ||
    !Number.isFinite(udlWRaw) ||
    spanRaw <= 0.5
  ) {
    return {
      valid: false,
      errorFa: 'طول دهانه باید عددی بزرگ‌تر از ۰.۵ متر و تمام ورودی‌ها معتبر باشند.',
      errorEn: 'Span length must exceed 0.5 m and all inputs must be finite numbers.',
      span_m: 6,
      loadP_kN: 0,
      posX_m: 0,
      udlW_kNm: 0,
      rAy_kN: 0,
      rAx_kN: 0,
      mA_kNm: 0,
      rBy_kN: 0,
      maxMoment_kNm: 0,
      maxShear_kN: 0,
      sumFyCheck: 0,
      sumMaCheck: 0,
    };
  }

  const L = Math.min(24, Math.max(1, spanRaw));
  const P = Math.max(0, Math.min(500, loadPRaw));
  const w = Math.max(0, Math.min(100, udlWRaw));
  const x = Math.max(0, Math.min(L, posXRaw));
  const totalLoad = P + w * L;

  if (supportCase === 'cantilever') {
    const rAy = totalLoad;
    const mA = -(P * x + (w * L * L) / 2); // Reaction moment CCW positive -> resists CW load moment
    const rBy = 0;
    const sumFyCheck = rAy - totalLoad;
    const sumMaCheck = mA + P * x + (w * L * L) / 2;
    return {
      valid: true,
      span_m: L,
      loadP_kN: P,
      posX_m: x,
      udlW_kNm: w,
      rAy_kN: rAy,
      rAx_kN: 0,
      mA_kNm: Math.abs(mA),
      rBy_kN: rBy,
      maxMoment_kNm: Math.abs(mA),
      maxShear_kN: rAy,
      sumFyCheck,
      sumMaCheck,
    };
  }

  const rBy = (P * x + (w * L * L) / 2) / L;
  const rAy = totalLoad - rBy;
  const sumFyCheck = rAy + rBy - totalLoad;
  const sumMaCheck = rBy * L - P * x - (w * L * L) / 2;

  // Compute exact max moment across span (at x = a or at zero-shear crossing)
  let maxM = 0;
  const samples = 60;
  for (let i = 0; i <= samples; i++) {
    const s = (i / samples) * L;
    let m = rAy * s - 0.5 * w * s * s;
    if (s > x) m -= P * (s - x);
    if (Math.abs(m) > maxM) maxM = Math.abs(m);
  }

  return {
    valid: true,
    span_m: L,
    loadP_kN: P,
    posX_m: x,
    udlW_kNm: w,
    rAy_kN: rAy,
    rAx_kN: 0,
    mA_kNm: 0,
    rBy_kN: rBy,
    maxMoment_kNm: maxM,
    maxShear_kN: Math.max(Math.abs(rAy), Math.abs(rBy)),
    sumFyCheck,
    sumMaCheck,
  };
}

interface StructuralIntroSandboxProps {
  langMode: LangMode;
}

export const StructuralIntroSandbox: React.FC<StructuralIntroSandboxProps> = ({ langMode }) => {
  const uid = useId().replace(/:/g, '');
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [activeTab, setActiveTab] = useState<'supports_dof' | 'beam_fbd'>('supports_dof');

  // Lab 1 State: Supports & DOF
  const [leftSupport, setLeftSupport] = useState<SupportKind2D>('pin');
  const [rightSupport, setRightSupport] = useState<SupportKind2D>('roller');
  const [hasMiddleHinge, setHasMiddleHinge] = useState<boolean>(false);

  // Lab 2 State: Equilibrium & FBD Reactions
  const [beamCase, setBeamCase] = useState<'simply_supported' | 'cantilever'>('simply_supported');
  const [spanM, setSpanM] = useState<number>(6);
  const [loadPKN, setLoadPKN] = useState<number>(24);
  const [posXM, setPosXM] = useState<number>(2);
  const [udlWKNm, setUdlWKNm] = useState<number>(4);

  const clampedPosX = Math.min(spanM, posXM);

  const supportAnalysis = useMemo(
    () => analyzeSupportDofScenario(leftSupport, rightSupport, hasMiddleHinge),
    [leftSupport, rightSupport, hasMiddleHinge]
  );

  const fbdResult = useMemo(
    () => solveBeamFbdReactions(beamCase, spanM, loadPKN, clampedPosX, udlWKNm),
    [beamCase, spanM, loadPKN, clampedPosX, udlWKNm]
  );

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const resetAll = () => {
    setLeftSupport('pin');
    setRightSupport('roller');
    setHasMiddleHinge(false);
    setBeamCase('simply_supported');
    setSpanM(6);
    setLoadPKN(24);
    setPosXM(2);
    setUdlWKNm(4);
  };

  const renderSupportSvg = (kind: SupportKind2D, xPx: number, isRight: boolean) => {
    if (kind === 'fixed') {
      return (
        <g>
          <rect x={isRight ? xPx : xPx - 10} y="74" width="10" height="44" fill="#334155" />
          <line x1={isRight ? xPx + 10 : xPx - 10} y1="74" x2={isRight ? xPx + 10 : xPx - 10} y2="118" stroke="#64748b" strokeWidth="2" />
        </g>
      );
    }
    if (kind === 'pin') {
      return (
        <g>
          <polygon points={`${xPx},96 ${xPx - 10},114 ${xPx + 10},114`} fill="#0f766e" />
          <line x1={xPx - 14} y1="116" x2={xPx + 14} y2="116" stroke="#64748b" strokeWidth="2" />
        </g>
      );
    }
    if (kind === 'roller') {
      return (
        <g>
          <circle cx={xPx} cy="105" r="7.5" fill="#0284c7" />
          <line x1={xPx - 14} y1="115" x2={xPx + 14} y2="115" stroke="#64748b" strokeWidth="2" />
        </g>
      );
    }
    return (
      <text x={xPx} y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#94a3b8">
        {uiLang === 'fa' ? 'آزاد' : 'Free'}
      </text>
    );
  };

  const isStable = supportAnalysis.status === 'determinate_stable' || supportAnalysis.status === 'indeterminate_stable';
  const arrTeal = `sbTeal_${uid}`;
  const arrRed = `sbRed_${uid}`;
  const xRatio = spanM > 0 ? clampedPosX / spanM : 0.5;
  const loadPx = 56 + xRatio * 320;

  return (
    <section
      aria-label={t('آزمایشگاه تعاملی مبانی تحلیل سازه', 'Interactive Structural Foundations Lab')}
      className="bg-white dark:bg-[#122333] border border-sky-200 dark:border-sky-900/60 rounded-2xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            <SlidersHorizontal className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>
              {t(
                'آزمایشگاه تعاملی پایه (تغییر تکیه‌گاه و درجات آزادی + تعادل و واکنش FBD)',
                'Foundations Interactive Lab (Supports/DOFs + FBD Equilibrium)'
              )}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {t(
              'پارامترها را تغییر دهید؛ محاسبات تعادل، درجه نامعینی و نمودار مهندسی به‌صورت آنی و واقعی به‌روزرسانی می‌شوند.',
              'Adjust supports, hinges, and loads to inspect exact equilibrium reactions, DOFs, and geometric stability live.'
            )}
          </p>
        </div>
        <button
 type="button"
 onClick={resetAll}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-200 hover:border-teal-600 cursor-pointer whitespace-nowrap shrink-0"
 >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{uiLang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
        </button>
      </div>

      {/* Sub-lab selector */}
      <div className="flex flex-wrap gap-2">
        <button
 type="button"
 onClick={() => setActiveTab('supports_dof')}
 className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 activeTab === 'supports_dof'
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-600'
 }`}
 >
          {uiLang === 'fa' ? 'آزمایشگاه ۱: تکیه‌گاه‌ها، DOF و پایداری' : 'Lab 1: Supports, DOFs & Stability'}
        </button>
        <button
 type="button"
 onClick={() => setActiveTab('beam_fbd')}
 className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 activeTab === 'beam_fbd'
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-600'
 }`}
 >
          {uiLang === 'fa' ? 'آزمایشگاه ۲: جابه‌جایی بار و واکنش‌های FBD' : 'Lab 2: Load Position & FBD Reactions'}
        </button>
      </div>

      {activeTab === 'supports_dof' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                {uiLang === 'fa' ? 'تکیه‌گاه چپ (نقطه A)' : 'Left Support (Point A)'}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(['fixed', 'pin', 'roller', 'free'] as SupportKind2D[]).map((kind) => (
                  <button
 key={kind}
 type="button"
 onClick={() => setLeftSupport(kind)}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
 leftSupport === kind
 ? 'bg-sky-600 border-sky-600 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                    {kind === 'fixed'
                      ? uiLang === 'fa' ? 'گیردار (۳)' : 'Fixed (3)'
                      : kind === 'pin'
                      ? uiLang === 'fa' ? 'مفصلی (۲)' : 'Pin (2)'
                      : kind === 'roller'
                      ? uiLang === 'fa' ? 'غلتکی (۱)' : 'Roller (1)'
                      : uiLang === 'fa' ? 'آزاد (۰)' : 'Free (0)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                {uiLang === 'fa' ? 'تکیه‌گاه راست (نقطه B)' : 'Right Support (Point B)'}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(['fixed', 'pin', 'roller', 'free'] as SupportKind2D[]).map((kind) => (
                  <button
 key={kind}
 type="button"
 onClick={() => setRightSupport(kind)}
 className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
 rightSupport === kind
 ? 'bg-sky-600 border-sky-600 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                    {kind === 'fixed'
                      ? uiLang === 'fa' ? 'گیردار (۳)' : 'Fixed (3)'
                      : kind === 'pin'
                      ? uiLang === 'fa' ? 'مفصلی (۲)' : 'Pin (2)'
                      : kind === 'roller'
                      ? uiLang === 'fa' ? 'غلتکی (۱)' : 'Roller (1)'
                      : uiLang === 'fa' ? 'آزاد (۰)' : 'Free (0)'}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
              <span>{uiLang === 'fa' ? 'افزودن مفصل داخلی در وسط دهانه (C: c = 1)' : 'Insert Internal Hinge at Midspan (C: c = 1)'}</span>
              <input
                type="checkbox"
                checked={hasMiddleHinge}
                onChange={(e) => setHasMiddleHinge(e.target.checked)}
                className="w-4 h-4 accent-teal-700"
              />
            </label>

            {/* Preset quick scenarios */}
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <button
 type="button"
 onClick={() => { setLeftSupport('pin'); setRightSupport('roller'); setHasMiddleHinge(false); }}
 className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
 >
                {uiLang === 'fa' ? 'تیر ساده' : 'Simple Beam'}
              </button>
              <button
 type="button"
 onClick={() => { setLeftSupport('fixed'); setRightSupport('roller'); setHasMiddleHinge(true); }}
 className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
 >
                {uiLang === 'fa' ? 'تیر گربر (معین)' : 'Gerber Beam'}
              </button>
              <button
 type="button"
 onClick={() => { setLeftSupport('roller'); setRightSupport('roller'); setHasMiddleHinge(false); }}
 className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 hover:border-rose-500 cursor-pointer"
 >
                {uiLang === 'fa' ? '۲ غلتک (ناپایدار)' : '2 Rollers (Unstable)'}
              </button>
              <button
 type="button"
 onClick={() => { setLeftSupport('fixed'); setRightSupport('fixed'); setHasMiddleHinge(false); }}
 className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 hover:border-sky-600 cursor-pointer"
 >
                {uiLang === 'fa' ? 'دوسرگیردار (Ds=3)' : 'Fixed-Fixed (Ds=3)'}
              </button>
            </div>
          </div>

          {/* Computed Diagram & Diagnostic */}
          <div className="lg:col-span-7 space-y-3.5">
            <svg viewBox="0 0 430 170" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
              <text x="16" y="22" fontSize="10.5" fontWeight="700" fill={isStable ? '#0f766e' : '#e11d48'}>
                {uiLang === 'fa' ? supportAnalysis.diagnosisFa : supportAnalysis.diagnosisEn}
              </text>
              {/* Beam */}
              {!hasMiddleHinge ? (
                <line x1="65" y1="96" x2="365" y2="96" stroke={isStable ? '#334155' : '#e11d48'} strokeWidth="4.5" />
              ) : (
                <>
                  <line x1="65" y1="96" x2="210" y2="96" stroke={isStable ? '#334155' : '#e11d48'} strokeWidth="4.5" />
                  <line x1="220" y1="96" x2="365" y2="96" stroke={isStable ? '#334155' : '#e11d48'} strokeWidth="4.5" />
                  <circle cx="215" cy="96" r="5.5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.2" />
                  <text x="215" y="80" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e11d48">Hinge C (c=1)</text>
                </>
              )}
              {renderSupportSvg(leftSupport, 65, false)}
              {renderSupportSvg(rightSupport, 365, true)}
              <text x="65" y="64" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f766e">A (r={supportAnalysis.rLeft})</text>
              <text x="365" y="64" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0284c7">B (r={supportAnalysis.rRight})</text>
              <text x="16" y="152" fontSize="9.5" fontWeight="600" fill="#64748b">
                {`m=${supportAnalysis.membersCount}, j=${supportAnalysis.jointsCount}, r=${supportAnalysis.reactionsCount}, c=${supportAnalysis.conditionEqCount} → Ds=${supportAnalysis.ds}, Dk=${supportAnalysis.dkGeneral}`}
              </text>
            </svg>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'واکنش‌ها (r)' : 'Reactions (r)'}</div>
                <div className="text-base font-bold font-mono-tabular text-slate-900 dark:text-white">{supportAnalysis.reactionsCount}</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'معادلات (3+c)' : 'Eqns (3+c)'}</div>
                <div className="text-base font-bold font-mono-tabular text-slate-900 dark:text-white">{3 + supportAnalysis.conditionEqCount}</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'نامعینی (Ds)' : 'Static (Ds)'}</div>
                <div className="text-base font-bold font-mono-tabular text-teal-700 dark:text-teal-400">{supportAnalysis.ds}</div>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'آزادی گره (Dk)' : 'Joint DOFs (Dk)'}</div>
                <div className="text-base font-bold font-mono-tabular text-sky-700 dark:text-sky-400">{supportAnalysis.dkGeneral}</div>
              </div>
            </div>

            <div
              className={`rounded-xl border p-3.5 text-xs leading-relaxed flex items-start gap-2.5 ${
                isStable
                  ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/25 text-emerald-950 dark:text-emerald-200'
                  : 'border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/25 text-rose-950 dark:text-rose-200'
              }`}
            >
              {isStable ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="font-bold">{uiLang === 'fa' ? supportAnalysis.diagnosisFa : supportAnalysis.diagnosisEn}</div>
                <div>{uiLang === 'fa' ? supportAnalysis.explanationFa : supportAnalysis.explanationEn}</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
 type="button"
 onClick={() => setBeamCase('simply_supported')}
 className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
 beamCase === 'simply_supported'
 ? 'bg-sky-600 border-sky-600 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                {uiLang === 'fa' ? 'تیر ساده (مفصل + غلتک)' : 'Simple Beam (Pin + Roller)'}
              </button>
              <button
 type="button"
 onClick={() => setBeamCase('cantilever')}
 className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
 beamCase === 'cantilever'
 ? 'bg-sky-600 border-sky-600 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                {uiLang === 'fa' ? 'تیر طره (گیردار در A)' : 'Cantilever (Fixed at A)'}
              </button>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{uiLang === 'fa' ? 'طول دهانه L (m)' : 'Span L (m)'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">{spanM.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                step={0.5}
                value={spanM}
                onChange={(e) => setSpanM(Number(e.target.value))}
                className="w-full accent-teal-700"
              />

              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{uiLang === 'fa' ? 'بار متمرکز P (kN)' : 'Point Load P (kN)'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">{loadPKN.toFixed(0)} kN</span>
              </div>
              <input
                type="range"
                min={0}
                max={120}
                step={2}
                value={loadPKN}
                onChange={(e) => setLoadPKN(Number(e.target.value))}
                className="w-full accent-rose-600"
              />

              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{uiLang === 'fa' ? 'فاصله بار از x_A (m)' : 'Load Position x (m)'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{clampedPosX.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={0}
                max={spanM}
                step={0.25}
                value={clampedPosX}
                onChange={(e) => setPosXM(Number(e.target.value))}
                className="w-full accent-sky-600"
              />

              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">{uiLang === 'fa' ? 'بار گسترده یکنواخت w (kN/m)' : 'Uniform Load w (kN/m)'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400">{udlWKNm.toFixed(1)} kN/m</span>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                step={1}
                value={udlWKNm}
                onChange={(e) => setUdlWKNm(Number(e.target.value))}
                className="w-full accent-amber-600"
              />
            </div>
          </div>

          {/* Live FBD SVG + Numeric Equilibrium Check */}
          <div className="lg:col-span-7 space-y-3.5">
            {!fbdResult.valid ? (
              <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{uiLang === 'fa' ? fbdResult.errorFa : fbdResult.errorEn}</span>
              </div>
            ) : (
              <>
                <svg viewBox="0 0 430 195" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
                  <defs>
                    <marker id={arrTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
                    </marker>
                    <marker id={arrRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
                    </marker>
                  </defs>

                  <text x="16" y="20" fontSize="10.5" fontWeight="700" fill="#0f766e">
                    {uiLang === 'fa' ? 'نمودار جسم آزاد (FBD) محاسبه‌شده و واکنش‌های تعادل' : 'Computed Free-Body Diagram (FBD) & Equilibrium Reactions'}
                  </text>

                  {/* UDL indicator */}
                  {udlWKNm > 0 && (
                    <>
                      <rect x="56" y="64" width="320" height="22" fill="#F2F8FF" fillOpacity="0.65" stroke="#007AFF" strokeWidth="1.2" />
                      {[80, 128, 176, 224, 272, 320, 356].map((ax) => (
                        <line key={ax} x1={ax} y1="64" x2={ax} y2="85" stroke="#007AFF" strokeWidth="1.5" markerEnd={`url(#${arrRed})`} />
                      ))}
                      <text x="216" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0066D6">
                        w = {udlWKNm.toFixed(1)} kN/m
                      </text>
                    </>
                  )}

                  {/* Point load P */}
                  {loadPKN > 0 && (
                    <>
                      <line x1={loadPx} y1="36" x2={loadPx} y2="86" stroke="#e11d48" strokeWidth="2.4" markerEnd={`url(#${arrRed})`} />
                      <text x={loadPx} y="31" textAnchor="middle" fontSize="10" fontWeight="700" fill="#e11d48">
                        P={loadPKN.toFixed(0)}kN @ x={clampedPosX.toFixed(1)}m
                      </text>
                    </>
                  )}

                  {/* Beam bar */}
                  <line x1="56" y1="90" x2="376" y2="90" stroke="#334155" strokeWidth="5" />
                  {beamCase === 'cantilever' && <rect x="46" y="68" width="10" height="44" fill="#334155" />}

                  {/* Reaction arrows */}
                  <line x1="56" y1="145" x2="56" y2="96" stroke="#0f766e" strokeWidth="2.4" markerEnd={`url(#${arrTeal})`} />
                  <text x="64" y="143" fontSize="10" fontWeight="700" fill="#0f766e">
                    RA = {fbdResult.rAy_kN.toFixed(2)} kN
                  </text>

                  {beamCase === 'simply_supported' ? (
                    <>
                      <line x1="376" y1="145" x2="376" y2="96" stroke="#0f766e" strokeWidth="2.4" markerEnd={`url(#${arrTeal})`} />
                      <text x="372" y="143" textAnchor="end" fontSize="10" fontWeight="700" fill="#0f766e">
                        RB = {fbdResult.rBy_kN.toFixed(2)} kN
                      </text>
                    </>
                  ) : (
                    <>
                      <path d="M 38 72 A 16 16 0 1 0 38 108" fill="none" stroke="#0284c7" strokeWidth="2" markerEnd={`url(#${arrTeal})`} />
                      <text x="16" y="128" fontSize="10" fontWeight="700" fill="#0284c7">
                        MA = {fbdResult.mA_kNm.toFixed(2)} kN·m
                      </text>
                    </>
                  )}

                  <text x="216" y="178" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">
                    {`L = ${fbdResult.span_m.toFixed(1)} m  |  ΣFy = ${fbdResult.sumFyCheck.toFixed(3)} kN  |  ΣMA = ${fbdResult.sumMaCheck.toFixed(3)} kN·m`}
                  </text>
                </svg>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">R_Ay</div>
                    <div dir="ltr" className="text-sm font-bold font-mono-tabular text-teal-700 dark:text-teal-400">
                      {fbdResult.rAy_kN.toFixed(2)} kN
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {beamCase === 'cantilever' ? 'M_A' : 'R_By'}
                    </div>
                    <div dir="ltr" className="text-sm font-bold font-mono-tabular text-sky-700 dark:text-sky-400">
                      {beamCase === 'cantilever'
                        ? `${fbdResult.mA_kNm.toFixed(2)} kN·m`
                        : `${fbdResult.rBy_kN.toFixed(2)} kN`}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">V_max</div>
                    <div dir="ltr" className="text-sm font-bold font-mono-tabular text-rose-700 dark:text-rose-400">
                      {fbdResult.maxShear_kN.toFixed(2)} kN
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">M_max</div>
                    <div dir="ltr" className="text-sm font-bold font-mono-tabular text-amber-700 dark:text-amber-400">
                      {fbdResult.maxMoment_kNm.toFixed(2)} kN·m
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2.5">
        {t(
          'یادآوری آموزشی: این شبیه‌ساز محاسبات استاتیکی را بدون ساده‌سازی صوری انجام می‌دهد؛ ابزار آموزشی جایگزین کنترل مهندس محاسب و آیین‌نامه اجرایی نیست.',
          'Educational simulator using exact planar statics; not a substitute for professional design verification.'
        )}
      </p>
    </section>
  );
};
