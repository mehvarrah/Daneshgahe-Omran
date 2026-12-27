import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BEAM_48_CATALOG,
  BEAM_48_FAMILIES,
  Beam48Case,
  BeamFamilyId,
  solveBeam48,
} from '../../lib/mechanics/beam48_engine';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, SvgSymText } from '../lesson/TextbookMath';

interface Beam48ExplorerProps {
  langMode: LangMode;
}

export const Beam48Explorer: React.FC<Beam48ExplorerProps> = ({ langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';

  const [familyFilter, setFamilyFilter] = useState<BeamFamilyId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBeamId, setSelectedBeamId] = useState<number>(1);
  const [loadScale, setLoadScale] = useState<number>(1);
  const [activeKeyIdx, setActiveKeyIdx] = useState<number>(0);
  const [probeX, setProbeX] = useState<number | null>(null);
  const [isAutoStepping, setIsAutoStepping] = useState<boolean>(false);

  const filteredBeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BEAM_48_CATALOG.filter((b) => {
      if (familyFilter !== 'all' && b.family !== familyFilter) return false;
      if (!q) return true;
      return (
        b.code.toLowerCase().includes(q) ||
        String(b.id) === q ||
        b.titleFa.toLowerCase().includes(q) ||
        b.titleEn.toLowerCase().includes(q) ||
        b.descFa.toLowerCase().includes(q) ||
        b.descEn.toLowerCase().includes(q)
      );
    });
  }, [familyFilter, searchQuery]);

  const activeBeam: Beam48Case = useMemo(
    () => BEAM_48_CATALOG.find((b) => b.id === selectedBeamId) || BEAM_48_CATALOG[0],
    [selectedBeamId]
  );

  const solved = useMemo(() => solveBeam48(activeBeam, loadScale), [activeBeam, loadScale]);

  // Keep keypoint index valid when switching beams
  const safeKeyIdx = Math.min(activeKeyIdx, Math.max(0, solved.keyPoints.length - 1));
  const activeKeyPoint = solved.keyPoints[safeKeyIdx] || solved.keyPoints[0];
  const cursorX = probeX !== null ? Math.min(activeBeam.L, Math.max(0, probeX)) : activeKeyPoint.x;

  // Interpolate / sample V and M at cursorX
  const probeSample = useMemo(() => {
    if (probeX === null) {
      return {
        x: activeKeyPoint.x,
        V: activeKeyPoint.vRight,
        M: activeKeyPoint.mRight,
      };
    }
    let best = solved.samples[0];
    let bestDist = Infinity;
    for (const s of solved.samples) {
      const d = Math.abs(s.x - cursorX);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }, [probeX, activeKeyPoint, solved.samples, cursorX]);

  // Auto-step through key points
  useEffect(() => {
    if (!isAutoStepping) return;
    const timer = setInterval(() => {
      setProbeX(null);
      setActiveKeyIdx((prev) => {
        if (prev >= solved.keyPoints.length - 1) {
          setIsAutoStepping(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1700);
    return () => clearInterval(timer);
  }, [isAutoStepping, solved.keyPoints.length]);

  const selectBeam = (id: number) => {
    setSelectedBeamId(id);
    setActiveKeyIdx(0);
    setProbeX(null);
    setIsAutoStepping(false);
  };

  // SVG Layout Geometry
  const SVG_W = 640;
  const X0 = 64;
  const X1 = 592;
  const SPAN_PX = X1 - X0;
  const mapX = (x: number) => X0 + (x / Math.max(0.1, activeBeam.L)) * SPAN_PX;

  const BEAM_Y = 78;
  const V_ZERO_Y = 205;
  const V_HALF_H = 54;
  const M_ZERO_Y = 345;
  const M_HALF_H = 56;

  const mapV = (v: number) => V_ZERO_Y - (v / Math.max(1, solved.vMaxAbs)) * V_HALF_H;
  const mapM = (m: number) => M_ZERO_Y - (m / Math.max(1, solved.mMaxAbs)) * M_HALF_H;

  // Build V and M polyline/polygon strings
  const { vLinePts, vAreaPts, mLinePts, mAreaPts } = useMemo(() => {
    const vPts: string[] = [];
    const mPts: string[] = [];
    solved.samples.forEach((s) => {
      const px = mapX(s.x).toFixed(1);
      vPts.push(`${px},${mapV(s.V).toFixed(1)}`);
      mPts.push(`${px},${mapM(s.M).toFixed(1)}`);
    });
    const firstX = mapX(0).toFixed(1);
    const lastX = mapX(activeBeam.L).toFixed(1);
    return {
      vLinePts: vPts.join(' '),
      vAreaPts: `${firstX},${V_ZERO_Y} ${vPts.join(' ')} ${lastX},${V_ZERO_Y}`,
      mLinePts: mPts.join(' '),
      mAreaPts: `${firstX},${M_ZERO_Y} ${mPts.join(' ')} ${lastX},${M_ZERO_Y}`,
    };
  }, [solved, activeBeam.L]);

  // Max intensity for distributed load scaling
  const maxDistW = useMemo(() => {
    let mx = 1;
    activeBeam.distLoads.forEach((d) => {
      mx = Math.max(mx, Math.abs(d.w1 * loadScale), Math.abs(d.w2 * loadScale));
    });
    return mx;
  }, [activeBeam.distLoads, loadScale]);

  const cursorPx = mapX(cursorX);

  return (
    <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
      {/* Header & Beam Navigation Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
            <Layers className="w-4 h-4 shrink-0" />
            <span>
              {uiLang === 'fa'
                ? 'آزمایشگاه جامع M7.3 · بانک ۴۸ تیر با رسم دینامیکی نمودارهای V و M'
                : 'M7.3 Interactive Library · All 48 Beam Configurations'}
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            <span className="font-mono-tabular text-teal-700 dark:text-teal-400 me-2">
              {activeBeam.code}
            </span>
            {langMode === 'en' ? activeBeam.titleEn : activeBeam.titleFa}
          </h2>
          {langMode === 'bi' && (
            <div className="text-xs text-slate-500 dark:text-slate-400" dir="ltr">
              {activeBeam.titleEn}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
 type="button"
 disabled={activeBeam.id <= 1}
 onClick={() => selectBeam(Math.max(1, activeBeam.id - 1))}
 className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap"
 >
            {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            <span>{uiLang === 'fa' ? 'تیر قبلی' : 'Prev Beam'}</span>
          </button>

          <span className="font-mono-tabular text-xs font-bold text-slate-700 dark:text-slate-200 px-2 whitespace-nowrap">
            {uiLang === 'fa' ? `تیر ${activeBeam.id} از ۴۸` : `Beam ${activeBeam.id} / 48`}
          </span>

          <button
 type="button"
 disabled={activeBeam.id >= 48}
 onClick={() => selectBeam(Math.min(48, activeBeam.id + 1))}
 className="px-3 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap"
 >
            <span>{uiLang === 'fa' ? 'تیر بعدی' : 'Next Beam'}</span>
            {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Family Filter Tabs + Search */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/70">
          {BEAM_48_FAMILIES.map((fam) => {
            const active = familyFilter === fam.id;
            return (
              <button
 key={fam.id}
 type="button"
 onClick={() => setFamilyFilter(fam.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
 active
 ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
 }`}
 >
                {uiLang === 'fa' ? `${fam.labelFa} (${fam.range})` : `${fam.labelEn} (${fam.range})`}
              </button>
            );
          })}
        </div>

        <div className="relative w-full xl:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={uiLang === 'fa' ? 'جستجوی شماره یا نوع بار (مثل مثلثی، گربر)...' : 'Filter 48 beams (e.g. Gerber, UDL, B14)...'}
            className="w-full ps-8 pe-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
          />
        </div>
      </div>

      {/* 48-Beam Interactive Grid Matrix */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-1.5">
        {filteredBeams.map((b) => {
          const isSel = b.id === activeBeam.id;
          return (
            <button
 key={b.id}
 type="button"
 onClick={() => selectBeam(b.id)}
 title={uiLang === 'fa' ? `${b.code}: ${b.titleFa}` : `${b.code}: ${b.titleEn}`}
 className={`px-2 py-2 rounded-lg border text-start transition-colors cursor-pointer flex flex-col justify-between gap-0.5 ${
 isSel
 ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-600'
 : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] hover:border-teal-500/60 text-slate-700 dark:text-slate-200'
 }`}
 >
              <span className="font-mono-tabular text-[11px] font-bold leading-none">
                {b.code}
              </span>
              <span
                className={`text-[10px] leading-tight truncate w-full ${
                  isSel ? 'text-teal-50' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {uiLang === 'fa' ? b.titleFa.split('·')[1]?.trim() || b.titleFa : b.titleEn.split('·')[1]?.trim() || b.titleEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Simulation Stage: Stacked Beam + V(x) + M(x) SVG | Step-by-Step Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main 7 cols: Synchronized Beam + V(x) + M(x) Diagram */}
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-slate-50 dark:bg-[#0C161A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <svg viewBox="0 0 640 430" className="w-full h-auto select-none" role="img" aria-label={`Beam ${activeBeam.code} V and M diagrams`}>
              <defs>
                <pattern id="b48-hatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1.4" />
                </pattern>
                <marker id="b48-arr-amber" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-amber-600 dark:fill-amber-400" />
                </marker>
                <marker id="b48-arr-teal" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-teal-700 dark:fill-teal-400" />
                </marker>
              </defs>

              {/* Band Separators & Axis Labels */}
              <text x="16" y="24" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">
                {uiLang === 'fa' ? `مدل بارگذاری (${activeBeam.code}, L=${activeBeam.L} m)` : `Loading (${activeBeam.code}, L=${activeBeam.L} m)`}
              </text>
              <line x1="20" y1="128" x2="620" y2="128" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />

              <text x="16" y="146" className="fill-teal-700 dark:fill-teal-400 font-mono-tabular text-[11px] font-bold">
                V (kN)
              </text>
              <line x1={X0} y1={V_ZERO_Y} x2={X1} y2={V_ZERO_Y} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.3" />
              <line x1="20" y1="272" x2="620" y2="272" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />

              <text x="16" y="290" className="fill-amber-700 dark:fill-amber-400 font-mono-tabular text-[11px] font-bold">
                M (kN·m)
              </text>
              <line x1={X0} y1={M_ZERO_Y} x2={X1} y2={M_ZERO_Y} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.3" />

              {/* Distributed Loads */}
              {activeBeam.distLoads.map((d, idx) => {
                const px1 = mapX(d.x1);
                const px2 = mapX(d.x2);
                const h1 = 8 + (Math.abs(d.w1 * loadScale) / maxDistW) * 28;
                const h2 = 8 + (Math.abs(d.w2 * loadScale) / maxDistW) * 28;
                const yTop1 = BEAM_Y - 8 - h1;
                const yTop2 = BEAM_Y - 8 - h2;
                const nArr = Math.max(3, Math.round((px2 - px1) / 36));
                return (
                  <g key={idx}>
                    <polygon
                      points={`${px1},${BEAM_Y - 8} ${px1},${yTop1} ${px2},${yTop2} ${px2},${BEAM_Y - 8}`}
                      className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400"
                      strokeWidth="1.5"
                    />
                    {Array.from({ length: nArr + 1 }, (_, k) => {
                      const f = k / nArr;
                      const ax = px1 + f * (px2 - px1);
                      const ayTop = yTop1 + f * (yTop2 - yTop1);
                      return (
                        <line
                          key={k}
                          x1={ax}
                          y1={ayTop}
                          x2={ax}
                          y2={BEAM_Y - 10}
                          className="stroke-amber-600 dark:stroke-amber-400"
                          strokeWidth="1.4"
                          markerEnd="url(#b48-arr-amber)"
                        />
                      );
                    })}
                    <text
                      x={(px1 + px2) / 2}
                      y={Math.min(yTop1, yTop2) - 5}
                      textAnchor="middle"
                      className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[10px] font-bold"
                    >
                      {d.w1 === d.w2
                        ? `w=${(d.w1 * loadScale).toFixed(0)} kN/m`
                        : `${(d.w1 * loadScale).toFixed(0)}→${(d.w2 * loadScale).toFixed(0)} kN/m`}
                    </text>
                  </g>
                );
              })}

              {/* Main Beam Body */}
              <rect
                x={X0}
                y={BEAM_Y - 6}
                width={SPAN_PX}
                height="12"
                rx="2"
                className="fill-teal-700/25 dark:fill-teal-400/25 stroke-teal-800 dark:stroke-teal-300"
                strokeWidth="2"
              />

              {/* Supports */}
              {activeBeam.supportKind === 'cantilever_left' || activeBeam.supportKind === 'gerber_cantilever' ? (
                <rect x={X0 - 12} y={BEAM_Y - 26} width="12" height="52" fill="url(#b48-hatch)" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
              ) : null}
              {activeBeam.supportKind === 'cantilever_right' ? (
                <rect x={X1} y={BEAM_Y - 26} width="12" height="52" fill="url(#b48-hatch)" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
              ) : null}

              {solved.reactions
                .filter((r) => r.kind === 'force')
                .map((r, i) => {
                  if (
                    (activeBeam.supportKind === 'cantilever_left' ||
                      activeBeam.supportKind === 'cantilever_right' ||
                      (activeBeam.supportKind === 'gerber_cantilever' && i === 0))
                  ) {
                    return null;
                  }
                  const sx = mapX(r.x);
                  const isPin = i === 0;
                  return (
                    <g key={r.label}>
                      {isPin ? (
                        <polygon points={`${sx},${BEAM_Y + 6} ${sx - 9},${BEAM_Y + 21} ${sx + 9},${BEAM_Y + 21}`} className="fill-teal-700 dark:fill-teal-400" />
                      ) : (
                        <circle cx={sx} cy={BEAM_Y + 13} r="6.5" className="fill-teal-700 dark:fill-teal-400" />
                      )}
                      <text x={sx} y={BEAM_Y + 34} textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[10px] font-bold">
                        <SvgSymText text={`${r.label}=${r.value.toFixed(1)}`} />
                      </text>
                    </g>
                  );
                })}

              {/* Internal Gerber Hinge */}
              {activeBeam.xHinge !== undefined && (
                <g>
                  <circle cx={mapX(activeBeam.xHinge)} cy={BEAM_Y} r="5.5" className="fill-white dark:fill-slate-900 stroke-rose-500" strokeWidth="2.4" />
                  <text x={mapX(activeBeam.xHinge)} y={BEAM_Y + 24} textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
                    Hinge
                  </text>
                </g>
              )}

              {/* Point Loads */}
              {activeBeam.pointLoads.map((pt, i) => {
                const px = mapX(pt.x);
                const P = pt.P * loadScale;
                const isUp = P < 0;
                return (
                  <g key={i}>
                    {isUp ? (
                      <line x1={px} y1={BEAM_Y + 42} x2={px} y2={BEAM_Y + 10} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.8" markerEnd="url(#b48-arr-amber)" />
                    ) : (
                      <line x1={px} y1={BEAM_Y - 46} x2={px} y2={BEAM_Y - 10} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.8" markerEnd="url(#b48-arr-amber)" />
                    )}
                    <text
                      x={px}
                      y={isUp ? BEAM_Y + 52 : BEAM_Y - 52}
                      textAnchor="middle"
                      className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[10px] font-bold"
                    >
                      {pt.label || 'P'}={Math.abs(P).toFixed(0)}kN
                    </text>
                  </g>
                );
              })}

              {/* Concentrated Couples */}
              {activeBeam.couples.map((cp, i) => {
                const cx = mapX(cp.x);
                const M = cp.M * loadScale;
                return (
                  <g key={i}>
                    <path
                      d={cp.dir === 'cw' ? `M ${cx - 14},${BEAM_Y - 16} A 16,16 0 1 1 ${cx + 14},${BEAM_Y + 14}` : `M ${cx + 14},${BEAM_Y - 16} A 16,16 0 1 0 ${cx - 14},${BEAM_Y + 14}`}
                      fill="none"
                      className="stroke-rose-500"
                      strokeWidth="2.4"
                      markerEnd="url(#b48-arr-teal)"
                    />
                    <text x={cx} y={BEAM_Y - 26} textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
                      M₀={M.toFixed(0)}
                    </text>
                  </g>
                );
              })}

              {/* Shear Diagram V(x) */}
              <polygon points={vAreaPts} className="fill-teal-600/20 dark:fill-teal-400/20" />
              <polyline points={vLinePts} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.4" strokeLinejoin="round" />

              {/* Bending Moment Diagram M(x) */}
              <polygon points={mAreaPts} className="fill-amber-500/20 dark:fill-amber-400/20" />
              <polyline points={mLinePts} fill="none" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.6" strokeLinejoin="round" />

              {/* Key Point Dots on V & M */}
              {solved.keyPoints.map((kp) => {
                const kx = mapX(kp.x);
                const isActive = kp.index === safeKeyIdx && probeX === null;
                return (
                  <g key={kp.index}>
                    <circle
                      cx={kx}
                      cy={mapV(kp.vRight)}
                      r={isActive ? 5 : 3}
                      className={isActive ? 'fill-rose-500 stroke-white dark:stroke-slate-900' : 'fill-teal-700 dark:fill-teal-300'}
                      strokeWidth={isActive ? 1.6 : 0}
                    />
                    <circle
                      cx={kx}
                      cy={mapM(kp.mRight)}
                      r={isActive ? 5 : 3}
                      className={isActive ? 'fill-rose-500 stroke-white dark:stroke-slate-900' : 'fill-amber-600 dark:fill-amber-300'}
                      strokeWidth={isActive ? 1.6 : 0}
                    />
                  </g>
                );
              })}

              {/* Active Synchronized Diagnostic Cursor */}
              <line
                x1={cursorPx}
                y1={28}
                x2={cursorPx}
                y2={410}
                strokeDasharray="4 3"
                className="stroke-rose-500"
                strokeWidth="1.6"
              />
              <text x={Math.min(585, Math.max(70, cursorPx))} y="422" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-bold">
                x = {cursorX.toFixed(2)} m · V = {probeSample.V.toFixed(1)} kN · M = {probeSample.M.toFixed(1)} kN·m
              </text>
            </svg>
          </div>

          {/* Live Sliders: Section Probe x & Load Multiplier */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                  <span>{uiLang === 'fa' ? 'کاوشگر مقطع x روی دهانه' : 'Section Cut Probe x'}</span>
                </span>
                <span dir="ltr" className="font-mono-tabular font-bold text-rose-600 dark:text-rose-400">
                  {cursorX.toFixed(2)} / {activeBeam.L} m
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={activeBeam.L}
                step={0.05}
                value={cursorX}
                onChange={(e) => {
                  setIsAutoStepping(false);
                  setProbeX(parseFloat(e.target.value));
                }}
                aria-label="Beam x probe"
                className="w-full accent-rose-500 h-1.5 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {uiLang === 'fa' ? 'ضریب شدت بارگذاری' : 'Load Intensity Scale'}
                </span>
                <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                  {loadScale.toFixed(2)}×
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={loadScale}
                onChange={(e) => setLoadScale(parseFloat(e.target.value))}
                aria-label="Beam load multiplier"
                className="w-full accent-teal-700 h-1.5 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right 5 cols: Step-by-Step Key Point Explanations & Equilibrium Summary */}
        <div className="lg:col-span-5 space-y-4">
          {/* Active Key-Point Walkthrough Card */}
          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-xs font-bold text-teal-700 dark:text-teal-400">
                {uiLang === 'fa'
                  ? `نقطه کلیدی ${safeKeyIdx + 1} از ${solved.keyPoints.length}`
                  : `Key Point ${safeKeyIdx + 1} of ${solved.keyPoints.length}`}
              </span>

              <div className="flex items-center gap-1.5">
                <button
 type="button"
 onClick={() => {
 setProbeX(null);
 setIsAutoStepping((p) => !p);
 }}
 className="px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white flex items-center gap-1 cursor-pointer"
 >
                  {isAutoStepping ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isAutoStepping ? (uiLang === 'fa' ? 'توقف' : 'Pause') : uiLang === 'fa' ? 'پخش گام‌ها' : 'Step Play'}</span>
                </button>
                <button
 type="button"
 onClick={() => {
 setIsAutoStepping(false);
 setProbeX(null);
 setActiveKeyIdx(0);
 }}
 className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer"
 title={uiLang === 'fa' ? 'بازگشت به نقطه اول' : 'Reset steps'}
 >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                <RichMathText text={langMode === 'en' ? activeKeyPoint.tagEn : activeKeyPoint.tagFa} />
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                <RichMathText text={langMode === 'en' ? activeKeyPoint.explainEn : activeKeyPoint.explainFa} />
              </p>
              {langMode === 'bi' && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed" dir="ltr">
                  <RichMathText text={activeKeyPoint.explainEn} />
                </p>
              )}
            </div>

            <div dir="ltr" className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 font-mono-tabular text-xs font-bold text-teal-700 dark:text-teal-300 text-center">
              <RichMathText text={activeKeyPoint.formulaStr} />
            </div>

            {/* Key-point Prev/Next */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
 type="button"
 disabled={safeKeyIdx === 0}
 onClick={() => {
 setIsAutoStepping(false);
 setProbeX(null);
 setActiveKeyIdx((i) => Math.max(0, i - 1));
 }}
 className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40 cursor-pointer"
 >
                {uiLang === 'fa' ? 'نقطه قبلی' : 'Prev Point'}
              </button>
              <button
 type="button"
 disabled={safeKeyIdx >= solved.keyPoints.length - 1}
 onClick={() => {
 setIsAutoStepping(false);
 setProbeX(null);
 setActiveKeyIdx((i) => Math.min(solved.keyPoints.length - 1, i + 1));
 }}
 className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white disabled:opacity-40 cursor-pointer"
 >
                {uiLang === 'fa' ? 'نقطه کلیدی بعدی' : 'Next Point'}
              </button>
            </div>
          </div>

          {/* All Key Points Table (Click any row to inspect!) */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-3.5 py-2 bg-slate-100/80 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between">
              <span>{uiLang === 'fa' ? 'جدول نقاط کلیدی نمودار V و M' : 'V & M Diagram Key Points'}</span>
              <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                <RichMathText text={`|V|_max=${solved.vMaxAbs.toFixed(1)} kN · |M|_max=${solved.mMaxAbs.toFixed(1)} kN·m`} />
              </span>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto">
              {solved.keyPoints.map((kp) => {
                const isSel = kp.index === safeKeyIdx && probeX === null;
                return (
                  <button
 key={kp.index}
 type="button"
 onClick={() => {
 setIsAutoStepping(false);
 setProbeX(null);
 setActiveKeyIdx(kp.index);
 }}
 className={`w-full text-start px-3.5 py-2 text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
 isSel
 ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200 font-semibold'
 : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
 }`}
 >
                    <span className="truncate">{uiLang === 'fa' ? kp.tagFa : kp.tagEn}</span>
                    <span dir="ltr" className="font-mono-tabular text-[11px] shrink-0">
                      V={kp.vRight.toFixed(1)} · M={kp.mRight.toFixed(1)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Static Equilibrium Reactions Strip */}
          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-xs space-y-1">
            <div className="font-bold text-slate-800 dark:text-slate-100">
              <RichMathText text={uiLang === 'fa' ? solved.equilibriumSummaryFa : solved.equilibriumSummaryEn} />
            </div>
            <div className="text-slate-500 dark:text-slate-400">
              {langMode === 'en' ? activeBeam.descEn : activeBeam.descFa}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
