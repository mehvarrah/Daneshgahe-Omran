import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  FlaskConical,
  Layers,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  buildCapstoneAuditReportMarkdown,
  CAPSTONE_PROJECTS_11,
  CAPSTONE_QA_CHECKLIST,
  runCapstoneBenchmark,
  type CapstoneBenchmarkId,
  type CapstoneBenchmarkResult,
} from '../../lib/structural/capstone_structural_engine';
import type { LangMode } from '../views/ChapterSandbox';

export type CapstoneLabTabId =
  | 'hand_vs_matrix_audit'
  | 'eleven_capstones_studio'
  | 'qa_report_builder';

interface CapstoneProjectsLabProps {
  langMode: LangMode;
  defaultTab?: CapstoneLabTabId;
  onOpenCalculator?: (
    calcId: 'frame_2d' | 'structural_lab' | 'seismic_lab',
    structuralMode?: 'slope_deflection' | 'moment_dist' | 'influence_line'
  ) => void;
}

const BENCHMARK_META: {
  id: CapstoneBenchmarkId;
  shortFa: string;
  shortEn: string;
  topicTag: string;
}[] = [
  {
    id: 'capstone_continuous_beam',
    shortFa: '۱. تیر پیوسته + نشست',
    shortEn: '1. Continuous Beam + Settlement',
    topicTag: '164–165',
  },
  {
    id: 'capstone_bridge_truss',
    shortFa: '۲. خرپای پل پرت',
    shortEn: '2. Pratt Bridge Truss',
    topicTag: '162',
  },
  {
    id: 'capstone_portal_pdelta',
    shortFa: '۳. قاب P-Δ و پایداری',
    shortEn: '3. Portal Frame P-Δ',
    topicTag: '163, 167',
  },
  {
    id: 'capstone_seismic_3story',
    shortFa: '۴. قاب ۳ طبقه مودال',
    shortEn: '4. 3-Story Modal Seismic',
    topicTag: '168',
  },
];

const CapstoneSchematicSvg: React.FC<{
  result: CapstoneBenchmarkResult;
  isFa: boolean;
}> = ({ result, isFa }) => {
  const p = result.schematicParams;

  if (result.benchmarkId === 'capstone_continuous_beam') {
    const L1 = Number(p.L1 ?? 6);
    const L2 = Number(p.L2 ?? 5);
    const w1 = Number(p.w1 ?? 18);
    const P2 = Number(p.P2 ?? 40);
    const dB = Number(p.deltaB_mm ?? 10);
    const supC = String(p.supportC ?? 'fixed');
    const totalL = Math.max(L1 + L2, 1);
    const xA = 46;
    const xC = 394;
    const xB = xA + ((xC - xA) * L1) / totalL;
    const yBase = 104;
    const dBPx = Math.max(-22, Math.min(22, dB * 0.75));
    const xMid2 = (xB + xC) / 2;

    return (
      <svg
        viewBox="0 0 440 198"
        className="w-full h-auto rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800"
        role="img"
        aria-label={isFa ? 'شماتیک تیر پیوسته دو دهانه با نشست تکیه‌گاه B' : '2-Span Continuous Beam with Support B Settlement'}
      >
        <text x="16" y="20" fontSize="10.5" fontWeight="700" fill="#0f766e">
          {isFa
            ? `تیر پیوسته A–B–C · L1=${L1}m, L2=${L2}m, ΔB=${dB}mm (${supC === 'fixed' ? 'C گیردار' : 'C مفصلی'})`
            : `2-Span Beam A–B–C · L1=${L1}m, L2=${L2}m, ΔB=${dB}mm (End C: ${supC})`}
        </text>

        {/* UDL on span AB */}
        <rect x={xA} y={yBase - 34} width={xB - xA} height={24} fill="#e11d48" fillOpacity="0.10" stroke="#e11d48" strokeWidth="1" />
        {[0.15, 0.35, 0.55, 0.75, 0.9].map((r) => {
          const x = xA + (xB - xA) * r;
          return (
            <g key={r}>
              <line x1={x} y1={yBase - 34} x2={x} y2={yBase - 6} stroke="#e11d48" strokeWidth="1.4" />
              <polygon points={`${x - 3},${yBase - 10} ${x + 3},${yBase - 10} ${x},${yBase - 4}`} fill="#e11d48" />
            </g>
          );
        })}
        <text x={(xA + xB) / 2} y={yBase - 40} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e11d48">
          w₁ = {w1} kN/m
        </text>

        {/* Point load P2 on span BC */}
        <line x1={xMid2} y1={yBase - 46} x2={xMid2} y2={yBase - 6} stroke="#0284c7" strokeWidth="2.4" />
        <polygon points={`${xMid2 - 4},${yBase - 12} ${xMid2 + 4},${yBase - 12} ${xMid2},${yBase - 3}`} fill="#0284c7" />
        <text x={xMid2} y={yBase - 50} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0284c7">
          P₂ = {P2} kN
        </text>

        {/* Undeformed beam */}
        <line x1={xA} y1={yBase} x2={xC} y2={yBase} stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />

        {/* Exaggerated deflected shape with settlement */}
        <path
          d={`M ${xA} ${yBase} C ${xA + (xB - xA) * 0.35} ${yBase + 4}, ${xB - (xB - xA) * 0.25} ${yBase + dBPx + 12}, ${xB} ${yBase + dBPx} C ${xB + (xC - xB) * 0.28} ${yBase + dBPx + 10}, ${xC - (xC - xB) * 0.32} ${yBase + (supC === 'fixed' ? 2 : 9)}, ${xC} ${yBase}`}
          fill="none"
          stroke="#0f766e"
          strokeWidth="2.2"
          strokeDasharray="5 3"
        />

        {/* Fixed support A */}
        <line x1={xA} y1={yBase - 22} x2={xA} y2={yBase + 22} stroke="#0f172a" strokeWidth="3.5" />
        {[-18, -10, -2, 6, 14].map((dy) => (
          <line key={dy} x1={xA - 9} y1={yBase + dy + 4} x2={xA} y2={yBase + dy} stroke="#64748b" strokeWidth="1.2" />
        ))}

        {/* Roller support B (showing settlement position) */}
        <polygon points={`${xB},${yBase + dBPx + 3} ${xB - 8},${yBase + dBPx + 16} ${xB + 8},${yBase + dBPx + 16}`} fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.6" />
        <circle cx={xB - 4} cy={yBase + dBPx + 20} r="2.6" fill="#0284c7" />
        <circle cx={xB + 4} cy={yBase + dBPx + 20} r="2.6" fill="#0284c7" />
        {Math.abs(dB) > 0.1 && (
          <text x={xB + 12} y={yBase + dBPx + 14} fontSize="8.5" fontWeight="700" fill="#007AFF">
            ΔB={dB}mm
          </text>
        )}

        {/* Support C */}
        {supC === 'fixed' ? (
          <>
            <line x1={xC} y1={yBase - 22} x2={xC} y2={yBase + 22} stroke="#0f172a" strokeWidth="3.5" />
            {[-18, -10, -2, 6, 14].map((dy) => (
              <line key={dy} x1={xC} y1={yBase + dy} x2={xC + 9} y2={yBase + dy + 4} stroke="#64748b" strokeWidth="1.2" />
            ))}
          </>
        ) : (
          <polygon points={`${xC},${yBase + 3} ${xC - 8},${yBase + 17} ${xC + 8},${yBase + 17}`} fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.6" />
        )}

        {/* Labels & computed reactions */}
        <text x={xA} y={yBase + 38} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f766e">
          A (R={Number(p.sd_RA ?? 0).toFixed(1)} kN)
        </text>
        <text x={xB} y={170} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0284c7">
          B (R={Number(p.sd_RB ?? 0).toFixed(1)} kN · M_B={Number(p.sd_MBC ?? 0).toFixed(1)})
        </text>
        <text x={xC - 6} y={yBase + 38} textAnchor="end" fontSize="9" fontWeight="700" fill="#0f766e">
          C (R={Number(p.sd_RC ?? 0).toFixed(1)} kN)
        </text>
        <text x="16" y="188" fontSize="8.5" fill="#64748b">
          {isFa
            ? 'خط چین سبز: شکل تغییرشکل‌یافته بزرگ‌نمایی‌شده · کنترل هم‌زمان شیب–افت و ماتریس سختی ۶×۶'
            : 'Dashed teal: exaggerated elastic curve · Verified simultaneously by Slope-Deflection & 6×6 Matrix DSM'}
        </text>
      </svg>
    );
  }

  if (result.benchmarkId === 'capstone_bridge_truss') {
    const L = Number(p.L ?? 16);
    const H = Number(p.H ?? 4);
    const P = Number(p.P ?? 60);
    const x0 = 42;
    const x4 = 398;
    const dx = (x4 - x0) / 4;
    const yBot = 140;
    const yTop = 58;
    const xs = [0, 1, 2, 3, 4].map((i) => x0 + i * dx);

    return (
      <svg
        viewBox="0 0 440 198"
        className="w-full h-auto rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800"
        role="img"
        aria-label={isFa ? 'شماتیک خرپای پل پرت ۴ دهانه' : '4-Panel Pratt Bridge Truss Schematic'}
      >
        <text x="16" y="20" fontSize="10.5" fontWeight="700" fill="#0f766e">
          {isFa
            ? `خرپای پل پرت ۴ دهانه · L=${L}m, H=${H}m, P=${P}kN (کشش آبی / فشار قرمز)`
            : `4-Panel Pratt Bridge Truss · L=${L}m, H=${H}m, P=${P}kN (Tension Blue / Compression Red)`}
        </text>

        {/* Top chord (Compression - red) */}
        <line x1={xs[1]} y1={yTop} x2={xs[3]} y2={yTop} stroke="#dc2626" strokeWidth="3.2" />
        {/* End posts (Compression - red) */}
        <line x1={xs[0]} y1={yBot} x2={xs[1]} y2={yTop} stroke="#dc2626" strokeWidth="3" />
        <line x1={xs[4]} y1={yBot} x2={xs[3]} y2={yTop} stroke="#dc2626" strokeWidth="3" />
        {/* Bottom chord (Tension - blue) */}
        <line x1={xs[0]} y1={yBot} x2={xs[4]} y2={yBot} stroke="#0284c7" strokeWidth="3.2" />
        {/* Verticals & Pratt diagonals */}
        <line x1={xs[1]} y1={yBot} x2={xs[1]} y2={yTop} stroke="#0284c7" strokeWidth="2.2" />
        <line x1={xs[2]} y1={yBot} x2={xs[2]} y2={yTop} stroke="#64748b" strokeWidth="1.8" strokeDasharray="3 2" />
        <line x1={xs[3]} y1={yBot} x2={xs[3]} y2={yTop} stroke="#0284c7" strokeWidth="2.2" />
        <line x1={xs[1]} y1={yTop} x2={xs[2]} y2={yBot} stroke="#0284c7" strokeWidth="2.4" />
        <line x1={xs[3]} y1={yTop} x2={xs[2]} y2={yBot} stroke="#0284c7" strokeWidth="2.4" />

        {/* Bottom nodal loads */}
        {[1, 2, 3].map((i) => (
          <g key={i}>
            <line x1={xs[i]} y1={yBot + 2} x2={xs[i]} y2={yBot + 26} stroke="#e11d48" strokeWidth="2" />
            <polygon points={`${xs[i] - 3.5},${yBot + 22} ${xs[i] + 3.5},${yBot + 22} ${xs[i]},${yBot + 29}`} fill="#e11d48" />
          </g>
        ))}

        {/* Nodes */}
        {[
          [xs[0], yBot], [xs[1], yBot], [xs[2], yBot], [xs[3], yBot], [xs[4], yBot],
          [xs[1], yTop], [xs[2], yTop], [xs[3], yTop],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
        ))}

        {/* Supports */}
        <polygon points={`${xs[0]},${yBot + 4} ${xs[0] - 8},${yBot + 18} ${xs[0] + 8},${yBot + 18}`} fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.5" />
        <polygon points={`${xs[4]},${yBot + 4} ${xs[4] - 8},${yBot + 16} ${xs[4] + 8},${yBot + 16}`} fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
        <circle cx={xs[4] - 4} cy={yBot + 20} r="2.3" fill="#0284c7" />
        <circle cx={xs[4] + 4} cy={yBot + 20} r="2.3" fill="#0284c7" />

        <text x="220" y="47" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#dc2626">
          Max C = {Number(p.maxC ?? 0).toFixed(1)} kN
        </text>
        <text x="220" y="186" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0284c7">
          Max T = +{Number(p.maxT ?? 0).toFixed(1)} kN · δ_mid = {Number(p.midUy ?? 0).toFixed(2)} mm
        </text>
      </svg>
    );
  }

  if (result.benchmarkId === 'capstone_portal_pdelta') {
    const H = Number(p.H ?? 4.5);
    const L = Number(p.L ?? 6);
    const P = Number(p.P ?? 500);
    const V = Number(p.V ?? 45);
    const d1 = Number(p.delta1 ?? 8);
    const d2 = Number(p.delta2 ?? 9);
    const shift1 = Math.min(34, Math.max(8, d1 * 1.1));
    const shift2 = Math.min(54, Math.max(shift1 + 4, d2 * 1.1));

    return (
      <svg
        viewBox="0 0 440 198"
        className="w-full h-auto rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800"
        role="img"
        aria-label={isFa ? 'مقایسه جابه‌جایی قاب مرتبه اول و مرتبه دوم P-Delta' : '1st-Order vs 2nd-Order P-Delta Portal Frame Sway'}
      >
        <text x="16" y="20" fontSize="10.5" fontWeight="700" fill="#0f766e">
          {isFa
            ? `قاب صلب مرتبه اول (Δ₁=${d1.toFixed(1)}mm) در برابر P-Δ (Δ₂=${d2.toFixed(1)}mm · θ=${Number(p.theta ?? 0).toFixed(3)})`
            : `1st-Order (Δ₁=${d1.toFixed(1)}mm) vs. 2nd-Order P-Δ (Δ₂=${d2.toFixed(1)}mm · θ=${Number(p.theta ?? 0).toFixed(3)})`}
        </text>

        {/* Ground */}
        <line x1="65" y1="165" x2="365" y2="165" stroke="#64748b" strokeWidth="2" />

        {/* Original frame (muted) */}
        <polyline points="110,165 110,62 290,62 290,165" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="4 3" />

        {/* 1st-order displaced frame (blue dashed) */}
        <path
          d={`M 110 165 C 110 120, ${110 + shift1} 105, ${110 + shift1} 62 L ${290 + shift1} 62 C ${290 + shift1} 105, 290 120, 290 165`}
          fill="none"
          stroke="#0284c7"
          strokeWidth="2.2"
          strokeDasharray="6 3"
        />

        {/* 2nd-order P-Delta displaced frame (red solid) */}
        <path
          d={`M 110 165 C 110 116, ${110 + shift2} 104, ${110 + shift2} 62 L ${290 + shift2} 62 C ${290 + shift2} 104, 290 116, 290 165`}
          fill="none"
          stroke="#e11d48"
          strokeWidth="2.8"
        />

        {/* Lateral load V */}
        <line x1="48" y1="62" x2="104" y2="62" stroke="#0284c7" strokeWidth="2.5" />
        <polygon points="98,58 107,62 98,66" fill="#0284c7" />
        <text x="52" y="53" fontSize="9.5" fontWeight="700" fill="#0284c7">V = {V} kN</text>

        {/* Gravity column loads P */}
        <line x1={110 + shift2} y1="30" x2={110 + shift2} y2="57" stroke="#e11d48" strokeWidth="2.2" />
        <polygon points={`${110 + shift2 - 3.5},52 ${110 + shift2 + 3.5},52 ${110 + shift2},59`} fill="#e11d48" />
        <line x1={290 + shift2} y1="30" x2={290 + shift2} y2="57" stroke="#e11d48" strokeWidth="2.2" />
        <polygon points={`${290 + shift2 - 3.5},52 ${290 + shift2 + 3.5},52 ${290 + shift2},59`} fill="#e11d48" />
        <text x={200 + shift2} y="43" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e11d48">
          P = {P} kN / col (H={H}m, L={L}m)
        </text>

        <text x="16" y="186" fontSize="8.8" fill="#475569">
          {isFa
            ? `خط چین آبی: مرتبه اول خطی · خط پیوسته قرمز: مرتبه دوم P-Δ · B₂ = ${Number(p.b2 ?? 1).toFixed(3)}`
            : `Dashed blue: 1st-order linear · Solid red: 2nd-order P-Δ · B₂ = ${Number(p.b2 ?? 1).toFixed(3)}`}
        </text>
      </svg>
    );
  }

  // Benchmark 4: 3-Story Shear Building Modal
  const phi1 = String(p.phi1 ?? '0.35,0.72,1')
    .split(',')
    .map((v) => Number(v) || 0);
  const s1 = (phi1[0] ?? 0.35) * 44;
  const s2 = (phi1[1] ?? 0.72) * 44;
  const s3 = (phi1[2] ?? 1.0) * 44;

  return (
    <svg
      viewBox="0 0 440 198"
      className="w-full h-auto rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200/80 dark:border-slate-800"
      role="img"
      aria-label={isFa ? 'مود اول ارتعاش قاب برشی ۳ طبقه' : '3-Story Shear Building Mode 1 Shape'}
    >
      <text x="16" y="20" fontSize="10.5" fontWeight="700" fill="#0f766e">
        {isFa
          ? `قاب برشی ۳ طبقه · T₁=${Number(p.T1 ?? 0).toFixed(3)}s, T₂=${Number(p.T2 ?? 0).toFixed(3)}s, V_CQC=${Number(p.vbCqc ?? 0).toFixed(1)}kN`
          : `3-Story Shear Building · T₁=${Number(p.T1 ?? 0).toFixed(3)}s, T₂=${Number(p.T2 ?? 0).toFixed(3)}s, V_CQC=${Number(p.vbCqc ?? 0).toFixed(1)}kN`}
      </text>

      {/* Base line */}
      <line x1="70" y1="168" x2="275" y2="168" stroke="#64748b" strokeWidth="2.5" />
      {/* Undeformed reference axis */}
      <line x1="125" y1="168" x2="125" y2="48" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="205" y1="168" x2="205" y2="48" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />

      {/* Deformed Mode 1 Columns */}
      <polyline points={`125,168 ${125 + s1},128 ${125 + s2},88 ${125 + s3},48`} fill="none" stroke="#0284c7" strokeWidth="2.8" />
      <polyline points={`205,168 ${205 + s1},128 ${205 + s2},88 ${205 + s3},48`} fill="none" stroke="#0284c7" strokeWidth="2.8" />

      {/* Floor slabs */}
      {[
        { y: 128, s: s1, lbl: 'Story 1' },
        { y: 88, s: s2, lbl: 'Story 2' },
        { y: 48, s: s3, lbl: 'Roof 3' },
      ].map((fl) => (
        <g key={fl.lbl}>
          <rect x={120 + fl.s} y={fl.y - 4} width="90" height="8" rx="2" fill="#0f766e" />
          <text x={218 + fl.s} y={fl.y + 3} fontSize="8.8" fontWeight="700" fill="#0f766e">
            {fl.lbl}
          </text>
        </g>
      ))}

      {/* Modal summary panel */}
      <rect x="296" y="42" width="130" height="120" rx="8" fill="#ffffff" fillOpacity="0.85" stroke="#cbd5e1" />
      <text x="306" y="60" fontSize="9.2" fontWeight="700" fill="#0f766e">
        {isFa ? 'خلاصه مودال' : 'Modal Summary'}
      </text>
      <text x="306" y="80" fontSize="8.8" fill="#334155">T₁ = {Number(p.T1 ?? 0).toFixed(3)} s</text>
      <text x="306" y="97" fontSize="8.8" fill="#334155">T₂ = {Number(p.T2 ?? 0).toFixed(3)} s</text>
      <text x="306" y="114" fontSize="8.8" fill="#334155">T₃ = {Number(p.T3 ?? 0).toFixed(3)} s</text>
      <text x="306" y="133" fontSize="8.8" fontWeight="700" fill="#0284c7">M₁* = {Number(p.m1Pct ?? 0).toFixed(1)}%</text>
      <text x="306" y="150" fontSize="8.8" fontWeight="700" fill="#e11d48">V_CQC = {Number(p.vbCqc ?? 0).toFixed(0)} kN</text>

      <text x="16" y="188" fontSize="8.5" fill="#64748b">
        {isFa
          ? 'راستی‌آزمایی دوره تناوب اصلی ژاکوبی با خارج‌قسمت ریلی و کنترل ۱۰۰٪ مشارکت جرمی'
          : 'Jacobi eigenvalue T₁ cross-checked against hand Rayleigh Quotient & 100% modal mass sum'}
      </text>
    </svg>
  );
};

export const CapstoneProjectsLab: React.FC<CapstoneProjectsLabProps> = ({
  langMode,
  defaultTab = 'hand_vs_matrix_audit',
  onOpenCalculator,
}) => {
  const isFa = langMode !== 'en';
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';

  const [activeTab, setActiveTab] = useState<CapstoneLabTabId>(defaultTab);
  const [benchmarkId, setBenchmarkId] = useState<CapstoneBenchmarkId>('capstone_continuous_beam');

  // Benchmark 1 params
  const [L1, setL1] = useState(6);
  const [L2, setL2] = useState(5);
  const [w1, setW1] = useState(18);
  const [P2, setP2] = useState(40);
  const [EI, setEI] = useState(40);
  const [deltaB, setDeltaB] = useState(10);
  const [supportC, setSupportC] = useState<'fixed' | 'pinned'>('fixed');

  // Benchmark 2 params
  const [trussSpan, setTrussSpan] = useState(16);
  const [trussHeight, setTrussHeight] = useState(4);
  const [trussP, setTrussP] = useState(60);

  // Benchmark 3 params
  const [portalH, setPortalH] = useState(4.5);
  const [portalL, setPortalL] = useState(6);
  const [portalP, setPortalP] = useState(500);
  const [portalV, setPortalV] = useState(45);
  const [portalIc, setPortalIc] = useState(6000);

  // Benchmark 4 params
  const [storyMass, setStoryMass] = useState(80);
  const [storyStiff, setStoryStiff] = useState(60000);
  const [pga, setPga] = useState(0.3);

  // Tab 2: 11 Capstones filter & active project
  const [catFilter, setCatFilter] = useState<'all' | 'determinate' | 'indeterminate' | 'advanced' | 'qa_report'>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(CAPSTONE_PROJECTS_11[0].id);

  // Tab 3: QA Checklist & Report copy state
  const [checkedQa, setCheckedQa] = useState<string[]>(['qa_eq', 'qa_units', 'qa_bc', 'qa_hand', 'qa_scope']);
  const [copiedNotice, setCopiedNotice] = useState(false);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const result = useMemo(
    () =>
      runCapstoneBenchmark({
        benchmarkId,
        L1_m: L1,
        L2_m: L2,
        w1_kNm: w1,
        P2_kN: P2,
        EI_MNm2: EI,
        deltaB_mm: deltaB,
        supportC,
        trussSpan_m: trussSpan,
        trussHeight_m: trussHeight,
        trussLoadP_kN: trussP,
        portalHeight_m: portalH,
        portalSpan_m: portalL,
        portalGravityP_kN: portalP,
        portalLateralH_kN: portalV,
        portalIc_cm4: portalIc,
        storyMass_t: storyMass,
        storyStiff_kNm: storyStiff,
        pga_g: pga,
      }),
    [
      benchmarkId,
      L1, L2, w1, P2, EI, deltaB, supportC,
      trussSpan, trussHeight, trussP,
      portalH, portalL, portalP, portalV, portalIc,
      storyMass, storyStiff, pga,
    ]
  );

  const reportMarkdown = useMemo(
    () => buildCapstoneAuditReportMarkdown(result, checkedQa, uiLang),
    [result, checkedQa, uiLang]
  );

  const filteredProjects = useMemo(() => {
    if (catFilter === 'all') return CAPSTONE_PROJECTS_11;
    return CAPSTONE_PROJECTS_11.filter((pr) => pr.category === catFilter);
  }, [catFilter]);

  const activeProject =
    filteredProjects.find((pr) => pr.id === selectedProjectId) || filteredProjects[0] || CAPSTONE_PROJECTS_11[0];

  const handleResetDefaults = () => {
    setL1(6);
    setL2(5);
    setW1(18);
    setP2(40);
    setEI(40);
    setDeltaB(10);
    setSupportC('fixed');
    setTrussSpan(16);
    setTrussHeight(4);
    setTrussP(60);
    setPortalH(4.5);
    setPortalL(6);
    setPortalP(500);
    setPortalV(45);
    setPortalIc(6000);
    setStoryMass(80);
    setStoryStiff(60000);
    setPga(0.3);
  };

  const handleCopyReport = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(reportMarkdown);
      }
      setCopiedNotice(true);
      if (typeof window !== 'undefined') {
        window.setTimeout(() => setCopiedNotice(false), 2000);
      }
    } catch {
      setCopiedNotice(false);
    }
  };

  const toggleQa = (id: string) => {
    setCheckedQa((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <section className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
            <span className="font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
              {isFa ? 'آزمایشگاه مجازی ۲۲ · فاز ۱۲' : 'Virtual Lab #22 · Phase 12'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{isFa ? 'سرفصل‌های ۱۶۱ تا ۱۷۱' : 'Topics 161–171'}</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            {isFa
              ? 'کارگاه پروژه‌های جامع و ممیزی زنده حل دستی در برابر ماتریس و نرم‌افزار'
              : 'Integrated Capstone Workbench & Hand-vs-Matrix-vs-Software Audit Lab'}
          </h3>
        </div>

        <button
 type="button"
 onClick={handleResetDefaults}
 className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-200 hover:border-teal-600 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
 >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isFa ? 'بازنشانی پیش‌فرض' : 'Reset Defaults'}</span>
        </button>
      </div>

      {/* Primary Mode Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(
          [
            {
              id: 'hand_vs_matrix_audit',
              fa: '۱. ممیزی زنده حل دستی ↔ ماتریسی (۴ معیار)',
              en: '1. Live Hand vs. Matrix Audit (4 Benchmarks)',
              icon: <FlaskConical className="w-4 h-4 shrink-0" />,
            },
            {
              id: 'eleven_capstones_studio',
              fa: '۲. کارگاه ۱۱ پروژه جامع (۱۶۱–۱۷۱)',
              en: '2. 11 Capstone Projects Studio (161–171)',
              icon: <Layers className="w-4 h-4 shrink-0" />,
            },
            {
              id: 'qa_report_builder',
              fa: '۳. چک‌لیست کنترل مستقل و گزارش‌نویس',
              en: '3. QA Checklist & Report Builder',
              icon: <FileText className="w-4 h-4 shrink-0" />,
            },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
 key={tab.id}
 type="button"
 onClick={() => setActiveTab(tab.id)}
 className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
 active
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-600'
 }`}
 >
              {tab.icon}
              <span>{isFa ? tab.fa : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: LIVE HAND VS. MATRIX CROSS-AUDIT (4 REAL BENCHMARKS)       */}
      {/* ================================================================= */}
      {activeTab === 'hand_vs_matrix_audit' && (
        <div className="space-y-5">
          {/* Benchmark Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {BENCHMARK_META.map((bm) => {
              const active = benchmarkId === bm.id;
              return (
                <button
 key={bm.id}
 type="button"
 onClick={() => setBenchmarkId(bm.id)}
 className={`min-h-[46px] px-3.5 py-2.5 rounded-xl text-start border transition-colors cursor-pointer ${
 active
 ? 'bg-sky-700 border-sky-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-sky-600'
 }`}
 >
                  <div className="text-xs font-bold leading-snug">
                    {isFa ? bm.shortFa : bm.shortEn}
                  </div>
                  <div className={`text-[11px] font-mono-tabular mt-0.5 ${active ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {isFa ? `مبحث ${bm.topicTag}` : `Topic ${bm.topicTag}`}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Two-Zone Sandbox Layout: Stage (Left/Top) + Controls (Right/Bottom) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Visual Stage & Summary Metrics */}
            <div className="lg:col-span-7 space-y-4">
              <CapstoneSchematicSvg result={result} isFa={isFa} />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {result.keyMetrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3 space-y-1"
                  >
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isFa ? m.labelFa : m.labelEn}
                    </div>
                    <div dir="ltr" className="text-sm sm:text-base font-bold font-mono-tabular text-slate-900 dark:text-slate-100">
                      {m.value}
                    </div>
                    <div dir="ltr" className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                      {m.unit}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Parameter Controls */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1722] p-4 space-y-3.5">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isFa ? 'پارامترهای زنده مدل معیار' : 'Live Benchmark Parameters'}
              </div>

              {benchmarkId === 'capstone_continuous_beam' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1 block">
                      <span className="text-xs text-slate-600 dark:text-slate-300">L₁ (m): <strong className="font-mono-tabular">{L1}</strong></span>
                      <input type="range" min={3} max={12} step={0.5} value={L1} onChange={(e) => setL1(Number(e.target.value))} className="w-full accent-teal-700" />
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-xs text-slate-600 dark:text-slate-300">L₂ (m): <strong className="font-mono-tabular">{L2}</strong></span>
                      <input type="range" min={3} max={12} step={0.5} value={L2} onChange={(e) => setL2(Number(e.target.value))} className="w-full accent-teal-700" />
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-xs text-slate-600 dark:text-slate-300">w₁ (kN/m): <strong className="font-mono-tabular">{w1}</strong></span>
                      <input type="range" min={0} max={60} step={2} value={w1} onChange={(e) => setW1(Number(e.target.value))} className="w-full accent-teal-700" />
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-xs text-slate-600 dark:text-slate-300">P₂ (kN): <strong className="font-mono-tabular">{P2}</strong></span>
                      <input type="range" min={0} max={150} step={5} value={P2} onChange={(e) => setP2(Number(e.target.value))} className="w-full accent-teal-700" />
                    </label>
                  </div>
                  <label className="space-y-1 block">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {isFa ? 'نشست تکیه‌گاه میانی Δ_B (mm): ' : 'Support B Settlement Δ_B (mm): '}
                      <strong className="font-mono-tabular">{deltaB}</strong>
                    </span>
                    <input type="range" min={-20} max={25} step={1} value={deltaB} onChange={(e) => setDeltaB(Number(e.target.value))} className="w-full accent-amber-600" />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-xs text-slate-600 dark:text-slate-300">EI (MN·m²): <strong className="font-mono-tabular">{EI}</strong></span>
                    <input type="range" min={10} max={120} step={5} value={EI} onChange={(e) => setEI(Number(e.target.value))} className="w-full accent-teal-700" />
                  </label>
                  <div className="flex items-center gap-2 pt-1">
                    {(['fixed', 'pinned'] as const).map((sc) => (
                      <button
 key={sc}
 type="button"
 onClick={() => setSupportC(sc)}
 className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
 supportC === sc
 ? 'bg-teal-700 border-teal-700 text-white'
 : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
 }`}
 >
                        {sc === 'fixed'
                          ? isFa ? 'انتهای C گیردار' : 'End C Fixed'
                          : isFa ? 'انتهای C مفصلی' : 'End C Pinned'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {benchmarkId === 'capstone_bridge_truss' && (
                <div className="space-y-3">
                  <label className="space-y-1 block">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {isFa ? 'دهانه کل پل L (m): ' : 'Total Bridge Span L (m): '}
                      <strong className="font-mono-tabular">{trussSpan}</strong>
                    </span>
                    <input type="range" min={8} max={32} step={2} value={trussSpan} onChange={(e) => setTrussSpan(Number(e.target.value))} className="w-full accent-teal-700" />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {isFa ? 'ارتفاع خرپا H (m): ' : 'Truss Depth H (m): '}
                      <strong className="font-mono-tabular">{trussHeight}</strong>
                    </span>
                    <input type="range" min={2} max={8} step={0.5} value={trussHeight} onChange={(e) => setTrussHeight(Number(e.target.value))} className="w-full accent-teal-700" />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {isFa ? 'بار هر گره کف P (kN): ' : 'Bottom Panel Load P (kN): '}
                      <strong className="font-mono-tabular">{trussP}</strong>
                    </span>
                    <input type="range" min={20} max={200} step={10} value={trussP} onChange={(e) => setTrussP(Number(e.target.value))} className="w-full accent-teal-700" />
                  </label>
                </div>
              )}

              {benchmarkId === 'capstone_portal_pdelta' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1 block">
                      <span className="text-xs text-slate-600 dark:text-slate-300">H (m): <strong className="font-mono-tabular">{portalH}</strong></span>
                      <input type="range" min={3} max={7} step={0.5} value={portalH} onChange={(e) => setPortalH(Number(e.target.value))} className="w-full accent-teal-700" />
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-xs text-slate-600 dark:text-slate-300">L (m): <strong className="font-mono-tabular">{portalL}</strong></span>
                      <input type="range" min={4} max={10} step={0.5} value={portalL} onChange={(e) => setPortalL(Number(e.target.value))} className="w-full accent-teal-700" />
                    </label>
                  </div>
                  <label className="space-y-1 block">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {isFa ? 'بار ثقلی هر ستون P (kN): ' : 'Gravity Load per Column P (kN): '}
                      <strong className="font-mono-tabular">{portalP}</strong>
                    </span>
                    <input type="range" min={50} max={1500} step={50} value={portalP} onChange={(e) => setPortalP(Number(e.target.value))} className="w-full accent-rose-600" />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {isFa ? 'بار جانبی طبقه V (kN): ' : 'Lateral Shear V (kN): '}
                      <strong className="font-mono-tabular">{portalV}</strong>
                    </span>
                    <input type="range" min={10} max={150} step={5} value={portalV} onChange={(e) => setPortalV(Number(e.target.value))} className="w-full accent-sky-600" />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-xs text-slate-600 dark:text-slate-300">Ic (cm⁴): <strong className="font-mono-tabular">{portalIc}</strong></span>
                    <input type="range" min={2500} max={18000} step={500} value={portalIc} onChange={(e) => setPortalIc(Number(e.target.value))} className="w-full accent-teal-700" />
                  </label>
                </div>
              )}

              {benchmarkId === 'capstone_seismic_3story' && (
                <div className="space-y-3">
                  <label className="space-y-1 block">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {isFa ? 'جرم پایه طبقه m (تن): ' : 'Base Story Mass m (t): '}
                      <strong className="font-mono-tabular">{storyMass}</strong>
                    </span>
                    <input type="range" min={30} max={200} step={10} value={storyMass} onChange={(e) => setStoryMass(Number(e.target.value))} className="w-full accent-teal-700" />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {isFa ? 'سختی جانبی طبقه k (kN/m): ' : 'Story Lateral Stiffness k (kN/m): '}
                      <strong className="font-mono-tabular">{storyStiff}</strong>
                    </span>
                    <input type="range" min={20000} max={150000} step={5000} value={storyStiff} onChange={(e) => setStoryStiff(Number(e.target.value))} className="w-full accent-teal-700" />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      PGA (g): <strong className="font-mono-tabular">{pga.toFixed(2)}</strong>
                    </span>
                    <input type="range" min={0.1} max={0.6} step={0.05} value={pga} onChange={(e) => setPga(Number(e.target.value))} className="w-full accent-rose-600" />
                  </label>
                </div>
              )}

              {/* Equilibrium Status Line (Icon + Text, never hue-only) */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-600 dark:text-slate-300">
                  {isFa ? 'وضعیت تطبیق و تعادل:' : 'Audit & Equilibrium Status:'}
                </span>
                {result.allChecksPassed ? (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{isFa ? 'تأیید کامل (PASS)' : 'ALL PASSED'}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{isFa ? 'نیازمند بازبینی' : 'REVIEW NEEDED'}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Warnings if any */}
          {(isFa ? result.warningsFa : result.warningsEn).length > 0 && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 space-y-1 text-xs text-amber-900 dark:text-amber-200">
              {(isFa ? result.warningsFa : result.warningsEn).map((w, i) => (
                <div key={i} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* Cross-Verification Audit Table */}
          <div className="space-y-2">
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {isFa ? 'جدول راستی‌آزمایی عددی دو روش مستقل' : 'Independent Cross-Method Verification Table'}
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-[#0B1722] border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                    <th className="py-2.5 px-3 text-start font-semibold">{isFa ? 'کمیت مهندسی' : 'Quantity'}</th>
                    <th className="py-2.5 px-3 text-end font-semibold">{isFa ? result.methodALabelFa : result.methodALabelEn}</th>
                    <th className="py-2.5 px-3 text-end font-semibold">{isFa ? result.methodBLabelFa : result.methodBLabelEn}</th>
                    <th className="py-2.5 px-3 text-end font-semibold">{isFa ? 'اختلاف (%)' : 'Diff (%)'}</th>
                    <th className="py-2.5 px-3 text-center font-semibold">{isFa ? 'نتیجه' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((r) => (
                    <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800/70 last:border-b-0">
                      <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">
                        {isFa ? r.quantityFa : r.quantityEn}{' '}
                        <span className="text-xs font-mono-tabular text-slate-500">({r.unit})</span>
                      </td>
                      <td dir="ltr" className="py-2.5 px-3 text-end font-mono-tabular text-slate-900 dark:text-slate-100">
                        {r.methodAVal.toFixed(3)}
                      </td>
                      <td dir="ltr" className="py-2.5 px-3 text-end font-mono-tabular text-slate-900 dark:text-slate-100">
                        {r.methodBVal.toFixed(3)}
                      </td>
                      <td dir="ltr" className="py-2.5 px-3 text-end font-mono-tabular text-slate-700 dark:text-slate-300">
                        {r.relDiffPct.toFixed(2)}%
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {r.passed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{isFa ? 'تأیید' : 'PASS'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-400">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{isFa ? 'بررسی' : 'CHECK'}</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: ALL 11 CAPSTONE PROJECTS STUDIO (TOPICS 161..171)          */}
      {/* ================================================================= */}
      {activeTab === 'eleven_capstones_studio' && (
        <div className="space-y-5">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                { id: 'all', fa: 'همه ۱۱ پروژه (۱۶۱–۱۷۱)', en: 'All 11 Projects (161–171)' },
                { id: 'determinate', fa: 'سازه‌های معین (۲)', en: 'Determinate (2)' },
                { id: 'indeterminate', fa: 'نامعین و نشست/دما (۳)', en: 'Indeterminate (3)' },
                { id: 'advanced', fa: 'بار متحرک، P-Δ و لرزه‌ای (۳)', en: 'Moving, P-Δ & Seismic (3)' },
                { id: 'qa_report', fa: 'ممیزی، گزارش و عیب‌یابی (۳)', en: 'QA, Reports & Debug (3)' },
              ] as const
            ).map((c) => (
              <button
 key={c.id}
 type="button"
 onClick={() => setCatFilter(c.id)}
 className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
 catFilter === c.id
 ? 'bg-sky-700 border-sky-700 text-white'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-500'
 }`}
 >
                {isFa ? c.fa : c.en}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Project List */}
            <div className="lg:col-span-5 space-y-2 max-h-[520px] overflow-y-auto pe-1">
              {filteredProjects.map((pr) => {
                const selected = pr.id === activeProject.id;
                return (
                  <button
 key={pr.id}
 type="button"
 onClick={() => setSelectedProjectId(pr.id)}
 className={`w-full text-start rounded-xl border p-3.5 transition-colors cursor-pointer space-y-1 ${
 selected
 ? 'bg-teal-50/80 dark:bg-teal-950/30 border-teal-600 text-slate-900 dark:text-slate-100'
 : 'bg-slate-50/50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-500'
 }`}
 >
                    <div className="text-[11px] font-mono-tabular text-teal-700 dark:text-teal-400 font-semibold">
                      {isFa ? `پروژه ${pr.num} · سرفصل ${pr.topicNumber}` : `Project #${pr.num} · Topic ${pr.topicNumber}`}
                    </div>
                    <div className="text-xs sm:text-sm font-bold leading-snug">
                      {isFa ? pr.titleFa.replace(/^پروژه \d+ \(مبحث \d+\):\s*/, '') : pr.titleEn.replace(/^Project \d+ \(Topic \d+\):\s*/, '')}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Project Detail Sheet */}
            <article className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1722] p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="text-xs font-mono-tabular text-teal-700 dark:text-teal-400 font-semibold">
                  {isFa
                    ? `پروژه جامع ${activeProject.num} از ۱۱ · مبحث ${activeProject.topicNumber}`
                    : `Capstone ${activeProject.num} of 11 · Topic ${activeProject.topicNumber}`}
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {isFa ? activeProject.titleFa : activeProject.titleEn}
                </h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {isFa ? activeProject.briefFa : activeProject.briefEn}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-slate-100">
                  {isFa ? 'داده‌های مهندسی پروژه: ' : 'Project Inputs: '}
                </strong>
                {isFa ? activeProject.givenInputsFa : activeProject.givenInputsEn}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    {isFa ? 'گام‌های تحلیل و راستی‌آزمایی:' : 'Verification Workflow:'}
                  </div>
                  <ul className="list-disc ps-5 space-y-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                    {(isFa ? activeProject.methodsFa : activeProject.methodsEn).map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5">
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    {isFa ? 'معیارهای پذیرش مهندسی:' : 'Acceptance Criteria:'}
                  </div>
                  <ul className="list-disc ps-5 space-y-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                    {(isFa ? activeProject.acceptanceCriteriaFa : activeProject.acceptanceCriteriaEn).map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/20 p-3 text-xs sm:text-sm text-rose-900 dark:text-rose-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span>
                  <strong>{isFa ? 'تله رایج مدل‌سازی: ' : 'Common Modeling Pitfall: '}</strong>
                  {isFa ? activeProject.pitfallFa : activeProject.pitfallEn}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                {activeProject.linkedBenchmarkId && (
                  <button
 type="button"
 onClick={() => {
 setBenchmarkId(activeProject.linkedBenchmarkId!);
 setActiveTab('hand_vs_matrix_audit');
 }}
 className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors cursor-pointer"
 >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>{isFa ? 'اجرای معیار زنده این پروژه' : 'Run Live Benchmark'}</span>
                  </button>
                )}

                {onOpenCalculator && (
                  <button
 type="button"
 onClick={() =>
 onOpenCalculator(
 activeProject.linkedCalcId,
 activeProject.linkedCalcId === 'structural_lab' ? 'slope_deflection' : undefined
 )
 }
 className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#122333] text-slate-800 dark:text-slate-200 hover:border-teal-600 transition-colors cursor-pointer"
 >
                    <span>
                      {activeProject.linkedCalcId === 'frame_2d'
                        ? isFa ? 'باز کردن تحلیلگر Frame2D' : 'Open Frame2D Solver'
                        : activeProject.linkedCalcId === 'seismic_lab'
                        ? isFa ? 'باز کردن آزمایشگاه لرزه‌ای' : 'Open Seismic Lab'
                        : isFa ? 'باز کردن آزمایشگاه کلاسیک (ابزار ۱۸)' : 'Open Classical Lab (Tool 18)'}
                    </span>
                  </button>
                )}
              </div>
            </article>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: INDEPENDENT QA CHECKLIST & STRUCTURED REPORT BUILDER       */}
      {/* ================================================================= */}
      {activeTab === 'qa_report_builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* 8-Point QA Checklist */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <span>{isFa ? 'چک‌لیست ۸ مرحله‌ای کنترل کیفیت مستقل' : '8-Point Independent Engineering QA Checklist'}</span>
              </h4>
              <span className="text-xs font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                {checkedQa.length}/{CAPSTONE_QA_CHECKLIST.length}
              </span>
            </div>

            <div className="space-y-2">
              {CAPSTONE_QA_CHECKLIST.map((item) => {
                const checked = checkedQa.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                      checked
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60'
                        : 'bg-slate-50/50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-800 hover:border-teal-500'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleQa(item.id)}
                      className="mt-1 w-4 h-4 accent-teal-700 shrink-0"
                    />
                    <div className="space-y-0.5 text-xs sm:text-sm">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {isFa ? item.labelFa : item.labelEn}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {isFa ? item.whyFa : item.whyEn}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Live Generated Markdown Calculation Report */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-sky-700 dark:text-sky-400" />
                <span>{isFa ? 'پیش‌نمایش زنده گزارش تحلیل (Markdown)' : 'Live Structural Audit Report Preview'}</span>
              </h4>
              <button
 type="button"
 onClick={handleCopyReport}
 className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors cursor-pointer"
 >
                <Copy className="w-3.5 h-3.5" />
                <span>
                  {copiedNotice
                    ? isFa ? 'کپی شد' : 'Copied'
                    : isFa ? 'کپی گزارش' : 'Copy Report'}
                </span>
              </button>
            </div>

            <pre
              dir={isFa ? 'rtl' : 'ltr'}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-4 text-xs leading-relaxed text-slate-800 dark:text-slate-200 overflow-x-auto max-h-[520px] whitespace-pre-wrap font-mono"
            >
              {reportMarkdown}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
};
