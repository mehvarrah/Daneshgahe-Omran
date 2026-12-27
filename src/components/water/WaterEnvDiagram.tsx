/**
 * Parametric Engineering Diagrams for Faculty 8 (Water Resources, Hydraulics & Environmental Engineering)
 * Pure crisp SVG schematics with live hydraulic geometry, Specific Energy E(y), GVF profiles,
 * Hardy-Cross 2-loop networks, and proper <SvgSymText> math subscripts.
 */

import React from 'react';
import { SvgSymText } from '../lesson/TextbookMath';
import {
  solveHardyCrossTwoLoop,
  solveSpecificEnergyAndGvf,
} from '../../lib/fluids/water_env_calculator';

export type WaterEnvDiagramType =
  | 'water_pipe_egl'
  | 'water_open_channel'
  | 'water_hydraulic_jump'
  | 'water_treatment_basin'
  | 'water_do_sag'
  | 'water_gvf_profile'
  | 'water_hardy_cross'
  | 'water_scs_hydrograph'
  | 'water_groundwater_well'
  | 'water_sewer_profile'
  | 'water_fm_ch01_continuum'
  | 'water_fm_ch02_viscosity'
  | 'water_fm_ch03_hydrostatics'
  | 'water_fm_ch04_kinematics';

interface WaterEnvDiagramProps {
  type: WaterEnvDiagramType | string;
  params?: Record<string, number>;
  lang?: 'fa' | 'en';
}

const SvgLabel: React.FC<{
  x: number | string;
  y: number | string;
  text: string;
  fontSize?: number | string;
  fontWeight?: number | string;
  fill?: string;
  textAnchor?: 'start' | 'middle' | 'end';
  className?: string;
}> = ({ x, y, text, fontSize, fontWeight, fill, textAnchor, className }) => (
  <text x={x} y={y} fontSize={fontSize} fontWeight={fontWeight} fill={fill} textAnchor={textAnchor} className={className}>
    <SvgSymText text={text} />
  </text>
);

export const WaterEnvDiagram: React.FC<WaterEnvDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const isFa = lang === 'fa';

  const frame = (title: string, children: React.ReactNode) => (
    <div className="w-full rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0D1A26] p-3">
      <div className="text-[11px] font-semibold text-[#173B59] dark:text-[#7DB4DD] mb-2 flex items-center justify-between gap-2">
        <span>{title}</span>
        <span dir="ltr" className="font-mono-tabular text-[10px] text-[#4A6170] dark:text-[#9CB0BF]">
          CE-800 · SI
        </span>
      </div>
      <svg
        viewBox="0 0 460 220"
        className="w-full h-auto max-h-[250px] select-none"
        role="img"
        aria-label={title}
      >
        <defs>
          <marker id="waterArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
          </marker>
          <marker id="redArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626" />
          </marker>
          <marker id="amberArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
          </marker>
          <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.20" />
          </linearGradient>
        </defs>
        {children}
      </svg>
    </div>
  );

  if (type === 'water_pipe_egl') {
    const D = Math.max(50, params.D_mm ?? 300);
    const Q = Math.max(1, params.Q_Ls ?? 110);
    const area = (Math.PI * Math.pow(D / 1000, 2)) / 4;
    const vel = (Q / 1000) / area;
    const hv = (vel * vel) / (2 * 9.81);
    const pipeH = Math.max(12, Math.min(26, D / 22));
    const pipeY = 148 - pipeH / 2;
    const eglGap = Math.max(12, Math.min(28, hv * 12));

    return frame(
      isFa ? 'خط انرژی کل (EGL)، خط هیدرولیک (HGL) و افت اصطکاکی لوله' : 'Pipe Flow EGL, HGL & Head Loss Schematic',
      <>
        <rect x="26" y="42" width="60" height="142" fill="url(#waterGrad)" stroke="#0284C7" strokeWidth="1.8" />
        <line x1="26" y1="54" x2="86" y2="54" stroke="#0369A1" strokeWidth="2.2" />
        <text x="56" y="34" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#173B59" className="dark:fill-slate-200">
          {isFa ? 'مخزن بالادست' : 'Reservoir'}
        </text>
        <rect x="86" y={pipeY} width="322" height={pipeH} fill="#0EA5E9" fillOpacity="0.28" stroke="#0369A1" strokeWidth="1.8" />
        <line x1="120" y1={148} x2="220" y2={148} stroke="#0284C7" strokeWidth="1.6" markerEnd="url(#waterArr)" />
        {/* EGL */}
        <line x1="86" y1="54" x2="408" y2="96" stroke="#DC2626" strokeWidth="2" strokeDasharray="6 3" />
        <text x="308" y="69" fontSize="10" fontWeight="700" fill="#DC2626">
          EGL (z + p/γ + V²/2g)
        </text>
        {/* HGL */}
        <line x1="86" y1={54 + eglGap} x2="408" y2={96 + eglGap} stroke="#0284C7" strokeWidth="2" />
        <text x="298" y={108 + eglGap} fontSize="10" fontWeight="700" fill="#0284C7">
          HGL (z + p/γ)
        </text>
        {/* Velocity head V^2/2g */}
        <line x1="205" y1="70" x2="205" y2={70 + eglGap} stroke="#D97706" strokeWidth="1.5" />
        <SvgLabel x="212" y={73 + eglGap / 2} fontSize="9.5" fontWeight="700" fill="#D97706" text="V²/(2g)" />
        {/* Total head loss */}
        <line x1="86" y1="54" x2="408" y2="54" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="408" y1="54" x2="408" y2="96" stroke="#DC2626" strokeWidth="1.8" markerEnd="url(#redArr)" />
        <SvgLabel x="414" y="79" fontSize="10" fontWeight="700" fill="#DC2626" text="h_L" />
        <text x="247" y="198" textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155" className="dark:fill-slate-300">
          {`D = ${D.toFixed(0)} mm · Q = ${Q.toFixed(0)} L/s · V = ${vel.toFixed(2)} m/s`}
        </text>
      </>
    );
  }

  if (type === 'water_open_channel') {
    const b = Math.max(0.2, params.b_m ?? 3.5);
    const y = Math.max(0.1, params.y_m ?? 1.4);
    const z = Math.max(0, params.z_side ?? 1.5);
    const T = b + 2 * z * y;
    const A = (b + z * y) * y;
    const P = b + 2 * y * Math.sqrt(1 + z * z);
    const R = A / P;

    // Parametric polygon scaling cleanly inside [70..390] x [50..168]
    const totalTop = Math.max(T * 1.25, b + 0.5);
    const scaleX = Math.min(280 / totalTop, 70);
    const scaleY = Math.min(95 / (y * 1.25), 55);
    const cx = 230;
    const botY = 166;
    const waterY = botY - y * scaleY;
    const bankY = Math.max(40, waterY - 22);
    const halfB = (b * scaleX) / 2;
    const halfT = (T * scaleX) / 2;
    const halfBank = halfB + z * ((botY - bankY) / scaleY) * scaleX;

    return frame(
      isFa ? 'مقطع هندسی زنده کانال باز ذوزنقه‌ای (مانینگ و فرود)' : 'Live Parametric Trapezoidal Open Channel',
      <>
        {/* Channel earth/concrete lining */}
        <polyline
          points={`${cx - halfBank - 28},${bankY} ${cx - halfBank},${bankY} ${cx - halfB},${botY} ${cx + halfB},${botY} ${cx + halfBank},${bankY} ${cx + halfBank + 28},${bankY}`}
          fill="none"
          stroke="#475569"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Water prism */}
        <polygon
          points={`${cx - halfT},${waterY} ${cx + halfT},${waterY} ${cx + halfB},${botY} ${cx - halfB},${botY}`}
          fill="url(#waterGrad)"
          stroke="#0284C7"
          strokeWidth="2"
        />
        {/* Free surface triangle symbol */}
        <polygon points={`${cx},${waterY} ${cx - 6},${waterY - 8} ${cx + 6},${waterY - 8}`} fill="#0284C7" />
        {/* Depth y dimension */}
        <line x1={cx} y1={waterY} x2={cx} y2={botY} stroke="#0369A1" strokeWidth="1.6" strokeDasharray="3 2" />
        <text x={cx + 8} y={(waterY + botY) / 2 + 3} fontSize="10" fontWeight="700" fill="#0369A1">
          {`y = ${y.toFixed(2)} m`}
        </text>
        {/* Top width T */}
        <line x1={cx - halfT} y1={bankY - 8} x2={cx + halfT} y2={bankY - 8} stroke="#0284C7" strokeWidth="1.2" />
        <text x={cx} y={bankY - 12} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0284C7">
          {`T = ${T.toFixed(2)} m`}
        </text>
        {/* Bottom width b */}
        <line x1={cx - halfB} y1={botY + 12} x2={cx + halfB} y2={botY + 12} stroke="#173B59" strokeWidth="1.2" />
        <text x={cx} y={botY + 24} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#173B59" className="dark:fill-slate-200">
          {`b = ${b.toFixed(2)} m`}
        </text>
        {/* Side slope triangle */}
        <text x={Math.min(438, cx + halfT + 14)} y={(waterY + botY) / 2} fontSize="9.5" fontWeight="700" fill="#D97706">
          {`${z.toFixed(1)}H:1V`}
        </text>
        <text x="230" y="208" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569" className="dark:fill-slate-300">
          {`A = ${A.toFixed(2)} m² · P = ${P.toFixed(2)} m · R_h = ${R.toFixed(2)} m`}
        </text>
      </>
    );
  }

  if (type === 'water_hydraulic_jump') {
    const y1 = Math.max(0.05, params.y1_jump_m ?? 0.42);
    const v1 = Math.max(0.5, params.v1_jump_mps ?? 7.8);
    const Fr1 = v1 / Math.sqrt(9.81 * y1);
    const y2 = Fr1 > 1 ? 0.5 * y1 * (Math.sqrt(1 + 8 * Fr1 * Fr1) - 1) : y1;
    const dE = Fr1 > 1 ? Math.pow(y2 - y1, 3) / (4 * y1 * y2) : 0;

    const maxH = Math.max(y2 * 1.25, 1.5);
    const scaleY = 100 / maxH;
    const apronY = 174;
    const y1Px = Math.max(8, Math.min(85, y1 * scaleY));
    const y2Px = Math.max(y1Px + 6, Math.min(105, y2 * scaleY));

    return frame(
      isFa ? 'جهش هیدرولیکی بلانژه و استهلاک انرژی در حوضچه آرامش' : 'Live Belanger Hydraulic Jump & Energy Loss',
      <>
        <line x1="24" y1={apronY} x2="436" y2={apronY} stroke="#334155" strokeWidth="3" />
        {/* Supercritical inflow */}
        <rect x="28" y={apronY - y1Px} width="132" height={y1Px} fill="#38BDF8" fillOpacity="0.45" />
        {/* Turbulent roller */}
        <path
          d={`M160 ${apronY - y1Px} Q 190 ${apronY - y2Px - 14}, 228 ${apronY - y2Px} L 432 ${apronY - y2Px} L 432 ${apronY} L 160 ${apronY} Z`}
          fill="url(#waterGrad)"
        />
        <path
          d={`M28 ${apronY - y1Px} L160 ${apronY - y1Px} Q192 ${apronY - y2Px - 12}, 228 ${apronY - y2Px} L432 ${apronY - y2Px}`}
          fill="none"
          stroke="#0284C7"
          strokeWidth="2.4"
        />
        {/* EGL drop across jump */}
        <line x1="34" y1="36" x2="175" y2="36" stroke="#DC2626" strokeWidth="1.8" strokeDasharray="5 3" />
        <line x1="175" y1="36" x2="232" y2="66" stroke="#DC2626" strokeWidth="1.8" strokeDasharray="5 3" />
        <line x1="232" y1="66" x2="424" y2="66" stroke="#DC2626" strokeWidth="1.8" strokeDasharray="5 3" />
        <line x1="395" y1="36" x2="395" y2="66" stroke="#DC2626" strokeWidth="1.6" markerEnd="url(#redArr)" />
        <SvgLabel x="403" y="54" fontSize="9.5" fontWeight="700" fill="#DC2626" text={`ΔE=${dE.toFixed(2)}m`} />
        <text x="86" y={apronY - y1Px - 8} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369A1">
          {`y₁=${y1.toFixed(2)}m (Fr₁=${Fr1.toFixed(2)})`}
        </text>
        <text x="328" y={apronY - y2Px - 8} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369A1">
          {`y₂ = ${y2.toFixed(2)} m (Subcritical)`}
        </text>
        <text x="196" y={apronY - y2Px * 0.45} textAnchor="middle" fontSize="9" fontWeight="700" fill="#D97706">
          {isFa ? 'غلتک متلاطم' : 'Jump Roller'}
        </text>
        <text x="230" y="204" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569" className="dark:fill-slate-300">
          {`L_j ≈ ${(6 * y2).toFixed(1)} m · y₂/y₁ = ${(y2 / y1).toFixed(2)}`}
        </text>
      </>
    );
  }

  if (type === 'water_gvf_profile') {
    const Q = Math.max(0.2, params.Q_gvf_m3s ?? 12);
    const b = Math.max(0.2, params.b_m ?? 3.5);
    const z = Math.max(0, params.z_side ?? 1.5);
    const S0 = params.S0_slope ?? 0.0012;
    const n = Math.max(0.008, params.n_manning ?? 0.015);
    const yCtrl = Math.max(0.15, params.y_ctrl_m ?? 2.1);

    const gvf = solveSpecificEnergyAndGvf({
      Q_m3s: Q,
      b_m: b,
      z_side: z,
      S0_slope: S0,
      n_manning: n,
      y_ctrl_m: yCtrl,
    });

    // Left panel: Specific Energy curve E(y) in x=[38..198], y=[34..182]
    const maxY = Math.max(gvf.yc * 2.8, (gvf.yn ?? gvf.yc) * 1.4, yCtrl * 1.35);
    const maxE = Math.max(gvf.E_curr * 1.45, gvf.Emin * 2.4, maxY * 1.15);
    const mapEx = (eVal: number) => 38 + Math.min(1, Math.max(0, eVal / maxE)) * 155;
    const mapEy = (yVal: number) => 182 - Math.min(1, Math.max(0, yVal / maxY)) * 145;

    const polyPts = gvf.curvePoints
      .map((p) => `${mapEx(p.E).toFixed(1)},${mapEy(p.y).toFixed(1)}`)
      .join(' ');
    const diagMax = Math.min(maxY, maxE);

    // Right panel: GVF longitudinal reach x=[232..442], bed slope
    const bedY1 = 156;
    const bedY2 = S0 >= 0 ? 178 : 148;
    const gvfScale = 95 / Math.max(maxY, 1.5);
    const ynOff = (gvf.yn ?? gvf.yc) * gvfScale;
    const ycOff = gvf.yc * gvfScale;
    const yCurrOff = Math.min(108, yCtrl * gvfScale);

    // Shape GVF curve qualitatively by profileCode
    const isRising = gvf.dyDx > 0;
    const wsStartY = bedY1 - (isRising ? Math.min(ynOff, yCurrOff * 0.72) : Math.max(ynOff, yCurrOff * 1.15));
    const wsEndY = bedY2 - yCurrOff;

    return frame(
      isFa
        ? `نمودار زنده انرژی مخصوص E(y) و پروفیل متغیر تدریجی (${gvf.profileCode})`
        : `Live Specific Energy E(y) & GVF Profile (${gvf.profileCode})`,
      <>
        {/* LEFT PANEL: Specific Energy Curve E(y) */}
        <line x1="38" y1="32" x2="38" y2="182" stroke="#475569" strokeWidth="1.5" />
        <line x1="38" y1="182" x2="200" y2="182" stroke="#475569" strokeWidth="1.5" />
        {/* 45-degree E = y asymptote */}
        <line
          x1={mapEx(0)}
          y1={mapEy(0)}
          x2={mapEx(diagMax)}
          y2={mapEy(diagMax)}
          stroke="#94A3B8"
          strokeWidth="1.1"
          strokeDasharray="3 3"
        />
        {/* E(y) Curve */}
        <polyline points={polyPts} fill="none" stroke="#0284C7" strokeWidth="2.3" />
        {/* Critical point */}
        <circle cx={mapEx(gvf.Emin)} cy={mapEy(gvf.yc)} r="4" fill="#DC2626" />
        <SvgLabel x={mapEx(gvf.Emin) + 6} y={mapEy(gvf.yc) + 3} fontSize="8.8" fontWeight="700" fill="#DC2626" text={`(E_min, y_c)`} />
        {/* Current depth & alternate depth vertical line */}
        <line
          x1={mapEx(gvf.E_curr)}
          y1={mapEy(yCtrl)}
          x2={mapEx(gvf.E_curr)}
          y2={gvf.yAlt ? mapEy(gvf.yAlt) : 182}
          stroke="#D97706"
          strokeWidth="1.3"
          strokeDasharray="3 2"
        />
        <circle cx={mapEx(gvf.E_curr)} cy={mapEy(yCtrl)} r="4" fill="#059669" />
        {gvf.yAlt && <circle cx={mapEx(gvf.E_curr)} cy={mapEy(gvf.yAlt)} r="3.5" fill="#D97706" />}
        <text x="118" y="200" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155" className="dark:fill-slate-300">
          E = y + V²/(2g)
        </text>
        <text x="20" y="108" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155" className="dark:fill-slate-300" transform="rotate(-90 20 108)">
          y (m)
        </text>

        {/* DIVIDER */}
        <line x1="216" y1="24" x2="216" y2="204" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />

        {/* RIGHT PANEL: GVF Longitudinal Profile */}
        <line x1="232" y1={bedY1} x2="438" y2={bedY2} stroke="#334155" strokeWidth="2.8" />
        {/* Normal depth line y_n */}
        {gvf.yn !== null && (
          <>
            <line x1="232" y1={bedY1 - ynOff} x2="438" y2={bedY2 - ynOff} stroke="#059669" strokeWidth="1.3" strokeDasharray="5 3" />
            <SvgLabel x="236" y={bedY1 - ynOff - 4} fontSize="9" fontWeight="700" fill="#059669" text={`y_n=${gvf.yn.toFixed(2)}`} />
          </>
        )}
        {/* Critical depth line y_c */}
        <line x1="232" y1={bedY1 - ycOff} x2="438" y2={bedY2 - ycOff} stroke="#DC2626" strokeWidth="1.3" strokeDasharray="3 3" />
        <SvgLabel x="236" y={bedY1 - ycOff + 11} fontSize="9" fontWeight="700" fill="#DC2626" text={`y_c=${gvf.yc.toFixed(2)}`} />
        {/* Actual GVF Water Surface Curve */}
        <path
          d={`M232 ${wsStartY.toFixed(1)} Q 355 ${(wsStartY * 0.65 + wsEndY * 0.35).toFixed(1)}, 438 ${wsEndY.toFixed(1)}`}
          fill="none"
          stroke="#0284C7"
          strokeWidth="2.6"
        />
        <text x="335" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0284C7">
          {`Profile ${gvf.profileCode} · Fr = ${gvf.Fr_curr.toFixed(2)}`}
        </text>
        <text x="335" y="200" textAnchor="middle" fontSize="9" fontWeight="600" fill="#475569" className="dark:fill-slate-300">
          {`S₀ = ${S0.toFixed(4)} · y = ${yCtrl.toFixed(2)} m`}
        </text>
      </>
    );
  }

  if (type === 'water_hardy_cross') {
    const hc = solveHardyCrossTwoLoop({
      Q_in_Ls: Math.max(10, params.Q_in_Ls ?? 160),
      D_main_mm: Math.max(50, params.D_main_mm ?? 300),
      D_branch_mm: Math.max(50, params.D_branch_mm ?? 200),
      L_loop_m: Math.max(50, params.L_loop_m ?? 400),
      C_hw: Math.max(60, params.C_hw ?? 120),
      c_wave_mps: Math.max(200, params.c_wave_mps ?? 1050),
      t_close_s: Math.max(0.1, params.t_close_s ?? 1.2),
    });

    // Nodes: A(80,58), B(230,58), E(380,58), D(80,158), C(230,158), F(380,158)
    const nodes = [
      { id: 'A', x: 80, y: 58, q: `+${(params.Q_in_Ls ?? 160).toFixed(0)} L/s` },
      { id: 'B', x: 230, y: 58, q: '−25%' },
      { id: 'E', x: 380, y: 58, q: '−30%' },
      { id: 'D', x: 80, y: 158, q: '−20%' },
      { id: 'C', x: 230, y: 158, q: '0' },
      { id: 'F', x: 380, y: 158, q: '−25%' },
    ];
    const p = hc.pipes;

    return frame(
      isFa ? 'شبکه حلقوی ۲حلقه‌ای هاردی‌کراس (توازن دبی) و ضربه قوچ' : '2-Loop Hardy-Cross Balanced Network & Water Hammer',
      <>
        {/* Pipes */}
        <line x1="80" y1="58" x2="230" y2="58" stroke="#0284C7" strokeWidth="3.2" />
        <line x1="80" y1="58" x2="80" y2="158" stroke="#0284C7" strokeWidth="3.2" />
        <line x1="230" y1="58" x2="230" y2="158" stroke="#D97706" strokeWidth="2.8" strokeDasharray="5 2" />
        <line x1="80" y1="158" x2="230" y2="158" stroke="#0284C7" strokeWidth="2.4" />
        <line x1="230" y1="58" x2="380" y2="58" stroke="#0284C7" strokeWidth="2.4" />
        <line x1="380" y1="58" x2="380" y2="158" stroke="#0284C7" strokeWidth="2.4" />
        <line x1="230" y1="158" x2="380" y2="158" stroke="#0284C7" strokeWidth="2.4" />

        {/* Pipe flow labels */}
        <text x="155" y="48" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#0369A1">{`P1: ${p[0].Q_Ls.toFixed(1)} L/s`}</text>
        <text x="42" y="112" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#0369A1">{`P2: ${p[1].Q_Ls.toFixed(1)}`}</text>
        <text x="236" y="112" fontSize="9.2" fontWeight="700" fill="#D97706">{`P3: ${p[2].Q_Ls.toFixed(1)}`}</text>
        <text x="155" y="174" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#0369A1">{`P4: ${p[3].Q_Ls.toFixed(1)} L/s`}</text>
        <text x="305" y="48" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#0369A1">{`P5: ${p[4].Q_Ls.toFixed(1)} L/s`}</text>
        <text x="418" y="112" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#0369A1">{`P6: ${p[5].Q_Ls.toFixed(1)}`}</text>
        <text x="305" y="174" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#0369A1">{`P7: ${p[6].Q_Ls.toFixed(1)} L/s`}</text>

        {/* Loop Labels */}
        <text x="155" y="108" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748B">LOOP 1</text>
        <text x="305" y="108" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748B">LOOP 2</text>

        {/* Nodes */}
        {nodes.map((nd) => (
          <g key={nd.id}>
            <circle cx={nd.x} cy={nd.y} r="10" fill={nd.id === 'A' ? '#059669' : '#173B59'} />
            <text x={nd.x} y={nd.y + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
              {nd.id}
            </text>
          </g>
        ))}

        <text x="230" y="204" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={hc.isRapidClosure ? '#DC2626' : '#059669'}>
          {`Iter: ${hc.iterations} · ΔH_surge = ${hc.deltaH_surge_m.toFixed(1)} m (${hc.isRapidClosure ? 'Rapid Valve Closure' : 'Gradual Closure'})`}
        </text>
      </>
    );
  }

  if (type === 'water_treatment_basin') {
    const L = Math.max(5, params.L_tank_m ?? 32);
    const H = Math.max(1.5, params.H_tank_m ?? 3.6);
    return frame(
      isFa ? 'حوض ته‌نشینی مستطیلی ایده‌آل هازن (SOR = Q / A_s)' : 'Ideal Rectangular Clarifier (Hazen SOR)',
      <>
        <rect x="44" y="54" width="356" height="106" fill="url(#waterGrad)" stroke="#0284C7" strokeWidth="2" />
        <line x1="78" y1="54" x2="78" y2="154" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="364" y1="54" x2="364" y2="154" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="78" y1="62" x2="364" y2="154" stroke="#DC2626" strokeWidth="2" markerEnd="url(#redArr)" />
        <line x1="78" y1="88" x2="255" y2="154" stroke="#059669" strokeWidth="1.6" strokeDasharray="4 2" markerEnd="url(#waterArr)" />
        <SvgLabel x="236" y="102" fontSize="9.5" fontWeight="700" fill="#DC2626" text="v_s = SOR = Q/(L·W)" />
        <text x="222" y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="#173B59" className="dark:fill-slate-200">
          {`L = ${L.toFixed(1)} m · H = ${H.toFixed(1)} m`}
        </text>
        <text x="61" y="112" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0369A1">{isFa ? 'ورودی' : 'Inlet'}</text>
        <text x="382" y="112" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0369A1">{isFa ? 'سرریز' : 'Weir'}</text>
        <text x="222" y="192" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569" className="dark:fill-slate-300">
          {isFa ? 'منطقه لجن‌جمع‌کنی کف حوض (ذرات با v_s ≥ SOR به طور کامل حذف می‌شوند)' : 'Sludge Zone (All discrete particles with v_s ≥ SOR settle cleanly)'}
        </text>
      </>
    );
  }

  if (type === 'water_do_sag') {
    const DOsat = params.DO_sat_mgL ?? 9.1;
    return frame(
      isFa ? 'منحنی افت و بازیابی اکسیژن محلول رودخانه (استریتر–فلپس)' : 'Streeter-Phelps River Dissolved Oxygen Sag Curve',
      <>
        <line x1="48" y1="30" x2="48" y2="178" stroke="#475569" strokeWidth="1.6" />
        <line x1="48" y1="178" x2="424" y2="178" stroke="#475569" strokeWidth="1.6" />
        <line x1="48" y1="48" x2="420" y2="48" stroke="#0284C7" strokeWidth="1.4" strokeDasharray="5 3" />
        <SvgLabel x="394" y="42" fontSize="9.2" fontWeight="700" fill="#0284C7" text={`DO_sat = ${DOsat.toFixed(1)}`} />
        <line x1="48" y1="126" x2="420" y2="126" stroke="#DC2626" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="382" y="121" textAnchor="end" fontSize="9" fontWeight="700" fill="#DC2626">
          {isFa ? 'حد اکولوژیک آبزیان (4 mg/L)' : 'Aquatic Limit (4 mg/L)'}
        </text>
        <path d="M48 74 C 110 158, 185 158, 255 112 C 315 74, 370 58, 420 52" fill="none" stroke="#059669" strokeWidth="2.6" />
        <circle cx="152" cy="144" r="4.5" fill="#DC2626" />
        <line x1="152" y1="48" x2="152" y2="144" stroke="#DC2626" strokeWidth="1.4" strokeDasharray="3 2" />
        <SvgLabel x="160" y="96" fontSize="9.5" fontWeight="700" fill="#DC2626" text="D_c (Critical)" />
        <SvgLabel x="152" y="194" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#173B59" text="t_c" />
        <text x="350" y="194" fontSize="9.5" fontWeight="600" fill="#475569" className="dark:fill-slate-300">
          {isFa ? 'زمان سفر در رودخانه (t)' : 'Stream Travel Time (t)'}
        </text>
      </>
    );
  }

  if (type === 'water_scs_hydrograph') {
    return frame(
      isFa ? 'هیدروگراف سیلاب حوضه (زمان تمرکز t_c و دبی اوج Q_p)' : 'Catchment Flood Hydrograph (t_c & Peak Discharge Q_p)',
      <>
        <line x1="50" y1="30" x2="50" y2="178" stroke="#475569" strokeWidth="1.6" />
        <line x1="50" y1="178" x2="424" y2="178" stroke="#475569" strokeWidth="1.6" />
        <path d="M50 174 C 102 170, 145 50, 188 48 C 232 48, 286 156, 412 174" fill="url(#waterGrad)" stroke="#0284C7" strokeWidth="2.5" />
        <line x1="188" y1="48" x2="188" y2="178" stroke="#DC2626" strokeWidth="1.4" strokeDasharray="4 3" />
        <circle cx="188" cy="48" r="4.5" fill="#DC2626" />
        <SvgLabel x="198" y="46" fontSize="10" fontWeight="700" fill="#DC2626" text="Q_p" />
        <SvgLabel x="188" y="195" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#173B59" text="t_p ≈ 0.6 t_c + D/2" />
      </>
    );
  }

  if (type === 'water_groundwater_well') {
    return frame(
      isFa ? 'مخروط افت چاه پمپاژ در سفره محصور (معادله تیئم)' : 'Confined Aquifer Pumping Cone of Depression (Thiem)',
      <>
        <rect x="30" y="128" width="400" height="58" fill="url(#waterGrad)" stroke="#0284C7" strokeWidth="1.5" />
        <line x1="30" y1="54" x2="430" y2="54" stroke="#64748B" strokeWidth="1.3" strokeDasharray="5 3" />
        <path d="M30 56 Q 170 64, 218 118 M 430 56 Q 290 64, 242 118" fill="none" stroke="#0284C7" strokeWidth="2.4" />
        <rect x="218" y="34" width="24" height="152" fill="#334155" fillOpacity="0.18" stroke="#1E293B" strokeWidth="1.8" />
        <line x1="230" y1="24" x2="230" y2="48" stroke="#059669" strokeWidth="2.2" markerStart="url(#waterArr)" />
        <text x="248" y="34" fontSize="10" fontWeight="700" fill="#059669">Q</text>
        {/* Observation wells r1, r2 */}
        <line x1="286" y1="54" x2="286" y2="128" stroke="#D97706" strokeWidth="1.5" strokeDasharray="3 2" />
        <SvgLabel x="291" y="72" fontSize="9.2" fontWeight="700" fill="#D97706" text="s_1 (r_1)" />
        <line x1="360" y1="54" x2="360" y2="128" stroke="#D97706" strokeWidth="1.5" strokeDasharray="3 2" />
        <SvgLabel x="365" y="66" fontSize="9.2" fontWeight="700" fill="#D97706" text="s_2 (r_2)" />
        <text x="230" y="204" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569" className="dark:fill-slate-300">
          T = K·b = Q·ln(r₂/r₁) / [2π(s₁ − s₂)]
        </text>
      </>
    );
  }

  if (type === 'water_fm_ch01_continuum') {
    return frame(
      isFa ? 'تفاوت تغییرشکل پیوسته سیال تحت برش τ و مرز حجم کنترل (CV)' : 'Continuous Fluid Shear Deformation & Control Volume (CV)',
      <>
        {/* Left: Fluid continuous shear deformation */}
        <rect x="24" y="34" width="188" height="148" rx="8" fill="#FFFFFF" fillOpacity="0.5" stroke="#CBD5E1" strokeWidth="1.2" />
        <line x1="42" y1="146" x2="194" y2="146" stroke="#334155" strokeWidth="2.5" />
        <line x1="42" y1="74" x2="194" y2="74" stroke="#0284C7" strokeWidth="2.5" />
        <polygon points="72,146 72,74 116,74 116,146" fill="none" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="4 3" />
        <polygon points="72,146 112,74 156,74 116,146" fill="url(#waterGrad)" stroke="#0284C7" strokeWidth="2" />
        <line x1="126" y1="62" x2="178" y2="62" stroke="#DC2626" strokeWidth="2" markerEnd="url(#redArr)" />
        <SvgLabel x="152" y="54" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#DC2626" text="τ > 0 → dθ/dt ≠ 0" />
        <SvgLabel x="118" y="168" textAnchor="middle" fontSize="9" fontWeight="600" fill="#475569" text={isFa ? 'تغییرشکل پیوسته سیال' : 'Continuous Fluid Shear'} />

        {/* Right: Control Volume (CV) vs Control Surface (CS) */}
        <rect x="234" y="34" width="204" height="148" rx="8" fill="#FFFFFF" fillOpacity="0.5" stroke="#CBD5E1" strokeWidth="1.2" />
        <path d="M 250 86 L 315 86 L 365 98 L 422 98 M 250 138 L 315 138 L 365 126 L 422 126" fill="none" stroke="#334155" strokeWidth="2.2" />
        <polygon points="274,88 315,88 365,100 398,100 398,124 365,124 315,136 274,136" fill="url(#waterGrad)" stroke="#DC2626" strokeWidth="1.8" strokeDasharray="5 3" />
        <line x1="252" y1="112" x2="294" y2="112" stroke="#0284C7" strokeWidth="2" markerEnd="url(#waterArr)" />
        <line x1="382" y1="112" x2="424" y2="112" stroke="#0284C7" strokeWidth="2" markerEnd="url(#waterArr)" />
        <SvgLabel x="336" y="115" textAnchor="middle" fontSize="10" fontWeight="700" fill="#173B59" text="CV" />
        <SvgLabel x="336" y="74" textAnchor="middle" fontSize="9" fontWeight="700" fill="#DC2626" text={isFa ? 'مرز حجم کنترل (CS)' : 'Control Surface (CS)'} />
        <SvgLabel x="268" y="102" fontSize="8.5" fontWeight="700" fill="#0284C7" text="V_1" />
        <SvgLabel x="404" y="102" fontSize="8.5" fontWeight="700" fill="#0284C7" text="V_2" />
        <SvgLabel x="336" y="168" textAnchor="middle" fontSize="9" fontWeight="600" fill="#475569" text={isFa ? 'دیدگاه اویلری (حجم کنترل)' : 'Eulerian Control Volume'} />
      </>
    );
  }

  if (type === 'water_fm_ch02_viscosity') {
    return frame(
      isFa ? 'پروفیل برشی کوئت (τ = μ·du/dy) و صعود مویینگی در پیزومتر' : 'Couette Linear Shear Profile (τ = μ·du/dy) & Capillary Rise',
      <>
        {/* Left: Couette flow between parallel plates */}
        <rect x="22" y="32" width="224" height="154" rx="8" fill="#FFFFFF" fillOpacity="0.5" stroke="#CBD5E1" strokeWidth="1.2" />
        <rect x="38" y="148" width="190" height="10" fill="#94A3B8" fillOpacity="0.35" stroke="#475569" strokeWidth="1.5" />
        <rect x="38" y="64" width="190" height="8" fill="#0284C7" fillOpacity="0.35" stroke="#0284C7" strokeWidth="1.8" />
        <line x1="110" y1="54" x2="178" y2="54" stroke="#DC2626" strokeWidth="2.2" markerEnd="url(#redArr)" />
        <SvgLabel x="146" y="47" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#DC2626" text="U, F = τ·A" />
        {/* Linear velocity arrows */}
        <line x1="78" y1="148" x2="78" y2="72" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 2" />
        <line x1="78" y1="148" x2="172" y2="72" stroke="#0284C7" strokeWidth="2.2" />
        <line x1="78" y1="128" x2="103" y2="128" stroke="#0284C7" strokeWidth="1.6" markerEnd="url(#waterArr)" />
        <line x1="78" y1="108" x2="128" y2="108" stroke="#0284C7" strokeWidth="1.6" markerEnd="url(#waterArr)" />
        <line x1="78" y1="88" x2="152" y2="88" stroke="#0284C7" strokeWidth="1.6" markerEnd="url(#waterArr)" />
        <SvgLabel x="56" y="112" textAnchor="middle" fontSize="9" fontWeight="700" fill="#173B59" text="h" />
        <SvgLabel x="134" y="175" textAnchor="middle" fontSize="9" fontWeight="700" fill="#173B59" text="u(y) = U·(y/h),  τ = μ·(U/h)" />

        {/* Right: Capillary rise in small tube */}
        <rect x="262" y="32" width="176" height="154" rx="8" fill="#FFFFFF" fillOpacity="0.5" stroke="#CBD5E1" strokeWidth="1.2" />
        <rect x="278" y="128" width="144" height="44" fill="url(#waterGrad)" stroke="#0284C7" strokeWidth="1.5" />
        <rect x="338" y="54" width="24" height="106" fill="#FFFFFF" fillOpacity="0.85" stroke="#334155" strokeWidth="1.8" />
        <path d="M 339 76 Q 350 86, 361 76 L 361 158 L 339 158 Z" fill="url(#waterGrad)" stroke="#0284C7" strokeWidth="1.5" />
        <line x1="376" y1="80" x2="376" y2="128" stroke="#D97706" strokeWidth="1.8" markerStart="url(#amberArr)" markerEnd="url(#amberArr)" />
        <SvgLabel x="394" y="106" fontSize="9.5" fontWeight="700" fill="#D97706" text="h_c" />
        <SvgLabel x="350" y="48" textAnchor="middle" fontSize="9" fontWeight="700" fill="#334155" text="D" />
        <SvgLabel x="350" y="181" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#173B59" text="h_c = 4σ·cosθ / (γ·D)" />
      </>
    );
  }

  if (type === 'water_fm_ch03_hydrostatics') {
    return frame(
      isFa ? 'منشور فشار هیدرواستاتیکی روی دریچه مستغرق مایل (مرکز سطح C و مرکز فشار P)' : 'Hydrostatic Pressure Prism on Inclined Submerged Gate (C vs. P)',
      <>
        {/* Free water surface */}
        <line x1="36" y1="44" x2="424" y2="44" stroke="#0284C7" strokeWidth="2.2" />
        <polygon points="74,44 68,36 80,36" fill="#0284C7" />
        <SvgLabel x="116" y="38" fontSize="9" fontWeight="700" fill="#0284C7" text="p = 0 (gage)" />
        {/* Water fill */}
        <polygon points="36,44 268,44 176,184 36,184" fill="url(#waterGrad)" />
        {/* Inclined wall & gate segment AB */}
        <line x1="268" y1="44" x2="176" y2="184" stroke="#64748B" strokeWidth="2" strokeDasharray="4 3" />
        <line x1="234" y1="96" x2="188" y2="166" stroke="#1E293B" strokeWidth="4.5" />
        {/* Hydrostatic pressure trapezoid on gate */}
        <polygon points="234,96 206,78 140,134 188,166" fill="#0284C7" fillOpacity="0.22" stroke="#0284C7" strokeWidth="1.6" />
        {/* Centroid C and Center of Pressure P */}
        <circle cx="211" cy="131" r="4" fill="#173B59" />
        <SvgLabel x="224" y="123" fontSize="9.5" fontWeight="700" fill="#173B59" text="C (y_c)" />
        <circle cx="204" cy="142" r="4.5" fill="#DC2626" />
        <SvgLabel x="218" y="150" fontSize="9.5" fontWeight="700" fill="#DC2626" text="P (y_p > y_c)" />
        {/* Resultant Force FR perpendicular to gate at P */}
        <line x1="148" y1="106" x2="198" y2="138" stroke="#DC2626" strokeWidth="2.4" markerEnd="url(#redArr)" />
        <SvgLabel x="142" y="98" textAnchor="end" fontSize="10" fontWeight="700" fill="#DC2626" text="F_R = γ·h_c·A" />
        {/* Depth hc annotation */}
        <line x1="304" y1="44" x2="304" y2="131" stroke="#D97706" strokeWidth="1.6" strokeDasharray="3 2" />
        <line x1="211" y1="131" x2="304" y2="131" stroke="#D97706" strokeWidth="1.2" strokeDasharray="3 2" />
        <SvgLabel x="316" y="92" fontSize="9.5" fontWeight="700" fill="#D97706" text="h_c = y_c·sinθ" />
        {/* Formula footer */}
        <SvgLabel x="342" y="172" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#173B59" text="y_p = y_c + I_xc / (y_c·A)" />
        <SvgLabel x="342" y="194" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#475569" text={isFa ? 'مرکز فشار همواره پایین‌تر از مرکز سطح است' : 'Center of pressure always lies below centroid'} />
      </>
    );
  }

  if (type === 'water_fm_ch04_kinematics') {
    return frame(
      isFa ? 'خطوط جریان در نازل همگرا: شتاب همرفتی غیرصفر در جریان پایا (∂V/∂t = 0)' : 'Converging Nozzle Streamlines: Convective Acceleration in Steady Flow',
      <>
        {/* Converging nozzle walls */}
        <path d="M 38 48 L 154 48 C 228 48, 260 80, 326 84 L 424 84" fill="none" stroke="#1E293B" strokeWidth="2.8" />
        <path d="M 38 172 L 154 172 C 228 172, 260 140, 326 136 L 424 136" fill="none" stroke="#1E293B" strokeWidth="2.8" />
        <path d="M 38 48 L 154 48 C 228 48, 260 80, 326 84 L 424 84 L 424 136 L 326 136 C 260 140, 228 172, 154 172 L 38 172 Z" fill="url(#waterGrad)" />
        {/* Streamlines */}
        <path d="M 46 76 L 154 76 C 220 76, 260 95, 326 97 L 414 97" fill="none" stroke="#0284C7" strokeWidth="1.6" />
        <line x1="46" y1="110" x2="414" y2="110" stroke="#0284C7" strokeWidth="1.8" />
        <path d="M 46 144 L 154 144 C 220 144, 260 125, 326 123 L 414 123" fill="none" stroke="#0284C7" strokeWidth="1.6" />
        {/* Velocity vectors growing from left to right */}
        <line x1="78" y1="110" x2="114" y2="110" stroke="#DC2626" strokeWidth="2.2" markerEnd="url(#redArr)" />
        <SvgLabel x="96" y="101" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#DC2626" text="V_1" />
        <line x1="210" y1="110" x2="262" y2="110" stroke="#DC2626" strokeWidth="2.2" markerEnd="url(#redArr)" />
        <SvgLabel x="236" y="101" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#DC2626" text="V(s) ↑" />
        <line x1="336" y1="110" x2="404" y2="110" stroke="#DC2626" strokeWidth="2.4" markerEnd="url(#redArr)" />
        <SvgLabel x="370" y="101" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#DC2626" text="V_2 > V_1" />
        {/* Governing equation */}
        <SvgLabel x="230" y="196" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#173B59" text="a_s = ∂V/∂t + V·(∂V/∂s)   →   a_conv = V·(dV/dx) > 0" />
      </>
    );
  }

  // water_sewer_profile
  return frame(
    isFa ? 'مقطع نیمه‌پر لوله فاضلاب ثقلی (ضابطه ۱۱۸: کنترل نسبت d/D و خودشویندگی)' : 'Partially Full Gravity Sewer Pipe (d/D & Self-Cleansing)',
    <>
      <circle cx="230" cy="110" r="64" fill="none" stroke="#475569" strokeWidth="3" />
      <path d="M 169 124 A 64 64 0 0 0 291 124 Z" fill="url(#waterGrad)" stroke="#0284C7" strokeWidth="2" />
      <line x1="230" y1="124" x2="230" y2="174" stroke="#0369A1" strokeWidth="1.8" />
      <SvgLabel x="242" y="152" fontSize="10" fontWeight="700" fill="#0369A1" text="d / D ≤ 0.75" />
      <text x="230" y="198" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569" className="dark:fill-slate-300">
        {isFa ? 'حداقل سرعت خودشویندگی V ≥ 0.6 m/s (جریان ثقلی با هوای آزاد)' : 'Self-Cleansing Velocity V ≥ 0.6 m/s (Free Air Space Above)'}
      </text>
    </>
  );
};
