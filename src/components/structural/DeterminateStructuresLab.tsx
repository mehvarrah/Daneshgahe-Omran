import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Compass,
  Minus,
  RotateCcw,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText } from '../lesson/TextbookMath';
import {
  solveDeterminateBeamNVM,
  solveDeterminateFrameArch,
  solveDeterminateTruss2D,
  type DeterminateBeamKind,
  type TrussPresetId,
} from '../../lib/structural/determinate_structures_engine';

export type DeterminateLabTab = 'beam_nvm' | 'truss_2d' | 'frame_arch';

interface DeterminateStructuresLabProps {
  langMode: LangMode;
  defaultTab?: DeterminateLabTab;
}

function normalizeDigits(raw: string): number {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  let out = raw.trim().replace(/،/g, ',').replace(/٫/g, '.').replace(/−/g, '-');
  for (let i = 0; i < 10; i++) {
    out = out.replace(new RegExp(persian[i], 'g'), String(i));
    out = out.replace(new RegExp(arabic[i], 'g'), String(i));
  }
  const num = Number(out);
  return num;
}

export const DeterminateStructuresLab: React.FC<DeterminateStructuresLabProps> = ({
  langMode,
  defaultTab = 'beam_nvm',
}) => {
  const uid = useId().replace(/:/g, '');
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [activeTab, setActiveTab] = useState<DeterminateLabTab>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // ---------------- Tab 1: Beam N-V-M & Elastic Curve ----------------
  const [beamKind, setBeamKind] = useState<DeterminateBeamKind>('simple');
  const [beamL, setBeamL] = useState<number>(8);
  const [beamP, setBeamP] = useState<number>(40);
  const [beamA, setBeamA] = useState<number>(4);
  const [beamW, setBeamW] = useState<number>(6);
  const [beamM0, setBeamM0] = useState<number>(0);
  const [beamEI, setBeamEI] = useState<number>(12000);

  // Interactive SFD/BMD step-builder mini-quiz state
  const [quizRaInput, setQuizRaInput] = useState<string>('');
  const [quizVmaxInput, setQuizVmaxInput] = useState<string>('');
  const [quizMmaxInput, setQuizMmaxInput] = useState<string>('');
  const [quizChecked, setQuizChecked] = useState<boolean>(false);
  const [quizRevealed, setQuizRevealed] = useState<boolean>(false);

  // ---------------- Tab 2: Truss 2D ----------------
  const [trussPreset, setTrussPreset] = useState<TrussPresetId>('pratt_3bay');
  const [trussBay, setTrussBay] = useState<number>(3);
  const [trussHeight, setTrussHeight] = useState<number>(3);
  const [trussP1, setTrussP1] = useState<number>(40);
  const [trussP2, setTrussP2] = useState<number>(0);
  const [selectedTrussBarId, setSelectedTrussBarId] = useState<number>(0);

  // ---------------- Tab 3: Frame & Arch ----------------
  const [frameArchKind, setFrameArchKind] = useState<'three_hinged_frame' | 'three_hinged_arch'>(
    'three_hinged_frame'
  );
  const [faSpan, setFaSpan] = useState<number>(12);
  const [faHeight, setFaHeight] = useState<number>(4.5);
  const [faP, setFaP] = useState<number>(40);
  const [faSecondLoad, setFaSecondLoad] = useState<number>(20);
  const [selectedFaMemberId, setSelectedFaMemberId] = useState<string>('left_col');

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const clampedBeamA = Math.max(0.4, Math.min(beamL - 0.4, beamA));

  const beamRes = useMemo(
    () => solveDeterminateBeamNVM(beamKind, beamL, beamP, clampedBeamA, beamW, beamM0, beamEI),
    [beamKind, beamL, beamP, clampedBeamA, beamW, beamM0, beamEI]
  );

  const trussRes = useMemo(
    () => solveDeterminateTruss2D(trussPreset, trussBay, trussHeight, trussP1, trussP2),
    [trussPreset, trussBay, trussHeight, trussP1, trussP2]
  );

  const frameArchRes = useMemo(
    () => solveDeterminateFrameArch(frameArchKind, faSpan, faHeight, faP, faSecondLoad),
    [frameArchKind, faSpan, faHeight, faP, faSecondLoad]
  );

  const activeTrussBar =
    trussRes.members.find((m) => m.id === selectedTrussBarId) ?? trussRes.members[0];

  const activeFaMember =
    frameArchRes.members.find((m) => m.id === selectedFaMemberId) ?? frameArchRes.members[0];

  const resetAll = () => {
    setBeamKind('simple');
    setBeamL(8);
    setBeamP(40);
    setBeamA(4);
    setBeamW(6);
    setBeamM0(0);
    setBeamEI(12000);
    setQuizRaInput('');
    setQuizVmaxInput('');
    setQuizMmaxInput('');
    setQuizChecked(false);
    setQuizRevealed(false);

    setTrussPreset('pratt_3bay');
    setTrussBay(3);
    setTrussHeight(3);
    setTrussP1(40);
    setTrussP2(0);
    setSelectedTrussBarId(0);

    setFrameArchKind('three_hinged_frame');
    setFaSpan(12);
    setFaHeight(4.5);
    setFaP(40);
    setFaSecondLoad(20);
    setSelectedFaMemberId('left_col');
  };

  // Beam Quiz evaluation against live computed solver values
  const targetMpeak = Math.max(Math.abs(beamRes.maxPosMoment_kNm), Math.abs(beamRes.minNegMoment_kNm));
  const checkTol = (inputStr: string, expected: number) => {
    const val = normalizeDigits(inputStr);
    if (!Number.isFinite(val) || inputStr.trim() === '') return { filled: false, ok: false, val: NaN };
    const tol = Math.max(0.25, Math.abs(expected) * 0.03);
    return { filled: true, ok: Math.abs(val - expected) <= tol, val };
  };
  const raEval = checkTol(quizRaInput, beamRes.rAy_kN);
  const vmaxEval = checkTol(quizVmaxInput, beamRes.maxAbsShear_kN);
  const mmaxEval = checkTol(quizMmaxInput, targetMpeak);

  // SVG coordinate builders for Beam N-V-M
  const xLeft = 58;
  const xRight = 498;
  const beamWidthPx = xRight - xLeft;
  const mapX = (x_m: number) => xLeft + (x_m / Math.max(1, beamRes.span_m)) * beamWidthPx;

  const vZeroY = 166;
  const vMaxScale = Math.max(10, beamRes.maxAbsShear_kN * 1.15);
  const mapVy = (v: number) => vZeroY - (v / vMaxScale) * 38;

  const mZeroY = 272;
  const mMaxScale = Math.max(10, targetMpeak * 1.15);
  // Structural sagging convention: +M (bottom tension) plotted downward, -M upward
  const mapMy = (m: number) => mZeroY + (m / mMaxScale) * 40;

  const dZeroY = 382;
  const dMaxScale = Math.max(0.2, beamRes.maxAbsDeflection_mm * 1.15);
  // Upward beam coordinates: negative y_mm means downward deflection -> plot below baseline (+pixel Y)
  const mapDy = (yMm: number) => dZeroY - (yMm / dMaxScale) * 34;

  const shearPolyPoints = useMemo(() => {
    if (!beamRes.valid || beamRes.points.length === 0) return '';
    const pts = beamRes.points.map((p) => `${mapX(p.x_m).toFixed(1)},${mapVy(p.v_kN).toFixed(1)}`);
    return `${xLeft},${vZeroY} ${pts.join(' ')} ${xRight},${vZeroY}`;
  }, [beamRes]);

  const momentPolyPoints = useMemo(() => {
    if (!beamRes.valid || beamRes.points.length === 0) return '';
    const pts = beamRes.points.map((p) => `${mapX(p.x_m).toFixed(1)},${mapMy(p.m_kNm).toFixed(1)}`);
    return `${xLeft},${mZeroY} ${pts.join(' ')} ${xRight},${mZeroY}`;
  }, [beamRes]);

  const deflPathPoints = useMemo(() => {
    if (!beamRes.valid || beamRes.points.length === 0) return '';
    return beamRes.points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mapX(p.x_m).toFixed(1)} ${mapDy(p.y_mm).toFixed(1)}`)
      .join(' ');
  }, [beamRes]);

  const arrRed = `detRed_${uid}`;
  const arrTeal = `detTeal_${uid}`;
  const arrSky = `detSky_${uid}`;

  // Truss SVG mapping
  const trussCoords = useMemo(() => {
    if (trussRes.joints.length === 0) return { mapTX: (x: number) => x, mapTY: (y: number) => y };
    const maxX = Math.max(...trussRes.joints.map((j) => j.x_m), 1);
    const maxY = Math.max(...trussRes.joints.map((j) => j.y_m), 1);
    const plotW = 400;
    const plotH = 140;
    const scale = Math.min(plotW / maxX, plotH / maxY);
    const offsetX = 70 + (plotW - maxX * scale) / 2;
    const baseY = 205;
    return {
      mapTX: (x: number) => offsetX + x * scale,
      mapTY: (y: number) => baseY - y * scale,
    };
  }, [trussRes]);

  return (
    <section
      aria-label={t('آزمایشگاه جامع تحلیل سازه‌های معین', 'Interactive Determinate Structures Lab')}
      className="bg-white dark:bg-[#122333] border border-sky-200 dark:border-sky-900/60 rounded-2xl p-5 sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            <SlidersHorizontal className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>
              {t(
                'آزمایشگاه محاسباتی سازه‌های معین (نمودار N-V-M، خیز، خرپا و قاب/قوس سه‌مفصلی)',
                'Determinate Structures Computational Lab (N-V-M, Deflection, 2D Truss & 3-Hinged Frame/Arch)'
              )}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {t(
              'تمامی مقادیر، نمودارها و خط تغییرشکل مستقیماً از حل‌گرهای استاتیکی و انتگرال‌گیری عددی واقعی محاسبه می‌شوند.',
              'All reactions, SFD/BMD curves, deflections, and axial bar forces come live from exact equilibrium & curvature integration.'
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

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
 type="button"
 onClick={() => setActiveTab('beam_nvm')}
 className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 activeTab === 'beam_nvm'
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-600'
 }`}
 >
          {uiLang === 'fa' ? 'آزمایشگاه ۳–۵: تیر معین، برش/لنگر و خیز' : 'Labs 3–5: Beams, N-V-M & Elastic Curve'}
        </button>
        <button
 type="button"
 onClick={() => setActiveTab('truss_2d')}
 className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 activeTab === 'truss_2d'
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-600'
 }`}
 >
          {uiLang === 'fa' ? 'آزمایشگاه ۶: خرپای دوبعدی (گره، مقطع، عضو صفر)' : 'Lab 6: 2D Truss (Joints, Ritter & Zero-Force)'}
        </button>
        <button
 type="button"
 onClick={() => setActiveTab('frame_arch')}
 className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
 activeTab === 'frame_arch'
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-600'
 }`}
 >
          {uiLang === 'fa' ? 'آزمایشگاه قاب و قوس سه‌مفصلی' : 'Lab: 3-Hinged Frame & Parabolic Arch'}
        </button>
      </div>

      {/* TAB 1: DETERMINATE BEAM N-V-M & DEFLECTION */}
      {activeTab === 'beam_nvm' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Controls */}
            <div className="lg:col-span-4 space-y-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2">
                <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                  {uiLang === 'fa' ? 'مدل سازه‌ای معین' : 'Determinate Beam Model'}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['simple', 'تیر ساده', 'Simple'],
                      ['cantilever', 'تیر طره', 'Cantilever'],
                      ['gerber', 'تیر گربر', 'Gerber'],
                    ] as const
                  ).map(([k, faLbl, enLbl]) => (
                    <button
 key={k}
 type="button"
 onClick={() => {
 setBeamKind(k);
 setQuizChecked(false);
 }}
 className={`px-2 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
 beamKind === k
 ? 'bg-sky-600 border-sky-600 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                      {uiLang === 'fa' ? faLbl : enLbl}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                  <button
 type="button"
 onClick={() => {
 setBeamKind('simple');
 setBeamL(8);
 setBeamP(40);
 setBeamA(4);
 setBeamW(6);
 setBeamM0(0);
 setQuizChecked(false);
 }}
 className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
 >
                    {uiLang === 'fa' ? 'متقارن P+w' : 'Symm. P+w'}
                  </button>
                  <button
 type="button"
 onClick={() => {
 setBeamKind('cantilever');
 setBeamL(4);
 setBeamP(25);
 setBeamA(3.8);
 setBeamW(5);
 setBeamM0(0);
 setQuizChecked(false);
 }}
 className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
 >
                    {uiLang === 'fa' ? 'طره با بار نوک' : 'Tip Cantilever'}
                  </button>
                  <button
 type="button"
 onClick={() => {
 setBeamKind('gerber');
 setBeamL(10);
 setBeamP(30);
 setBeamA(7.5);
 setBeamW(8);
 setBeamM0(0);
 setQuizChecked(false);
 }}
 className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
 >
                    {uiLang === 'fa' ? 'گربر ۲ دهانه' : 'Gerber 2-Span'}
                  </button>
                  <button
 type="button"
 onClick={() => {
 setBeamKind('simple');
 setBeamL(6);
 setBeamP(0);
 setBeamA(3);
 setBeamW(0);
 setBeamM0(36);
 setQuizChecked(false);
 }}
 className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
 >
                    {uiLang === 'fa' ? 'پرش کوپل M₀' : 'Couple Step M₀'}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? 'دهانه کل L (m)' : 'Total Span L (m)'}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                      {beamL.toFixed(1)} m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={16}
                    step={0.5}
                    value={beamL}
                    onChange={(e) => {
                      setBeamL(Number(e.target.value));
                      setQuizChecked(false);
                    }}
                    className="w-full accent-teal-700"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? 'بار متمرکز P (kN ↓)' : 'Point Load P (kN ↓)'}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">
                      {beamP.toFixed(0)} kN
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={120}
                    step={5}
                    value={beamP}
                    onChange={(e) => {
                      setBeamP(Number(e.target.value));
                      setQuizChecked(false);
                    }}
                    className="w-full accent-rose-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? 'محل بار متمرکز/کوپل a (m)' : 'Load/Couple Pos a (m)'}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">
                      {clampedBeamA.toFixed(2)} m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={Math.max(1, beamL - 0.5)}
                    step={0.25}
                    value={clampedBeamA}
                    onChange={(e) => {
                      setBeamA(Number(e.target.value));
                      setQuizChecked(false);
                    }}
                    className="w-full accent-sky-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? 'بار گسترده یکنواخت w (kN/m)' : 'UDL w (kN/m)'}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400">
                      {beamW.toFixed(1)} kN/m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    step={1}
                    value={beamW}
                    onChange={(e) => {
                      setBeamW(Number(e.target.value));
                      setQuizChecked(false);
                    }}
                    className="w-full accent-amber-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? 'کوپل ساعتگرد M₀ در x=a (kN·m)' : 'CW Couple M₀ at x=a (kN·m)'}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-violet-700 dark:text-violet-400">
                      {beamM0.toFixed(0)} kN·m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-80}
                    max={80}
                    step={4}
                    value={beamM0}
                    onChange={(e) => {
                      setBeamM0(Number(e.target.value));
                      setQuizChecked(false);
                    }}
                    className="w-full accent-violet-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? 'سختی خمشی EI (kN·m²)' : 'Flexural Rigidity EI (kN·m²)'}
                    </span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-slate-700 dark:text-slate-300">
                      {beamEI.toFixed(0)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4000}
                    max={40000}
                    step={2000}
                    value={beamEI}
                    onChange={(e) => setBeamEI(Number(e.target.value))}
                    className="w-full accent-slate-600"
                  />
                </div>
              </div>
            </div>

            {/* Aligned Computed 4-Panel SVG + Readouts */}
            <div className="lg:col-span-8 space-y-3.5">
              {!beamRes.valid ? (
                <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{uiLang === 'fa' ? beamRes.errorFa : beamRes.errorEn}</span>
                </div>
              ) : (
                <>
                  <svg
                    viewBox="0 0 560 440"
                    className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
                  >
                    <defs>
                      <marker id={arrRed} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
                      </marker>
                      <marker id={arrTeal} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
                      </marker>
                      <marker id={arrSky} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                        <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
                      </marker>
                    </defs>

                    <text x="16" y="20" fontSize="10.5" fontWeight="700" fill="#0f766e">
                      {uiLang === 'fa'
                        ? '۱) تیر و بارها | ۲) برش V(x) | ۳) لنگر M(x) (پایین +) | ۴) خط کشسان y(x)'
                        : '1) Loaded Beam | 2) Shear V(x) | 3) Moment M(x) (+Sagging Down) | 4) Elastic Deflection y(x)'}
                    </text>

                    {/* Guide line at x = a */}
                    <line
                      x1={mapX(beamRes.posA_m)}
                      y1="38"
                      x2={mapX(beamRes.posA_m)}
                      y2="412"
                      stroke="#cbd5e1"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                    {beamKind === 'gerber' && (
                      <line
                        x1={mapX(0.5 * beamRes.span_m)}
                        y1="56"
                        x2={mapX(0.5 * beamRes.span_m)}
                        y2="412"
                        stroke="#fda4af"
                        strokeWidth="1"
                        strokeDasharray="4 3"
                      />
                    )}

                    {/* Panel 1: Beam & Loads */}
                    {beamRes.udlW_kNm > 0 && (
                      <>
                        <rect
                          x={xLeft}
                          y="48"
                          width={beamWidthPx}
                          height="16"
                          fill="#F2F8FF"
                          fillOpacity="0.65"
                          stroke="#007AFF"
                          strokeWidth="1"
                        />
                        <text x={xLeft + 10} y="59" fontSize="8.8" fontWeight="700" fill="#0066D6">
                          w = {beamRes.udlW_kNm.toFixed(1)} kN/m
                        </text>
                      </>
                    )}
                    {Math.abs(beamRes.loadP_kN) > 0.1 && (
                      <>
                        <line
                          x1={mapX(beamRes.posA_m)}
                          y1="34"
                          x2={mapX(beamRes.posA_m)}
                          y2="63"
                          stroke="#e11d48"
                          strokeWidth="2.2"
                          markerEnd={`url(#${arrRed})`}
                        />
                        <text x={mapX(beamRes.posA_m) + 6} y="43" fontSize="9.2" fontWeight="700" fill="#e11d48">
                          P={beamRes.loadP_kN.toFixed(0)}kN
                        </text>
                      </>
                    )}
                    {Math.abs(beamRes.momentM0_kNm) > 0.1 && (
                      <text x={mapX(beamRes.posA_m) - 6} y="43" textAnchor="end" fontSize="9" fontWeight="700" fill="#7c3aed">
                        M₀={beamRes.momentM0_kNm.toFixed(0)}
                      </text>
                    )}

                    {/* Beam Bar */}
                    <line x1={xLeft} y1="68" x2={xRight} y2="68" stroke="#334155" strokeWidth="4.2" />
                    {/* Left Support */}
                    {beamKind === 'simple' ? (
                      <polygon points={`${xLeft},68 ${xLeft - 8},81 ${xLeft + 8},81`} fill="#0f766e" />
                    ) : (
                      <rect x={xLeft - 8} y="50" width="8" height="36" fill="#334155" />
                    )}
                    {/* Right Support & Gerber Hinge */}
                    {beamKind !== 'cantilever' && <circle cx={xRight} cy="75" r="5.5" fill="#0284c7" />}
                    {beamKind === 'gerber' && (
                      <circle cx={mapX(0.5 * beamRes.span_m)} cy="68" r="4.5" fill="#ffffff" stroke="#e11d48" strokeWidth="2" />
                    )}

                    <text x={xLeft} y="96" fontSize="9" fontWeight="700" fill="#0f766e">
                      RA={beamRes.rAy_kN.toFixed(1)}kN{beamKind !== 'simple' ? ` | MA=${beamRes.mA_kNm.toFixed(1)}` : ''}
                    </text>
                    {beamKind !== 'cantilever' && (
                      <text x={xRight} y="96" textAnchor="end" fontSize="9" fontWeight="700" fill="#0284c7">
                        RB={beamRes.rBy_kN.toFixed(1)}kN
                      </text>
                    )}

                    {/* Panel 2: SFD V(x) */}
                    <text x="14" y={vZeroY + 3} fontSize="9.5" fontWeight="700" fill="#0f766e">
                      V(x)
                    </text>
                    <line x1={xLeft} y1={vZeroY} x2={xRight} y2={vZeroY} stroke="#94a3b8" strokeWidth="1" />
                    <polygon points={shearPolyPoints} fill="#a7f3d0" fillOpacity="0.6" stroke="#0f766e" strokeWidth="1.7" />
                    <text x={xRight + 6} y={vZeroY - 12} fontSize="8.5" fontWeight="700" fill="#0f766e">
                      |V|max={beamRes.maxAbsShear_kN.toFixed(1)}
                    </text>

                    {/* Panel 3: BMD M(x) */}
                    <text x="14" y={mZeroY + 3} fontSize="9.5" fontWeight="700" fill="#0284c7">
                      M(x)
                    </text>
                    <line x1={xLeft} y1={mZeroY} x2={xRight} y2={mZeroY} stroke="#94a3b8" strokeWidth="1" />
                    <polygon points={momentPolyPoints} fill="#bae6fd" fillOpacity="0.65" stroke="#0284c7" strokeWidth="1.7" />
                    <text x={xRight + 6} y={mZeroY + 12} fontSize="8.5" fontWeight="700" fill="#0284c7">
                      +M:{beamRes.maxPosMoment_kNm.toFixed(1)}
                    </text>
                    <text x={xRight + 6} y={mZeroY - 12} fontSize="8.5" fontWeight="700" fill="#e11d48">
                      -M:{beamRes.minNegMoment_kNm.toFixed(1)}
                    </text>

                    {/* Panel 4: Elastic Deflected Shape y(x) */}
                    <text x="14" y={dZeroY + 3} fontSize="9.5" fontWeight="700" fill="#7c3aed">
                      y(x)
                    </text>
                    <line x1={xLeft} y1={dZeroY} x2={xRight} y2={dZeroY} stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 3" />
                    <path d={deflPathPoints} fill="none" stroke="#7c3aed" strokeWidth="2.4" />
                    <text x={xRight + 6} y={dZeroY + 14} fontSize="8.5" fontWeight="700" fill="#7c3aed">
                      |y|max={beamRes.maxAbsDeflection_mm.toFixed(2)}mm
                    </text>

                    <text x="278" y="431" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#64748b">
                      {`Residual Check: ΣFy = ${beamRes.sumFyResidual.toExponential(1)} kN | ΣMA = ${beamRes.sumMaResidual.toExponential(1)} kN·m`}
                    </text>
                  </svg>

                  {/* Summary Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">R_Ay</div>
                      <div dir="ltr" className="text-sm font-bold font-mono-tabular text-teal-700 dark:text-teal-400">
                        {beamRes.rAy_kN.toFixed(2)} kN
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {beamKind === 'simple' ? 'R_By' : beamKind === 'cantilever' ? 'M_A' : 'R_By / M_A'}
                      </div>
                      <div dir="ltr" className="text-sm font-bold font-mono-tabular text-sky-700 dark:text-sky-400">
                        {beamKind === 'cantilever'
                          ? `${beamRes.mA_kNm.toFixed(1)} kN·m`
                          : beamKind === 'simple'
                          ? `${beamRes.rBy_kN.toFixed(2)} kN`
                          : `${beamRes.rBy_kN.toFixed(1)} / ${beamRes.mA_kNm.toFixed(1)}`}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">|V|_max</div>
                      <div dir="ltr" className="text-sm font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">
                        {beamRes.maxAbsShear_kN.toFixed(2)} kN
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">+M / -M (kN·m)</div>
                      <div dir="ltr" className="text-sm font-bold font-mono-tabular text-amber-700 dark:text-amber-400">
                        {beamRes.maxPosMoment_kNm.toFixed(1)} / {beamRes.minNegMoment_kNm.toFixed(1)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-2.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">|y|_max</div>
                      <div dir="ltr" className="text-sm font-bold font-mono-tabular text-violet-700 dark:text-violet-400">
                        {beamRes.maxAbsDeflection_mm.toFixed(2)} mm
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Interactive Step-by-Step SFD/BMD Builder Check (Prompt §4 item #6) */}
          <div className="rounded-xl border border-teal-200 dark:border-teal-900/60 bg-teal-50/40 dark:bg-teal-950/20 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-900 dark:text-teal-200">
                <Target className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>
                  {t(
                    'آزمون گام‌به‌گام تشکیل نمودار برش و لنگر (برای مقادیر فعلی بالا محاسبه و ثبت کنید)',
                    'Step-by-Step SFD/BMD Completion Check (Compute for current beam parameters)'
                  )}
                </span>
              </div>
              <div className="flex gap-2">
                <button
 type="button"
 onClick={() => setQuizChecked(true)}
 className="px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
 >
                  {uiLang === 'fa' ? 'بررسی پاسخ' : 'Check Steps'}
                </button>
                <button
 type="button"
 onClick={() => setQuizRevealed((v) => !v)}
 className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-200 cursor-pointer"
 >
                  {quizRevealed
                    ? uiLang === 'fa' ? 'پنهان جواب' : 'Hide Answer'
                    : uiLang === 'fa' ? 'نمایش جواب دقیق' : 'Show Exact'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-3 space-y-1.5">
                <label className="block font-bold text-slate-800 dark:text-slate-200">
                  {uiLang === 'fa' ? 'گام ۱: واکنش قائم R_Ay (kN)' : 'Step 1: Left Reaction R_Ay (kN)'}
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  value={quizRaInput}
                  onChange={(e) => setQuizRaInput(e.target.value)}
                  placeholder="e.g. 44.0"
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] font-mono-tabular text-slate-900 dark:text-white"
                />
                {quizChecked && raEval.filled && (
                  <p className={`text-[11px] font-semibold flex items-start gap-1 ${raEval.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {raEval.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" /> : <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />}
                    <span>
                      {raEval.ok
                        ? uiLang === 'fa' ? 'صحیح است! تعادل تکیه‌گاهی درست بسته شد.' : 'Correct support reaction!'
                        : uiLang === 'fa'
                        ? 'دوباره بررسی کنید: لنگر کل را حول B (یا مفصل C در گربر) صفر قرار دهید.'
                        : 'Re-check moment equilibrium about B (or hinge C for Gerber).'}
                    </span>
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-3 space-y-1.5">
                <label className="block font-bold text-slate-800 dark:text-slate-200">
                  {uiLang === 'fa' ? 'گام ۲: بیشینه قدرمطلق برش |V|_max (kN)' : 'Step 2: Peak Shear |V|_max (kN)'}
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  value={quizVmaxInput}
                  onChange={(e) => setQuizVmaxInput(e.target.value)}
                  placeholder="e.g. 44.0"
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] font-mono-tabular text-slate-900 dark:text-white"
                />
                {quizChecked && vmaxEval.filled && (
                  <p className={`text-[11px] font-semibold flex items-start gap-1 ${vmaxEval.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {vmaxEval.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" /> : <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />}
                    <span>
                      {vmaxEval.ok
                        ? uiLang === 'fa' ? 'دقیق است! پرش و مقدار اکسترمم برش درست است.' : 'Exact peak shear magnitude!'
                        : uiLang === 'fa'
                        ? 'برش بیشینه در مجاورت تکیه‌گاه بزرگ‌تر رخ می‌دهد؛ پرش P را نیز لحاظ کنید.'
                        : 'Check shear right beside the larger reaction and across load P.'}
                    </span>
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-3 space-y-1.5">
                <label className="block font-bold text-slate-800 dark:text-slate-200">
                  {uiLang === 'fa' ? 'گام ۳: بیشینه قدرمطلق لنگر |M|_max (kN·m)' : 'Step 3: Peak Bending |M|_max (kN·m)'}
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  value={quizMmaxInput}
                  onChange={(e) => setQuizMmaxInput(e.target.value)}
                  placeholder="e.g. 128.0"
                  className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] font-mono-tabular text-slate-900 dark:text-white"
                />
                {quizChecked && mmaxEval.filled && (
                  <p className={`text-[11px] font-semibold flex items-start gap-1 ${mmaxEval.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {mmaxEval.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" /> : <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />}
                    <span>
                      {mmaxEval.ok
                        ? uiLang === 'fa' ? 'عالی! مساحت سطح زیر نمودار برش دقیقاً درست است.' : 'Accurate peak bending moment!'
                        : uiLang === 'fa'
                        ? 'بیشینه لنگر جایی است که برش صفر می‌شود (یا در ریشه گیردار / زیر کوپل).'
                        : 'Peak moment occurs where V=0 (or at fixed root / under couple M0).'}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {quizRevealed && (
              <div dir="ltr" className="text-xs font-mono-tabular rounded-lg bg-white dark:bg-[#122333] border border-teal-200 dark:border-teal-800 px-3 py-2 text-teal-800 dark:text-teal-300">
                R_Ay = {beamRes.rAy_kN.toFixed(2)} kN &nbsp;|&nbsp; |V|_max = {beamRes.maxAbsShear_kN.toFixed(2)} kN &nbsp;|&nbsp; |M|_max = {targetMpeak.toFixed(2)} kN·m
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: 2D DETERMINATE TRUSS */}
      {activeTab === 'truss_2d' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls */}
          <div className="lg:col-span-4 space-y-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2">
              <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                {uiLang === 'fa' ? 'انتخاب پیکربندی خرپای معین (m + r = 2j = 12)' : 'Determinate Truss Preset (m + r = 2j = 12)'}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
 type="button"
 onClick={() => {
 setTrussPreset('pratt_3bay');
 setSelectedTrussBarId(0);
 }}
 className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
 trussPreset === 'pratt_3bay'
 ? 'bg-sky-600 border-sky-600 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                  {uiLang === 'fa' ? 'خرپای پرت ۳-دهانه' : '3-Bay Pratt Truss'}
                </button>
                <button
 type="button"
 onClick={() => {
 setTrussPreset('howe_roof');
 setSelectedTrussBarId(7);
 }}
 className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
 trussPreset === 'howe_roof'
 ? 'bg-sky-600 border-sky-600 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                  {uiLang === 'fa' ? 'خرپای سقفی (اعضای صفر)' : 'Gable Roof (Zero-Force)'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {uiLang === 'fa' ? 'عرض هر پانل b (m)' : 'Bay Width b (m)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                    {trussBay.toFixed(1)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={6}
                  step={0.5}
                  value={trussBay}
                  onChange={(e) => setTrussBay(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {uiLang === 'fa' ? 'ارتفاع خرپا h (m)' : 'Truss Height h (m)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">
                    {trussHeight.toFixed(1)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={1.5}
                  max={5}
                  step={0.5}
                  value={trussHeight}
                  onChange={(e) => setTrussHeight(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {trussPreset === 'pratt_3bay'
                      ? uiLang === 'fa' ? 'بار قائم در گره B (P1)' : 'Vertical Load at B (P1)'
                      : uiLang === 'fa' ? 'بار قائم راس سقف E (P1)' : 'Apex Vertical Load E (P1)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">
                    {trussP1.toFixed(0)} kN
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={trussP1}
                  onChange={(e) => setTrussP1(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {trussPreset === 'pratt_3bay'
                      ? uiLang === 'fa' ? 'بار افقی باد در گره E (P2)' : 'Horizontal Load at E (P2)'
                      : uiLang === 'fa' ? 'بار گره میانی یال چپ D (P2)' : 'Rafter Load at D (P2)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400">
                    {trussP2.toFixed(0)} kN
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  step={5}
                  value={trussP2}
                  onChange={(e) => setTrussP2(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>

            {/* Quick Member Picker Buttons */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3 space-y-2">
              <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                {uiLang === 'fa' ? 'کلیک روی عضو (در شکل یا دکمه‌های زیر) برای بازرسی:' : 'Click any truss bar to inspect axial force:'}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {trussRes.members.map((m) => {
                  const isSel = activeTrussBar?.id === m.id;
                  const stateTag = m.state === 'tension' ? 'T' : m.state === 'compression' ? 'C' : '0';
                  return (
                    <button
 key={m.id}
 type="button"
 onClick={() => setSelectedTrussBarId(m.id)}
 className={`px-2 py-1.5 rounded-lg text-[11px] font-bold font-mono-tabular border cursor-pointer flex items-center justify-between ${
 isSel
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                      <span>{m.label}</span>
                      <span>{stateTag}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Truss Interactive SVG + Inspector */}
          <div className="lg:col-span-8 space-y-3.5">
            <svg
              viewBox="0 0 540 270"
              className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
            >
              <text x="16" y="20" fontSize="10.5" fontWeight="700" fill="#0f766e">
                {uiLang === 'fa'
                  ? 'کلیک روی هر عضو خرپا = نمایش نیروی محوری (T: کشش | C: فشار | 0: عضو صفر)'
                  : 'Click any member → exact axial force (T: Tension | C: Compression | 0: Zero-Force)'}
              </text>

              {/* Members */}
              {trussRes.members.map((m) => {
                const ju = trussRes.joints[m.startJoint];
                const jv = trussRes.joints[m.endJoint];
                const x1 = trussCoords.mapTX(ju.x_m);
                const y1 = trussCoords.mapTY(ju.y_m);
                const x2 = trussCoords.mapTX(jv.x_m);
                const y2 = trussCoords.mapTY(jv.y_m);
                const mx = 0.5 * (x1 + x2);
                const my = 0.5 * (y1 + y2);
                const isSel = activeTrussBar?.id === m.id;
                const strokeColor =
                  m.state === 'tension' ? '#0284c7' : m.state === 'compression' ? '#e11d48' : '#94a3b8';
                const stateCode = m.state === 'tension' ? 'T' : m.state === 'compression' ? 'C' : '0';
                return (
                  <g
                    key={m.id}
                    onClick={() => setSelectedTrussBarId(m.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    {isSel && (
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64B5FF" strokeWidth="9" strokeOpacity="0.6" strokeLinecap="round" />
                    )}
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={strokeColor}
                      strokeWidth={isSel ? 4.2 : 3}
                      strokeDasharray={m.state === 'zero' ? '5 3' : undefined}
                    />
                    <rect x={mx - 21} y={my - 9} width="42" height="16" rx="3" fill="#ffffff" fillOpacity="0.92" stroke={strokeColor} strokeWidth="0.9" />
                    <text x={mx} y={my + 2.5} textAnchor="middle" fontSize="8.2" fontWeight="700" fill={strokeColor}>
                      {`${m.force_kN.toFixed(0)} ${stateCode}`}
                    </text>
                  </g>
                );
              })}

              {/* Joints & Supports */}
              {trussRes.joints.map((j) => {
                const jx = trussCoords.mapTX(j.x_m);
                const jy = trussCoords.mapTY(j.y_m);
                return (
                  <g key={j.id}>
                    {j.restraint === 'pin' && (
                      <polygon points={`${jx},${jy} ${jx - 8},${jy + 14} ${jx + 8},${jy + 14}`} fill="#0f766e" />
                    )}
                    {j.restraint === 'roller_y' && (
                      <circle cx={jx} cy={jy + 7} r="6" fill="#0284c7" />
                    )}
                    <circle cx={jx} cy={jy} r="4.5" fill="#0f172a" stroke="#ffffff" strokeWidth="1.5" />
                    <text x={jx - 8} y={jy - 8} fontSize="9.5" fontWeight="700" fill="#0f766e">
                      {j.label}
                    </text>
                    {j.fy_kN < -0.1 && (
                      <text x={jx + 8} y={jy - 10} fontSize="9" fontWeight="700" fill="#e11d48">
                        ↓{(-j.fy_kN).toFixed(0)}kN
                      </text>
                    )}
                    {j.fx_kN > 0.1 && (
                      <text x={jx + 10} y={jy + 4} fontSize="9" fontWeight="700" fill="#007AFF">
                        →{j.fx_kN.toFixed(0)}kN
                      </text>
                    )}
                  </g>
                );
              })}

              <text x="16" y="255" fontSize="9" fontWeight="600" fill="#475569">
                {`RAx=${trussRes.rAx_kN.toFixed(1)} kN | RAy=${trussRes.rAy_kN.toFixed(1)} kN | RBy=${trussRes.rBy_kN.toFixed(1)} kN | Max Eq Residual=${trussRes.maxEqResidual_kN.toExponential(1)} kN`}
              </text>
            </svg>

            {/* Selected Truss Member Inspector Card */}
            {activeTrussBar && (
              <div className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-slate-50/80 dark:bg-[#0B1722] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {uiLang === 'fa'
                      ? `عضو انتخاب‌شده: ${activeTrussBar.label} (طول ${activeTrussBar.length_m.toFixed(2)} m)`
                      : `Selected Member ${activeTrussBar.label} (L = ${activeTrussBar.length_m.toFixed(2)} m)`}
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold font-mono-tabular border ${
                      activeTrussBar.state === 'tension'
                        ? 'bg-sky-50 dark:bg-sky-950/30 border-sky-300 dark:border-sky-800 text-sky-800 dark:text-sky-300'
                        : activeTrussBar.state === 'compression'
                        ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {activeTrussBar.state === 'tension' ? (
                      <ArrowUp className="w-3.5 h-3.5" />
                    ) : activeTrussBar.state === 'compression' ? (
                      <ArrowDown className="w-3.5 h-3.5" />
                    ) : (
                      <Minus className="w-3.5 h-3.5" />
                    )}
                    <span dir="ltr">
                      {activeTrussBar.state === 'tension'
                        ? `+${activeTrussBar.force_kN.toFixed(2)} kN (T)`
                        : activeTrussBar.state === 'compression'
                        ? `${activeTrussBar.force_kN.toFixed(2)} kN (C)`
                        : '0.00 kN (Zero)'}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <RichMathText text={uiLang === 'fa' ? activeTrussBar.reasonFa : activeTrussBar.reasonEn} />
                </p>
                <div className="text-xs text-teal-800 dark:text-teal-300 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5">
                  <strong>{uiLang === 'fa' ? 'کنترل مقطع ریتر: ' : 'Ritter Section Check: '}</strong>
                  <RichMathText
                    text={uiLang === 'fa' ? trussRes.ritterSectionSummaryFa : trussRes.ritterSectionSummaryEn}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: DETERMINATE 3-HINGED FRAME & PARABOLIC ARCH */}
      {activeTab === 'frame_arch' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls */}
          <div className="lg:col-span-4 space-y-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2">
              <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                {uiLang === 'fa' ? 'سیستم معین سه‌مفصلی (r = 4, c = 1 ⇒ Ds = 0)' : '3-Hinged Determinate System (r = 4, c = 1 ⇒ Ds = 0)'}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
 type="button"
 onClick={() => {
 setFrameArchKind('three_hinged_frame');
 setSelectedFaMemberId('left_col');
 }}
 className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
 frameArchKind === 'three_hinged_frame'
 ? 'bg-sky-600 border-sky-600 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                  {uiLang === 'fa' ? 'قاب سه‌مفصلی' : '3-Hinged Frame'}
                </button>
                <button
 type="button"
 onClick={() => {
 setFrameArchKind('three_hinged_arch');
 setSelectedFaMemberId('arch_left');
 }}
 className={`px-2.5 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
 frameArchKind === 'three_hinged_arch'
 ? 'bg-sky-600 border-sky-600 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                  {uiLang === 'fa' ? 'قوس سهموی سه‌مفصلی' : '3-Hinged Arch'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {uiLang === 'fa' ? 'دهانه کل L (m)' : 'Span L (m)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                    {faSpan.toFixed(1)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={24}
                  step={1}
                  value={faSpan}
                  onChange={(e) => setFaSpan(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {uiLang === 'fa' ? 'ارتفاع / خیز تاج h (m)' : 'Height / Arch Rise h (m)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">
                    {faHeight.toFixed(1)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={2.5}
                  max={8}
                  step={0.5}
                  value={faHeight}
                  onChange={(e) => setFaHeight(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {uiLang === 'fa' ? 'بار متمرکز در تاج P (kN)' : 'Crown Point Load P (kN)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400">
                    {faP.toFixed(0)} kN
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={120}
                  step={5}
                  value={faP}
                  onChange={(e) => setFaP(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {frameArchKind === 'three_hinged_frame'
                      ? uiLang === 'fa' ? 'بار جانبی در گره B (kN →)' : 'Lateral Load at Knee B (kN)'
                      : uiLang === 'fa' ? 'بار گسترده دهانه قوس w (kN/m)' : 'Arch Uniform Load w (kN/m)'}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400">
                    {faSecondLoad.toFixed(0)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={frameArchKind === 'three_hinged_frame' ? 80 : 40}
                  step={2}
                  value={faSecondLoad}
                  onChange={(e) => setFaSecondLoad(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>

            {/* Clickable Member Cards */}
            <div className="space-y-1.5">
              {frameArchRes.members.map((m) => (
                <button
 key={m.id}
 type="button"
 onClick={() => setSelectedFaMemberId(m.id)}
 className={`w-full text-start px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer flex items-center justify-between ${
 activeFaMember?.id === m.id
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                  <span>{uiLang === 'fa' ? m.labelFa : m.labelEn}</span>
                  <span dir="ltr" className="font-mono-tabular">
                    Mmax={m.maxMoment_kNm.toFixed(1)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive SVG + Member Inspector */}
          <div className="lg:col-span-8 space-y-3.5">
            <svg
              viewBox="0 0 540 250"
              className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800"
            >
              <text x="16" y="20" fontSize="10.5" fontWeight="700" fill="#0f766e">
                {frameArchKind === 'three_hinged_frame'
                  ? uiLang === 'fa' ? 'قاب سه‌مفصلی ABCDE (مفصل تاج C: M_C = 0)' : '3-Hinged Frame ABCDE (Crown Hinge C: M_C = 0)'
                  : uiLang === 'fa' ? 'قوس سهموی سه‌مفصلی ACB (مقایسه رانش H و حذف لنگر)' : '3-Hinged Parabolic Arch ACB (Thrust H vs. Bending Reduction)'}
              </text>

              {frameArchKind === 'three_hinged_frame' ? (
                <>
                  {/* Frame members clickable */}
                  <line
                    x1="120"
                    y1="195"
                    x2="120"
                    y2="78"
                    stroke={activeFaMember?.id === 'left_col' ? '#007AFF' : '#0f766e'}
                    strokeWidth={activeFaMember?.id === 'left_col' ? 5 : 3.5}
                    onClick={() => setSelectedFaMemberId('left_col')}
                    style={{ cursor: 'pointer' }}
                  />
                  <line
                    x1="120"
                    y1="78"
                    x2="270"
                    y2="78"
                    stroke={activeFaMember?.id === 'left_girder' ? '#007AFF' : '#0284c7'}
                    strokeWidth={activeFaMember?.id === 'left_girder' ? 5 : 3.5}
                    onClick={() => setSelectedFaMemberId('left_girder')}
                    style={{ cursor: 'pointer' }}
                  />
                  <line
                    x1="270"
                    y1="78"
                    x2="420"
                    y2="78"
                    stroke={activeFaMember?.id === 'right_girder' ? '#007AFF' : '#0284c7'}
                    strokeWidth={activeFaMember?.id === 'right_girder' ? 5 : 3.5}
                    onClick={() => setSelectedFaMemberId('right_girder')}
                    style={{ cursor: 'pointer' }}
                  />
                  <line
                    x1="420"
                    y1="78"
                    x2="420"
                    y2="195"
                    stroke={activeFaMember?.id === 'right_col' ? '#007AFF' : '#0f766e'}
                    strokeWidth={activeFaMember?.id === 'right_col' ? 5 : 3.5}
                    onClick={() => setSelectedFaMemberId('right_col')}
                    style={{ cursor: 'pointer' }}
                  />
                  {/* Exaggerated sway hint */}
                  <polyline
                    points={`120,195 ${120 + (faSecondLoad > 0 ? 12 : 0)},78 ${420 + (faSecondLoad > 0 ? 12 : 0)},78 420,195`}
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  <circle cx="270" cy="78" r="5.5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.2" />
                  <polygon points="120,195 112,208 128,208" fill="#0f766e" />
                  <polygon points="420,195 412,208 428,208" fill="#0f766e" />
                  <text x="115" y="68" fontSize="9.5" fontWeight="700" fill="#0f766e">B</text>
                  <text x="270" y="65" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e11d48">C (Mc=0)</text>
                  <text x="424" y="68" fontSize="9.5" fontWeight="700" fill="#0f766e">D</text>
                  {faSecondLoad > 0 && (
                    <text x="58" y="81" fontSize="9.5" fontWeight="700" fill="#007AFF">
                      Fh={faSecondLoad.toFixed(0)}kN →
                    </text>
                  )}
                  {faP > 0 && (
                    <text x="270" y="45" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e11d48">
                      P={faP.toFixed(0)}kN ↓
                    </text>
                  )}
                </>
              ) : (
                <>
                  {/* Parabolic Arch clickable halves */}
                  <path
                    d="M 90 192 Q 180 62 270 86"
                    fill="none"
                    stroke={activeFaMember?.id === 'arch_left' ? '#007AFF' : '#0284c7'}
                    strokeWidth={activeFaMember?.id === 'arch_left' ? 5 : 3.8}
                    onClick={() => setSelectedFaMemberId('arch_left')}
                    style={{ cursor: 'pointer' }}
                  />
                  <path
                    d="M 270 86 Q 360 62 450 192"
                    fill="none"
                    stroke={activeFaMember?.id === 'arch_right' ? '#007AFF' : '#0284c7'}
                    strokeWidth={activeFaMember?.id === 'arch_right' ? 5 : 3.8}
                    onClick={() => setSelectedFaMemberId('arch_right')}
                    style={{ cursor: 'pointer' }}
                  />
                  <circle cx="270" cy="86" r="5.5" fill="#ffffff" stroke="#e11d48" strokeWidth="2.2" />
                  <polygon points="90,192 82,205 98,205" fill="#0f766e" />
                  <polygon points="450,192 442,205 458,205" fill="#0f766e" />
                  <text x="270" y="70" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e11d48">
                    C (Mc=0) {faP > 0 ? `| P=${faP.toFixed(0)}kN` : ''}
                  </text>
                  {faSecondLoad > 0 && (
                    <text x="270" y="44" textAnchor="middle" fontSize="9" fontWeight="700" fill="#007AFF">
                      UDL w = {faSecondLoad.toFixed(0)} kN/m
                    </text>
                  )}
                  <text x="270" y="142" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f766e">
                    {`Thrust H = ${frameArchRes.rAx_kN.toFixed(1)} kN | M_simple = ${frameArchRes.equivalentSimpleBeamMaxM_kNm.toFixed(1)} kN·m`}
                  </text>
                </>
              )}

              <text x="270" y="236" textAnchor="middle" fontSize="9" fontWeight="600" fill="#475569">
                {`RA=(${frameArchRes.rAx_kN.toFixed(1)}, ${frameArchRes.rAy_kN.toFixed(1)}) kN | RB=(${frameArchRes.rBx_kN.toFixed(1)}, ${frameArchRes.rBy_kN.toFixed(1)}) kN | Residual=${frameArchRes.eqResidual.toExponential(1)}`}
              </text>
            </svg>

            {activeFaMember && (
              <div className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-slate-50/80 dark:bg-[#0B1722] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-900 dark:text-white">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>{uiLang === 'fa' ? activeFaMember.labelFa : activeFaMember.labelEn}</span>
                  </div>
                  <div dir="ltr" className="font-mono-tabular text-teal-700 dark:text-teal-400">
                    N={activeFaMember.axialEnd_kN.toFixed(1)} kN | V={activeFaMember.shearEnd_kN.toFixed(1)} kN | M_max={activeFaMember.maxMoment_kNm.toFixed(1)} kN·m
                  </div>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <RichMathText text={uiLang === 'fa' ? activeFaMember.noteFa : activeFaMember.noteEn} />
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2.5">
        {t(
          'تذکر علمی: نتایج بر پایه فرض تغییرشکل‌های کوچک (تئوری مرتبه اول خطی) و اعضا با محور مستقیم یا قوس سهموی ایده‌آل است؛ برای کنترل سازه‌های نامعین و P-Δ از تحلیلگر قاب دوبعدی (ابزار ۱۶) استفاده کنید.',
          'Note: Based on small-deflection linear planar statics; use the 2D Frame & Truss Analyzer (Tool 16) for indeterminate or second-order P-Δ modeling.'
        )}
      </p>
    </section>
  );
};
