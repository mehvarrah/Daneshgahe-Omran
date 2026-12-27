import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, Crosshair, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import {
  solveMovingLoadInfluenceLab,
  solveBridgeTrussPanelIL,
  solveSpecialStructuresLab,
  type SpanInfluenceMode,
} from '../../lib/structural/influence_special_engine';

export type MovingSpecialTab = 'moving_load_il' | 'truss_bridge_il' | 'arch_cable_3d';

interface MovingLoadSpecialLabProps {
  langMode: 'fa' | 'en' | 'bi';
  defaultTab?: MovingSpecialTab;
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

export const MovingLoadSpecialLab: React.FC<MovingLoadSpecialLabProps> = ({
  langMode,
  defaultTab = 'moving_load_il',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<MovingSpecialTab>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Tab 1: Moving-load influence line & envelope state
  const [spanMode, setSpanMode] = useState<SpanInfluenceMode>('simple_beam');
  const [totalSpan, setTotalSpan] = useState<number>(16);
  const [x0, setX0] = useState<number>(5);
  const [xLead, setXLead] = useState<number>(8);
  const [p1, setP1] = useState<number>(35);
  const [p2, setP2] = useState<number>(110);
  const [p3, setP3] = useState<number>(110);
  const [wLive, setWLive] = useState<number>(10);
  const [ilViewType, setIlViewType] = useState<'moment' | 'shear'>('moment');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [studentAnswer1, setStudentAnswer1] = useState<string>('');

  // Tab 2: Bridge truss panel IL state
  const [numPanels, setNumPanels] = useState<number>(6);
  const [trussSpan, setTrussSpan] = useState<number>(24);
  const [trussH, setTrussH] = useState<number>(4);
  const [targetPanel, setTargetPanel] = useState<number>(2);
  const [trussP, setTrussP] = useState<number>(120);
  const [trussW, setTrussW] = useState<number>(15);

  // Tab 3: Special structures (Arch/Cable, 3D Member, Tall Drift)
  const [archSpan, setArchSpan] = useState<number>(40);
  const [archRise, setArchRise] = useState<number>(8);
  const [archWd, setArchWd] = useState<number>(20);
  const [archWl, setArchWl] = useState<number>(12);
  const [dx3d, setDx3d] = useState<number>(3);
  const [dy3d, setDy3d] = useState<number>(4);
  const [dz3d, setDz3d] = useState<number>(12);
  const [n3d, setN3d] = useState<number>(65);
  const [tallH, setTallH] = useState<number>(60);
  const [tallQ, setTallQ] = useState<number>(24);
  const [wallEI, setWallEI] = useState<number>(12000);
  const [frameGA, setFrameGA] = useState<number>(180);

  // Safe moving-truck animation loop using requestAnimationFrame with cleanup
  useEffect(() => {
    if (!isPlaying || activeTab !== 'moving_load_il') return;
    let rafId = 0;
    let lastTime = 0;
    const maxLead = totalSpan + 8.5;
    const tick = (now: number) => {
      if (lastTime > 0) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        setXLead((prev) => {
          const next = prev + dt * 3.8;
          return next > maxLead ? 0 : Number(next.toFixed(2));
        });
      }
      lastTime = now;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, activeTab, totalSpan]);

  const movingRes = useMemo(
    () =>
      solveMovingLoadInfluenceLab({
        spanMode,
        totalSpan_m: totalSpan,
        x0_m: x0,
        xLead_m: xLead,
        axleLoads_kN: [p1, p2, p3],
        axleSpacings_m: [4, 4],
        wLive_kNm: wLive,
      }),
    [spanMode, totalSpan, x0, xLead, p1, p2, p3, wLive]
  );

  const trussRes = useMemo(
    () => solveBridgeTrussPanelIL(numPanels, trussSpan, trussH, targetPanel, trussP, trussW),
    [numPanels, trussSpan, trussH, targetPanel, trussP, trussW]
  );

  const specialRes = useMemo(
    () =>
      solveSpecialStructuresLab({
        span_m: archSpan,
        riseOrSag_m: archRise,
        wDead_kNm: archWd,
        wLive_kNm: archWl,
        dx_m: dx3d,
        dy_m: dy3d,
        dz_m: dz3d,
        axialForce3D_kN: n3d,
        buildingHeight_m: tallH,
        lateralLoadQ_kNm: tallQ,
        wallEI_MNm2: wallEI,
        frameGA_MN: frameGA,
      }),
    [archSpan, archRise, archWd, archWl, dx3d, dy3d, dz3d, n3d, tallH, tallQ, wallEI, frameGA]
  );

  const checkQuiz1 = useMemo(() => {
    if (!studentAnswer1.trim()) return null;
    const val = normalizeNumInput(studentAnswer1);
    if (!Number.isFinite(val)) return 'bad_format';
    const expected = movingRes.mMaxTrain_x0_kNm;
    return Math.abs(val - expected) <= Math.max(5, 0.04 * Math.abs(expected)) ? 'correct' : 'wrong';
  }, [studentAnswer1, movingRes.mMaxTrain_x0_kNm]);

  const resetMovingPreset = (mode: SpanInfluenceMode) => {
    setIsPlaying(false);
    setSpanMode(mode);
    if (mode === 'simple_beam') {
      setTotalSpan(16);
      setX0(6);
      setXLead(10);
      setP1(35);
      setP2(110);
      setP3(110);
      setWLive(10);
    } else if (mode === 'continuous_2span') {
      setTotalSpan(24);
      setX0(6);
      setXLead(10);
      setP1(35);
      setP2(145);
      setP3(145);
      setWLive(9.3);
    } else {
      setTotalSpan(24);
      setX0(6);
      setXLead(18);
      setP1(40);
      setP2(120);
      setP3(120);
      setWLive(10);
    }
  };

  // SVG plot helpers for Tab 1
  const svgW = 560;
  const xPadL = 42;
  const xPadR = 24;
  const plotW = svgW - xPadL - xPadR;
  const mapX = (xm: number) => xPadL + (xm / Math.max(1, movingRes.totalSpan_m)) * plotW;

  const ilVals = movingRes.ilProfile.map((pt) => (ilViewType === 'moment' ? pt.ilM : pt.ilV));
  const ilMaxAbs = Math.max(0.5, ...ilVals.map((v) => Math.abs(v)));
  const ilBaseY = 128;
  const ilScale = 36 / ilMaxAbs;

  const envMaxAbs = Math.max(
    10,
    ...movingRes.envelope.map((e) =>
      ilViewType === 'moment'
        ? Math.max(Math.abs(e.mPos_kNm), Math.abs(e.mNeg_kNm))
        : Math.max(Math.abs(e.vPos_kN), Math.abs(e.vNeg_kN))
    )
  );
  const envBaseY = 224;
  const envScale = 36 / envMaxAbs;

  return (
    <div className="bg-slate-50 dark:bg-[#0D181D] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-5">
      {/* Header + 3-Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <span className="text-xs font-mono-tabular font-semibold text-sky-700 dark:text-sky-400">
            {isFa ? 'آزمایشگاه مجازی ۱۲ + شبیه‌ساز سازه‌های خاص (فاز ۸)' : 'Virtual Lab #12 + Special Structures Explorer (Phase 8)'}
          </span>
          <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            {isFa
              ? 'بارهای متحرک، خطوط تأثیر، پوش نیروهای داخلی و مقایسه قوس، کابل، فضاکار و قاب بلند'
              : 'Moving Load Trains, Influence Lines, Envelopes & Arch / Cable / 3D / Tall Systems'}
          </h4>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist">
          {(
            [
              { id: 'moving_load_il', fa: '۱. خط تأثیر و قطار بار متحرک', en: '1. Moving Train & Envelopes' },
              { id: 'truss_bridge_il', fa: '۲. خط تأثیر خرپای پل', en: '2. Bridge Truss Panel IL' },
              { id: 'arch_cable_3d', fa: '۳. قوس، کابل، ۳بعدی و برج', en: '3. Arch, Cable, 3D & Tall' },
            ] as const
          ).map((t) => (
            <button
 key={t.id}
 type="button"
 role="tab"
 aria-selected={activeTab === t.id}
 onClick={() => {
 setIsPlaying(false);
 setActiveTab(t.id);
 }}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
 activeTab === t.id
 ? 'bg-sky-700 text-white border-sky-700 shadow-sm'
 : 'bg-white dark:bg-[#132229] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-400'
 }`}
 >
              {isFa ? t.fa : t.en}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: MOVING LOAD TRAIN + INFLUENCE LINE + ENVELOPE */}
      {activeTab === 'moving_load_il' && (
        <div className="space-y-5">
          {/* Controls bar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap gap-1.5 justify-between items-center">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'simple_beam', fa: 'تیر ساده پل', en: 'Simple Span' },
                      { id: 'continuous_2span', fa: 'تیر پیوسته ۲ دهانه', en: '2-Span Continuous' },
                      { id: 'gerber_hinge', fa: 'تیر گربر (مفصل‌دار)', en: 'Gerber Hinge' },
                    ] as const
                  ).map((m) => (
                    <button
 key={m.id}
 type="button"
 onClick={() => resetMovingPreset(m.id)}
 className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
 spanMode === m.id
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
 }`}
 >
                      {isFa ? m.fa : m.en}
                    </button>
                  ))}
                </div>
                <button
 type="button"
 onClick={() => resetMovingPreset(spanMode)}
 className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 hover:text-sky-700"
 title={isFa ? 'بازنشانی' : 'Reset'}
 >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isFa ? 'بازنشانی' : 'Reset'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'طول کل پل L (m)' : 'Total Bridge Span L (m)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{totalSpan} m</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={32}
                    step={2}
                    value={totalSpan}
                    onChange={(e) => {
                      const nextL = Number(e.target.value);
                      setTotalSpan(nextL);
                      setX0((prev) => Math.min(nextL - 1, prev));
                    }}
                    className="w-full accent-sky-600"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between font-medium text-slate-700 dark:text-slate-200">
                    <span>{isFa ? 'مقطع هدف x₀ (m)' : 'Target Section x₀ (m)'}</span>
                    <span dir="ltr" className="font-mono-tabular font-bold text-rose-600">{movingRes.x0_m.toFixed(1)} m</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={Math.max(2, totalSpan - 1)}
                    step={0.5}
                    value={x0}
                    onChange={(e) => setX0(Number(e.target.value))}
                    className="w-full accent-rose-600"
                  />
                </label>
              </div>

              {/* Moving front axle + play/pause */}
              <div className="p-2.5 rounded-lg bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-rose-800 dark:text-rose-200">
                    {isFa ? `موقعیت محور جلو کامیون xLead = ${xLead.toFixed(2)} m` : `Front Axle Position xLead = ${xLead.toFixed(2)} m`}
                  </span>
                  <button
 type="button"
 onClick={() => setIsPlaying((p) => !p)}
 className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-600 text-white font-semibold hover:bg-rose-700"
 >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? (isFa ? 'توقف' : 'Pause') : (isFa ? 'حرکت کامیون' : 'Drive Truck')}</span>
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={totalSpan + 8}
                  step={0.2}
                  value={xLead}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setXLead(Number(e.target.value));
                  }}
                  className="w-full accent-rose-600"
                />
                <div className="flex flex-wrap gap-1.5">
                  <button
 type="button"
 onClick={() => {
 setIsPlaying(false);
 setIlViewType('moment');
 setXLead(Number(movingRes.xLeadCritMmax_m.toFixed(2)));
 }}
 className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-sky-300 text-[11px] font-semibold text-sky-700 dark:text-sky-300"
 >
                    <Crosshair className="w-3 h-3" />
                    <span>{isFa ? 'پرش به بحرانی M_max' : 'Jump to Crit M_max'}</span>
                  </button>
                  <button
 type="button"
 onClick={() => {
 setIsPlaying(false);
 setIlViewType('shear');
 setXLead(Number(movingRes.xLeadCritVpos_m.toFixed(2)));
 }}
 className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white dark:bg-slate-900 border border-teal-300 text-[11px] font-semibold text-teal-700 dark:text-teal-300"
 >
                    <Crosshair className="w-3 h-3" />
                    <span>{isFa ? 'پرش به بحرانی V⁺' : 'Jump to Crit V⁺'}</span>
                  </button>
                </div>
              </div>

              {/* Axle loads + UDL */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <label className="space-y-1">
                  <span className="text-slate-600 dark:text-slate-300 block">P₁ (kN)</span>
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={p1}
                    onChange={(e) => setP1(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                    dir="ltr"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-600 dark:text-slate-300 block">P₂ (kN)</span>
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={p2}
                    onChange={(e) => setP2(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                    dir="ltr"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-600 dark:text-slate-300 block">P₃ (kN)</span>
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={p3}
                    onChange={(e) => setP3(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                    dir="ltr"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-600 dark:text-slate-300 block">w_live (kN/m)</span>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={wLive}
                    onChange={(e) => setWLive(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                    dir="ltr"
                  />
                </label>
              </div>
            </div>

            {/* Right: Live SVG Deck + IL + Envelope */}
            <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {isFa ? 'شبیه‌ساز زنده عبور محورها روی عرشه، خط تأثیر و پوش کلی پل' : 'Live Deck Traversal, Section Influence Line & Span Envelope'}
                </span>
                <div className="flex gap-1.5">
                  <button
 type="button"
 onClick={() => setIlViewType('moment')}
 className={`px-2.5 py-1 rounded text-xs font-semibold border ${
 ilViewType === 'moment'
 ? 'bg-sky-700 text-white border-sky-700'
 : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {isFa ? 'لنگر M(x₀) و پوش M' : 'Moment IL(M) & Envelope'}
                  </button>
                  <button
 type="button"
 onClick={() => setIlViewType('shear')}
 className={`px-2.5 py-1 rounded text-xs font-semibold border ${
 ilViewType === 'shear'
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {isFa ? 'برش V(x₀) و پوش V' : 'Shear IL(V) & Envelope'}
                  </button>
                </div>
              </div>

              {!movingRes.valid ? (
                <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-xs">{isFa ? movingRes.errorFa : movingRes.errorEn}</div>
              ) : (
                <svg viewBox="0 0 560 278" className="w-full h-auto rounded-lg bg-slate-50/70 dark:bg-[#0B1519] border border-slate-200 dark:border-slate-800">
                  {/* 1. Bridge Deck & Moving Truck */}
                  <line x1={xPadL} y1="62" x2={xPadL + plotW} y2="62" stroke="#334155" strokeWidth="4" />
                  {/* Supports */}
                  <polygon points={`${xPadL},62 ${xPadL - 6},74 ${xPadL + 6},74`} fill="#0f766e" />
                  {movingRes.spanMode !== 'simple_beam' && (
                    <polygon points={`${mapX(movingRes.span1_m)},62 ${mapX(movingRes.span1_m) - 6},74 ${mapX(movingRes.span1_m) + 6},74`} fill="#0284c7" />
                  )}
                  <circle cx={xPadL + plotW} cy="68" r="5" fill="#0284c7" />
                  {movingRes.hingeX_m !== null && (
                    <circle cx={mapX(movingRes.hingeX_m)} cy="62" r="4.5" fill="#fff" stroke="#e11d48" strokeWidth="2" />
                  )}

                  {/* Section x0 vertical dashed reference */}
                  <line x1={mapX(movingRes.x0_m)} y1="14" x2={mapX(movingRes.x0_m)} y2="266" stroke="#e11d48" strokeDasharray="3 3" strokeWidth="1.2" />
                  <text x={mapX(movingRes.x0_m) + 4} y="24" fontSize="9.5" fontWeight="700" fill="#e11d48">
                    x₀ = {movingRes.x0_m.toFixed(1)}m
                  </text>

                  {/* Truck axles on deck */}
                  {movingRes.axleItems.map((ax) => {
                    if (ax.xAxle_m < -0.2 || ax.xAxle_m > movingRes.totalSpan_m + 0.2) return null;
                    const px = mapX(Math.max(0, Math.min(movingRes.totalSpan_m, ax.xAxle_m)));
                    return (
                      <g key={ax.axleIndex} opacity={ax.inSpan ? 1 : 0.4}>
                        <line x1={px} y1="30" x2={px} y2="56" stroke="#e11d48" strokeWidth="2.2" />
                        <polygon points={`${px},59 ${px - 4},51 ${px + 4},51`} fill="#e11d48" />
                        <circle cx={px} cy="59" r="3" fill="#be123c" />
                        <text x={px - 10} y="26" fontSize="8.5" fontWeight="700" fill="#be123c">
                          P{ax.axleIndex}
                        </text>
                      </g>
                    );
                  })}

                  {/* 2. Influence Line Graph (IL_M or IL_V) */}
                  <text x="8" y={ilBaseY - 26} fontSize="9.5" fontWeight="700" fill="#0369a1">
                    {ilViewType === 'moment' ? 'IL(M) [m]' : 'IL(V)'}
                  </text>
                  <line x1={xPadL} y1={ilBaseY} x2={xPadL + plotW} y2={ilBaseY} stroke="#94a3b8" strokeWidth="1.2" />
                  <path
                    d={`M ${xPadL} ${ilBaseY} ${movingRes.ilProfile
                      .map((pt) => {
                        const val = ilViewType === 'moment' ? pt.ilM : pt.ilV;
                        return `L ${mapX(pt.x).toFixed(1)} ${(ilBaseY - val * ilScale).toFixed(1)}`;
                      })
                      .join(' ')} L ${xPadL + plotW} ${ilBaseY} Z`}
                    fill={ilViewType === 'moment' ? '#bae6fd' : '#99f6e4'}
                    fillOpacity="0.6"
                    stroke={ilViewType === 'moment' ? '#0284c7' : '#0f766e'}
                    strokeWidth="2"
                  />
                  {/* Active axle ordinates plotted directly on IL */}
                  {movingRes.axleItems
                    .filter((a) => a.inSpan)
                    .map((ax) => {
                      const val = ilViewType === 'moment' ? ax.yM : ax.yV;
                      const px = mapX(ax.xAxle_m);
                      const py = ilBaseY - val * ilScale;
                      return (
                        <g key={`dot_${ax.axleIndex}`}>
                          <line x1={px} y1={ilBaseY} x2={px} y2={py} stroke="#e11d48" strokeWidth="1.5" />
                          <circle cx={px} cy={py} r="3.5" fill="#e11d48" />
                        </g>
                      );
                    })}

                  {/* 3. Live-Load Envelope across whole bridge */}
                  <text x="8" y={envBaseY - 26} fontSize="9.2" fontWeight="700" fill="#7c3aed">
                    {ilViewType === 'moment' ? 'Env M [kN·m]' : 'Env V [kN]'}
                  </text>
                  <line x1={xPadL} y1={envBaseY} x2={xPadL + plotW} y2={envBaseY} stroke="#94a3b8" strokeWidth="1.2" />
                  {/* Positive envelope */}
                  <path
                    d={`M ${xPadL} ${envBaseY} ${movingRes.envelope
                      .map((e) => {
                        const val = ilViewType === 'moment' ? e.mPos_kNm : e.vPos_kN;
                        return `L ${mapX(e.x).toFixed(1)} ${(envBaseY - val * envScale).toFixed(1)}`;
                      })
                      .join(' ')} L ${xPadL + plotW} ${envBaseY} Z`}
                    fill="#ddd6fe"
                    fillOpacity="0.65"
                    stroke="#7c3aed"
                    strokeWidth="1.8"
                  />
                  {/* Negative envelope */}
                  <path
                    d={`M ${xPadL} ${envBaseY} ${movingRes.envelope
                      .map((e) => {
                        const val = ilViewType === 'moment' ? e.mNeg_kNm : e.vNeg_kN;
                        return `L ${mapX(e.x).toFixed(1)} ${(envBaseY - val * envScale).toFixed(1)}`;
                      })
                      .join(' ')} L ${xPadL + plotW} ${envBaseY} Z`}
                    fill="#fecdd3"
                    fillOpacity="0.55"
                    stroke="#e11d48"
                    strokeWidth="1.6"
                  />
                  <text x={xPadL} y="271" fontSize="8.5" fill="#64748b">0 m</text>
                  <text x={xPadL + plotW - 22} y="271" fontSize="8.5" fill="#64748b">{movingRes.totalSpan_m} m</text>
                </svg>
              )}
            </div>
          </div>

          {/* Numeric Readout Cards + frame2d parity */}
          {movingRes.valid && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="text-slate-500">{isFa ? 'لنگر لحظه‌ای M(x₀) کامیون' : 'Instant Truck M(x₀)'}</div>
                <div dir="ltr" className="text-base font-bold font-mono-tabular text-sky-700 dark:text-sky-400 mt-1">
                  {movingRes.currentM_x0_kNm.toFixed(2)} kN·m
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  V(x₀) = <span dir="ltr" className="font-mono-tabular">{movingRes.currentV_x0_kN.toFixed(2)} kN</span>
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="text-slate-500">{isFa ? 'بیشینه لنگر کامیون در x₀' : 'Max Truck M(x₀)'}</div>
                <div dir="ltr" className="text-base font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400 mt-1">
                  {movingRes.mMaxTrain_x0_kNm.toFixed(2)} kN·m
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  +w_live → <span dir="ltr" className="font-mono-tabular">{movingRes.mMaxEnv_x0_kNm.toFixed(1)} kN·m</span>
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="text-slate-500">{isFa ? 'پوش برش V⁺ / V⁻ در x₀' : 'Shear Envelope V⁺ / V⁻'}</div>
                <div dir="ltr" className="text-sm font-bold font-mono-tabular text-teal-700 dark:text-teal-400 mt-1">
                  +{movingRes.vPosEnv_x0_kN.toFixed(1)} / {movingRes.vNegEnv_x0_kN.toFixed(1)} kN
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Jump = <span dir="ltr" className="font-mono-tabular">{movingRes.ilV_jump.toFixed(3)}</span>
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                <div className="text-slate-500">{isFa ? 'واکنش تکیه‌گاه A (و ممیزی FEM)' : 'Reaction R_A & Parity'}</div>
                <div dir="ltr" className="text-base font-bold font-mono-tabular text-violet-700 dark:text-violet-400 mt-1">
                  {movingRes.currentRA_kN.toFixed(2)} kN
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {spanMode === 'continuous_2span'
                    ? `solveFrame2D diff: ${movingRes.frame2dMidspanMomentDiff_kNm.toExponential(1)}`
                    : `Abs M_env: ${movingRes.absMaxM_kNm.toFixed(1)} kN·m`}
                </div>
              </div>
            </div>
          )}

          {/* Student self-check */}
          <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs space-y-1">
              <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-sky-600" />
                <span>
                  {isFa
                    ? `آزمون سریع: بیشینه لنگر خمشی ناشی از عبور قطار ۳محوره به تنهایی در مقطع x₀ = ${movingRes.x0_m.toFixed(1)}m چند kN·m است؟`
                    : `Quick Check: What is the peak 3-axle truck moment (without w_live) at section x₀ = ${movingRes.x0_m.toFixed(1)}m (kN·m)?`}
                </span>
              </div>
              <p className="text-slate-500">
                {isFa
                  ? 'دکمه «پرش به بحرانی M_max» را بزنید و مجموع Σ P_i · y_i را بخوانید یا دستی محاسبه کنید.'
                  : 'Click "Jump to Crit M_max" and verify Σ P_i · y_i.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={studentAnswer1}
                onChange={(e) => setStudentAnswer1(e.target.value)}
                placeholder={isFa ? 'مثلاً 795.0' : 'e.g. 795.0'}
                className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-mono-tabular"
                dir="ltr"
              />
              {checkQuiz1 === 'correct' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                  {isFa ? 'دقیقاً درست!' : 'Correct!'}
                </span>
              )}
              {checkQuiz1 === 'wrong' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                  <AlertTriangle className="w-4 h-4" />
                  {isFa ? `مجدد بررسی کنید (${movingRes.mMaxTrain_x0_kNm.toFixed(1)})` : `Try again (expect ~${movingRes.mMaxTrain_x0_kNm.toFixed(1)})`}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BRIDGE TRUSS PANEL INFLUENCE LINE */}
      {activeTab === 'truss_bridge_il' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 text-xs">
            <h5 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
              {isFa ? 'تنظیمات خرپای پل با انتقال بار از تیرهای عرضی (Floorbeam)' : 'Pratt/Warren Truss Bridge Panel Influence Parameters'}
            </h5>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span>{isFa ? 'تعداد دهانه‌ها (Panels)' : 'Number of Panels'}</span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-sky-700">{numPanels}</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={8}
                  step={2}
                  value={numPanels}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setNumPanels(n);
                    setTargetPanel((p) => Math.min(n, p));
                  }}
                  className="w-full accent-sky-600"
                />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span>{isFa ? 'پانل هدف k' : 'Target Panel k'}</span>
                  <span dir="ltr" className="font-mono-tabular font-bold text-rose-600">#{trussRes.targetPanel}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={numPanels}
                  step={1}
                  value={targetPanel}
                  onChange={(e) => setTargetPanel(Number(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span>{isFa ? 'طول کل پل (m)' : 'Span L (m)'}</span>
                  <span dir="ltr" className="font-mono-tabular font-bold">{trussSpan} m</span>
                </div>
                <input type="range" min={16} max={48} step={4} value={trussSpan} onChange={(e) => setTrussSpan(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span>{isFa ? 'ارتفاع خرپا h (m)' : 'Truss Depth h (m)'}</span>
                  <span dir="ltr" className="font-mono-tabular font-bold">{trussH} m</span>
                </div>
                <input type="range" min={3} max={8} step={0.5} value={trussH} onChange={(e) => setTrussH(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
              <label className="space-y-1">
                <span>{isFa ? 'بار متمرکز متحرک P (kN)' : 'Moving Load P (kN)'}</span>
                <input type="number" min={0} max={500} value={trussP} onChange={(e) => setTrussP(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular" dir="ltr" />
              </label>
              <label className="space-y-1">
                <span>{isFa ? 'بار گسترده خطی w (kN/m)' : 'Uniform Live w (kN/m)'}</span>
                <input type="number" min={0} max={100} value={trussW} onChange={(e) => setTrussW(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular" dir="ltr" />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="p-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900">
                <div className="text-[11px] text-slate-600 dark:text-slate-300">{isFa ? 'حداکثر کشش وتر پایینی' : 'Bottom Chord Max (T)'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400 text-sm">+{trussRes.maxBottomChordTension_kN.toFixed(1)} kN</div>
              </div>
              <div className="p-2.5 rounded-lg bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900">
                <div className="text-[11px] text-slate-600 dark:text-slate-300">{isFa ? 'کشش حداکثر عضو قطری' : 'Diagonal Max (T)'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400 text-sm">+{trussRes.maxDiagTension_kN.toFixed(1)} kN</div>
              </div>
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
                <div className="text-[11px] text-slate-600 dark:text-slate-300">{isFa ? 'فشار حداکثر عضو قطری' : 'Diagonal Min (C)'}</div>
                <div dir="ltr" className="font-mono-tabular font-bold text-rose-700 dark:text-rose-400 text-sm">{trussRes.maxDiagComp_kN.toFixed(1)} kN</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {isFa
                ? `خط تأثیر نیروی وتر پایینی و عضو قطری پانل #${trussRes.targetPanel} (زاویه قطر = ${trussRes.diagAngleDeg.toFixed(1)}°)`
                : `Panel #${trussRes.targetPanel} Truss Chord & Diagonal Influence Lines (θ = ${trussRes.diagAngleDeg.toFixed(1)}°)`}
            </div>
            <svg viewBox="0 0 560 250" className="w-full h-auto rounded-lg bg-slate-50/70 dark:bg-[#0B1519] border border-slate-200 dark:border-slate-800">
              {/* Truss geometry */}
              {Array.from({ length: trussRes.numPanels }).map((_, idx) => {
                const x1 = 44 + (idx / trussRes.numPanels) * 480;
                const x2 = 44 + ((idx + 1) / trussRes.numPanels) * 480;
                const isTarget = idx + 1 === trussRes.targetPanel;
                return (
                  <g key={`p_${idx}`}>
                    <line x1={x1} y1="68" x2={x2} y2="68" stroke={isTarget ? '#0284c7' : '#334155'} strokeWidth={isTarget ? 3.4 : 2} />
                    <line x1={x1} y1="24" x2={x2} y2="24" stroke="#334155" strokeWidth="2" />
                    <line x1={x1} y1="24" x2={x1} y2="68" stroke="#64748b" strokeWidth="1.6" />
                    <line x1={x1} y1="24" x2={x2} y2="68" stroke={isTarget ? '#e11d48' : '#64748b'} strokeWidth={isTarget ? 3.2 : 1.6} />
                  </g>
                );
              })}
              <line x1="524" y1="24" x2="524" y2="68" stroke="#64748b" strokeWidth="1.6" />
              <polygon points="44,68 38,78 50,78" fill="#0f766e" />
              <circle cx="524" cy="73" r="4.5" fill="#0284c7" />

              {/* IL(Bottom Chord) */}
              <text x="8" y="114" fontSize="9" fontWeight="700" fill="#0284c7">IL(Chord)</text>
              <line x1="44" y1="142" x2="524" y2="142" stroke="#94a3b8" strokeWidth="1.2" />
              {(() => {
                const chMax = Math.max(0.5, ...trussRes.ilBottomChord);
                const sc = 36 / chMax;
                const pts = trussRes.ilBottomChord
                  .map((v, j) => `${(44 + (j / trussRes.numPanels) * 480).toFixed(1)},${(142 - v * sc).toFixed(1)}`)
                  .join(' ');
                return <polygon points={`44,142 ${pts} 524,142`} fill="#bae6fd" fillOpacity="0.6" stroke="#0284c7" strokeWidth="1.8" />;
              })()}

              {/* IL(Diagonal) with linear stringer interpolation across target panel */}
              <text x="8" y="192" fontSize="9" fontWeight="700" fill="#e11d48">IL(Diag)</text>
              <line x1="44" y1="204" x2="524" y2="204" stroke="#94a3b8" strokeWidth="1.2" />
              {(() => {
                const dMax = Math.max(0.5, ...trussRes.ilDiagonal.map(Math.abs));
                const sc = 30 / dMax;
                const pts = trussRes.ilDiagonal
                  .map((v, j) => `${(44 + (j / trussRes.numPanels) * 480).toFixed(1)},${(204 - v * sc).toFixed(1)}`)
                  .join(' ');
                return <polyline points={pts} fill="none" stroke="#e11d48" strokeWidth="2.2" />;
              })()}
              <text x="44" y="242" fontSize="8.5" fill="#475569">
                {isFa ? 'خطوط چین داخل پانل هدف، انتقال خطی بار توسط تیرهای طولی و عرضی عرشه را نشان می‌دهند.' : 'Linear transition across target panel reflects stringer-to-floorbeam nodal load transfer.'}
              </text>
            </svg>
          </div>
        </div>
      )}

      {/* TAB 3: SPECIAL STRUCTURES (ARCH vs CABLE, 3D SPACE MEMBER, TALL DRIFT) */}
      {activeTab === 'arch_cable_3d' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
          {/* Card 1: Parabolic Arch vs Suspension Cable vs Beam */}
          <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <h5 className="font-bold text-sm text-teal-800 dark:text-teal-300">
              {isFa ? 'الف) قوس سهموی در برابر کابل و تیر ساده' : 'A) Parabolic Arch vs. Cable & Simple Beam'}
            </h5>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span>{isFa ? 'دهانه L (m)' : 'Span L (m)'}: <b>{archSpan}</b></span>
                <input type="range" min={12} max={80} step={4} value={archSpan} onChange={(e) => setArchSpan(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
              <label className="space-y-1">
                <span>{isFa ? 'تاج/شکم h (m)' : 'Rise/Sag h (m)'}: <b>{archRise}</b></span>
                <input type="range" min={2} max={18} step={1} value={archRise} onChange={(e) => setArchRise(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
              <label className="space-y-1">
                <span>w_dead (kN/m)</span>
                <input type="number" min={0} max={100} value={archWd} onChange={(e) => setArchWd(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular" dir="ltr" />
              </label>
              <label className="space-y-1">
                <span>w_live (kN/m)</span>
                <input type="number" min={0} max={100} value={archWl} onChange={(e) => setArchWl(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular" dir="ltr" />
              </label>
            </div>
            <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex justify-between">
                <span>{isFa ? 'رانش افقی H = wL²/(8h):' : 'Horizontal Thrust/Pull H:'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">{specialRes.horizThrustH_kN.toFixed(1)} kN</span>
              </div>
              <div className="flex justify-between">
                <span>{isFa ? 'حداکثر کشش کابل T_max:' : 'Max Cable Tension T_max:'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{specialRes.maxCableTension_kN.toFixed(1)} kN</span>
              </div>
              <div className="flex justify-between">
                <span>{isFa ? 'لنگر تیر ساده (wL²/8):' : 'Simple Beam M_max:'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-rose-600">{specialRes.simpleBeamMmax_kNm.toFixed(1)} kN·m</span>
              </div>
              <div className="flex justify-between">
                <span>{isFa ? 'لنگر قوس بار یک‌نیمه (w_l L²/64):' : 'Arch Half-Span Live M:'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">{specialRes.archHalfLiveMoment_kNm.toFixed(1)} kN·m</span>
              </div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                {isFa
                  ? `کاهش لنگر خمشی قوس نسبت به تیر: ${specialRes.momentReductionPct.toFixed(1)}٪`
                  : `Arch bending reduction vs. beam: ${specialRes.momentReductionPct.toFixed(1)}%`}
              </div>
            </div>
          </div>

          {/* Card 2: 3D Space Member Direction Cosines */}
          <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <h5 className="font-bold text-sm text-sky-800 dark:text-sky-300">
              {isFa ? 'ب) کسینوس‌های هادی و نیروی عضو ۳بعدی' : 'B) 3D Space Member Cosines & Force Components'}
            </h5>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span>ΔX (m)</span>
                <input type="number" step={0.5} value={dx3d} onChange={(e) => setDx3d(Number(e.target.value) || 0)} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular" dir="ltr" />
              </label>
              <label className="space-y-1">
                <span>ΔY (m)</span>
                <input type="number" step={0.5} value={dy3d} onChange={(e) => setDy3d(Number(e.target.value) || 0)} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular" dir="ltr" />
              </label>
              <label className="space-y-1">
                <span>ΔZ (m)</span>
                <input type="number" step={0.5} value={dz3d} onChange={(e) => setDz3d(Number(e.target.value) || 0)} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular" dir="ltr" />
              </label>
              <label className="space-y-1">
                <span>N (kN)</span>
                <input type="number" step={5} value={n3d} onChange={(e) => setN3d(Number(e.target.value) || 0)} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular" dir="ltr" />
              </label>
            </div>
            <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex justify-between">
                <span>{isFa ? 'طول فضایی L:' : '3D Length L:'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold">{specialRes.length3D_m.toFixed(3)} m</span>
              </div>
              <div className="flex justify-between">
                <span>(l, m, n):</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">
                  ({specialRes.cosL.toFixed(3)}, {specialRes.cosM.toFixed(3)}, {specialRes.cosN.toFixed(3)})
                </span>
              </div>
              <div className="flex justify-between">
                <span>(Fx, Fy, Fz):</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                  ({specialRes.globalFx_kN.toFixed(1)}, {specialRes.globalFy_kN.toFixed(1)}, {specialRes.globalFz_kN.toFixed(1)}) kN
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                l² + m² + n² = <span dir="ltr" className="font-mono-tabular font-semibold">{specialRes.normCheck.toFixed(6)}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Tall Building Lateral Drift Comparator */}
          <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <h5 className="font-bold text-sm text-rose-800 dark:text-rose-300">
              {isFa ? 'ج) تغییرمکان جانبی برج (دیوار، قاب، دوگانه)' : 'C) Tall Lateral Drift: Shear Wall vs. Frame vs. Dual'}
            </h5>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span>{isFa ? 'ارتفاع H (m)' : 'Height H (m)'}: <b>{tallH}</b></span>
                <input type="range" min={15} max={120} step={5} value={tallH} onChange={(e) => setTallH(Number(e.target.value))} className="w-full accent-rose-600" />
              </label>
              <label className="space-y-1">
                <span>{isFa ? 'بار جانبی q (kN/m)' : 'Lateral q (kN/m)'}: <b>{tallQ}</b></span>
                <input type="range" min={5} max={60} step={2} value={tallQ} onChange={(e) => setTallQ(Number(e.target.value))} className="w-full accent-rose-600" />
              </label>
              <label className="space-y-1">
                <span>Wall EI (MN·m²)</span>
                <input type="number" min={500} max={200000} step={500} value={wallEI} onChange={(e) => setWallEI(Math.max(100, Number(e.target.value) || 1000))} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular" dir="ltr" />
              </label>
              <label className="space-y-1">
                <span>Frame GA (MN)</span>
                <input type="number" min={10} max={5000} step={10} value={frameGA} onChange={(e) => setFrameGA(Math.max(10, Number(e.target.value) || 100))} className="w-full rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 font-mono-tabular" dir="ltr" />
              </label>
            </div>
            <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex justify-between">
                <span>{isFa ? 'خیز بام دیوار (qH⁴/8EI):' : 'Shear Wall Roof Drift:'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-rose-600">{specialRes.wallTopDrift_mm.toFixed(1)} mm</span>
              </div>
              <div className="flex justify-between">
                <span>{isFa ? 'خیز بام قاب (qH²/2GA):' : 'Rigid Frame Roof Drift:'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-violet-700 dark:text-violet-400">{specialRes.frameTopDrift_mm.toFixed(1)} mm</span>
              </div>
              <div className="flex justify-between">
                <span>{isFa ? 'برآورد سیستم دوگانه:' : 'Parallel Dual Estimate:'}</span>
                <span dir="ltr" className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">{specialRes.dualTopDrift_mm.toFixed(1)} mm</span>
              </div>
              <div className="text-[11px] text-slate-500">
                {isFa ? 'نسبت دریفت دوگانه به ارتفاع:' : 'Dual Drift Index Δ/H:'}{' '}
                <span dir="ltr" className="font-mono-tabular font-semibold">{specialRes.dualDriftRatioPct.toFixed(3)}%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
