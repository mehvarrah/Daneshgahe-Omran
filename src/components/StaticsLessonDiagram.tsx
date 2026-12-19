import React, { useState } from 'react';
import type { LessonDiagramType } from '../data/university_lessons_types';
import { SvgSymText } from './TextbookMath';

interface StaticsLessonDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number>;
  lang?: 'fa' | 'en';
}

interface ControlBarProps {
  lang: 'fa' | 'en';
  summary: string;
  children: React.ReactNode;
}

const InteractiveControlBar: React.FC<ControlBarProps> = ({ lang, summary, children }) => (
  <div
    dir={lang === 'fa' ? 'rtl' : 'ltr'}
    className="mt-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0D1A26] px-3.5 py-2.5 space-y-2 text-xs"
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">
        {lang === 'fa' ? 'آزمایش زنده پارامترهای شکل' : 'Interactive Parameter Explorer'}
      </span>
      <span dir="ltr" className="font-mono-tabular font-semibold text-[#0F273B] dark:text-[#E6EDF3]">
        {summary}
      </span>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>
  </div>
);

export const StaticsLessonDiagram: React.FC<StaticsLessonDiagramProps> = ({
  type,
  params,
  lang = 'fa',
}) => {
  const isInteractive = !params;

  // Interactive local states (used cleanly when rendered inside Statics lessons)
  const [f1Local, setF1Local] = useState(40);
  const [t1Local, setT1Local] = useState(30);
  const [momXLocal, setMomXLocal] = useState(3);
  const [momYLocal, setMomYLocal] = useState(1.5);
  const [beamALocal, setBeamALocal] = useState(2);
  const [flangeWLocal, setFlangeWLocal] = useState(120);
  const [boxHLocal, setBoxHLocal] = useState(200);
  const [vwThetaLocal, setVwThetaLocal] = useState(45);
  const [wallBLocal, setWallBLocal] = useState(2.4);
  const [slopeLocal, setSlopeLocal] = useState(25);
  const [muLocal, setMuLocal] = useState(0.45);

  if (type === 'statics_fbd_intro') {
    return (
      <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="stArrTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
          </marker>
          <marker id="stArrRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        <line x1="60" y1="22" x2="360" y2="22" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="3" />
        <line x1="120" y1="95" x2="120" y2="30" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#stArrTeal)" />
        <line x1="300" y1="95" x2="300" y2="30" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#stArrTeal)" />
        <text x="130" y="60" fontSize="12" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">T₁ = W/2</text>
        <text x="310" y="60" fontSize="12" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">T₂ = W/2</text>
        <rect x="85" y="95" width="250" height="32" rx="4" className="fill-slate-200 dark:fill-slate-700 stroke-slate-700 dark:stroke-slate-300" strokeWidth="2" />
        <circle cx="210" cy="111" r="4" className="fill-slate-900 dark:fill-white" />
        <text x="218" y="114" fontSize="11" fontWeight="600" className="fill-slate-900 dark:fill-slate-100">G (CG)</text>
        <line x1="210" y1="115" x2="210" y2="178" stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#stArrRose)" />
        <text x="220" y="168" fontSize="12" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">W = m·g</text>
        <text x="16" y="188" fontSize="11" className="fill-slate-500 dark:fill-slate-400">
          {lang === 'fa' ? 'نمودار جسم آزاد (FBD) — تعادل صلب: ΣFy = T₁ + T₂ - W = 0' : 'Free-Body Diagram: Rigid Equilibrium ΣFy = T₁ + T₂ - W = 0'}
        </text>
      </svg>
    );
  }

  if (type === 'vector_parallelogram') {
    const f1 = params?.F1_kN ?? f1Local;
    const t1Deg = params?.theta1_deg ?? t1Local;
    const t1 = (t1Deg * Math.PI) / 180;
    const f2 = params?.F2_kN ?? 30;
    const t2 = ((params?.theta2_deg ?? 120) * Math.PI) / 180;
    const f3 = params?.F3_kN ?? 0;
    const t3 = ((params?.theta3_deg ?? -60) * Math.PI) / 180;

    const RxVal = f1 * Math.cos(t1) + f2 * Math.cos(t2) + f3 * Math.cos(t3);
    const RyVal = f1 * Math.sin(t1) + f2 * Math.sin(t2) + f3 * Math.sin(t3);
    const Rmag = Math.hypot(RxVal, RyVal);
    const Rdeg = (Math.atan2(RyVal, RxVal) * 180) / Math.PI;

    const scale = 65 / Math.max(20, f1, f2, f3, Rmag);
    const ox = 185;
    const oy = 112;
    const x1 = ox + f1 * Math.cos(t1) * scale;
    const y1 = oy - f1 * Math.sin(t1) * scale;
    const x2 = ox + f2 * Math.cos(t2) * scale;
    const y2 = oy - f2 * Math.sin(t2) * scale;
    const x3 = ox + f3 * Math.cos(t3) * scale;
    const y3 = oy - f3 * Math.sin(t3) * scale;
    const rx = x1 + (x2 - ox) + (f3 > 0 ? x3 - ox : 0);
    const ry = y1 + (y2 - oy) + (f3 > 0 ? y3 - oy : 0);

    return (
      <div>
        <svg viewBox="0 0 420 210" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
          <defs>
            <marker id="vecSky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
            </marker>
            <marker id="vecBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#007AFF" />
            </marker>
            <marker id="vecRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
          </defs>
          <line x1="35" y1={oy} x2="385" y2={oy} className="stroke-slate-300 dark:stroke-slate-600" strokeDasharray="4 3" />
          <line x1={ox} y1="18" x2={ox} y2="195" className="stroke-slate-300 dark:stroke-slate-600" strokeDasharray="4 3" />
          <text x="372" y={oy - 6} fontSize="11" className="fill-slate-500 dark:fill-slate-400">+x</text>
          <text x={ox + 6} y="25" fontSize="11" className="fill-slate-500 dark:fill-slate-400">+y</text>

          {f1 > 0 && <line x1={ox} y1={oy} x2={x1} y2={y1} stroke="#0284c7" strokeWidth="2.4" markerEnd="url(#vecSky)" />}
          {f2 > 0 && <line x1={ox} y1={oy} x2={x2} y2={y2} stroke="#007AFF" strokeWidth="2.4" markerEnd="url(#vecBlue)" />}
          {f3 > 0 && <line x1={ox} y1={oy} x2={x3} y2={y3} stroke="#7c3aed" strokeWidth="2.0" markerEnd="url(#vecSky)" />}
          <line x1={ox} y1={oy} x2={rx} y2={ry} stroke="#e11d48" strokeWidth="3" markerEnd="url(#vecRose)" />

          {f1 > 0 && <text x={x1 + 5} y={y1 - 4} fontSize="11" fontWeight="700" className="fill-sky-600 dark:fill-sky-400">F₁</text>}
          {f2 > 0 && <text x={x2 - 14} y={y2 - 5} fontSize="11" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">F₂</text>}
          <text x={rx + 6} y={ry - 4} fontSize="12" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">R = ΣF</text>
          <circle cx={ox} cy={oy} r="3.5" className="fill-slate-900 dark:fill-white" />
        </svg>
        {isInteractive && (
          <InteractiveControlBar lang={lang} summary={`R = ${Rmag.toFixed(1)} kN ∠ ${Rdeg.toFixed(1)}°`}>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">{lang === 'fa' ? `اندازه F₁: ${f1} kN` : `Force F₁: ${f1} kN`}</span>
              <input type="range" min={10} max={80} step={5} value={f1Local} onChange={(e) => setF1Local(Number(e.target.value))} className="accent-[#007AFF] cursor-pointer" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">{lang === 'fa' ? `زاویه θ₁: ${t1Deg}°` : `Angle θ₁: ${t1Deg}°`}</span>
              <input type="range" min={-60} max={90} step={5} value={t1Local} onChange={(e) => setT1Local(Number(e.target.value))} className="accent-[#007AFF] cursor-pointer" />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'moment_varignon_couple') {
    const x = params?.x_m ?? momXLocal;
    const y = params?.y_m ?? momYLocal;
    const px = 110 + Math.max(-60, Math.min(200, x * 45));
    const py = 148 - Math.max(-45, Math.min(95, y * 42));
    const MoDemo = x * -35 - y * 20;
    return (
      <div>
        <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
          <defs>
            <marker id="momArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
            </marker>
            <marker id="momRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
          </defs>
          <line x1="65" y1="148" x2="365" y2="148" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          <line x1="110" y1="20" x2="110" y2="178" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          <line x1="110" y1="148" x2={px} y2={py} stroke="#0d9488" strokeWidth="2.2" markerEnd="url(#momArr)" />
          <text x={(110 + px) / 2 - 14} y={(148 + py) / 2 - 6} fontSize="11" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">r({x.toFixed(1)}, {y.toFixed(1)})</text>
          <line x1={px} y1={py} x2={px + 42} y2={py} stroke="#0284c7" strokeWidth="2" strokeDasharray="3 2" markerEnd="url(#momArr)" />
          <line x1={px} y1={py} x2={px} y2={py + 44} stroke="#e11d48" strokeWidth="2.2" markerEnd="url(#momRed)" />
          <text x={px + 44} y={py + 4} fontSize="11" fontWeight="700" className="fill-sky-600 dark:fill-sky-400">Fx</text>
          <text x={px + 6} y={py + 42} fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">Fy</text>
          <circle cx="110" cy="148" r="4.5" className="fill-slate-900 dark:fill-white" />
          <text x="92" y="164" fontSize="12" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">O</text>
          <path d="M 134 134 A 26 26 0 1 1 92 126" fill="none" stroke="#007AFF" strokeWidth="2" markerEnd="url(#momRed)" />
          <text x="20" y="34" fontSize="11" fontWeight="600" className="fill-[#007AFF] dark:fill-[#5AC8FA]"><SvgSymText text="M_O = x·Fy − y·Fx" /></text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar lang={lang} summary={`M_O = ${MoDemo.toFixed(1)} kN·m (Fx=20, Fy=−35)`}>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">{lang === 'fa' ? `بازوی افقی x: ${x.toFixed(1)} m` : `Arm x: ${x.toFixed(1)} m`}</span>
              <input type="range" min={0.5} max={4.2} step={0.1} value={momXLocal} onChange={(e) => setMomXLocal(Number(e.target.value))} className="accent-[#007AFF] cursor-pointer" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-slate-600 dark:text-slate-300">{lang === 'fa' ? `ارتفاع y: ${y.toFixed(1)} m` : `Height y: ${y.toFixed(1)} m`}</span>
              <input type="range" min={0.2} max={2.2} step={0.1} value={momYLocal} onChange={(e) => setMomYLocal(Number(e.target.value))} className="accent-[#007AFF] cursor-pointer" />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'equilibrium_beam_fbd') {
    const L = Math.max(1, params?.L_m ?? 6);
    const a = Math.max(0, Math.min(L, params?.a_m ?? beamALocal));
    const axPos = 70 + (a / L) * 280;
    const P = 40;
    const w = 10;
    const By = (P * a + w * L * (L / 2)) / L;
    const Ay = P + w * L - By;
    return (
      <div>
        <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
          <defs>
            <marker id="eqArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
            </marker>
            <marker id="eqLoad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
          </defs>
          <rect x="70" y="68" width="280" height="22" className="fill-rose-100 dark:fill-rose-950/50 stroke-rose-300 dark:stroke-rose-700" strokeWidth="1" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <line key={i} x1={70 + i * 46.6} y1="68" x2={70 + i * 46.6} y2="95" stroke="#e11d48" strokeWidth="1.5" markerEnd="url(#eqLoad)" />
          ))}
          <text x="200" y="60" fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">w = 10 kN/m</text>
          <line x1={axPos - 10} y1="30" x2={axPos} y2="96" stroke="#e11d48" strokeWidth="2.6" markerEnd="url(#eqLoad)" />
          <text x={axPos - 24} y="25" fontSize="11" fontWeight="700" className="fill-rose-700 dark:fill-rose-400">P = 40 kN</text>
          <rect x="70" y="100" width="280" height="12" rx="2" className="fill-slate-400 dark:fill-slate-600 stroke-slate-700 dark:stroke-slate-300" strokeWidth="1.8" />
          <line x1="25" y1="106" x2="64" y2="106" stroke="#0d9488" strokeWidth="2.2" markerEnd="url(#eqArr)" />
          <text x="20" y="98" fontSize="11" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">Ax</text>
          <line x1="70" y1="158" x2="70" y2="118" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#eqArr)" />
          <text x="48" y="172" fontSize="11" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">Ay = {Ay.toFixed(1)} kN</text>
          <line x1="350" y1="158" x2="350" y2="118" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#eqArr)" />
          <text x="314" y="172" fontSize="11" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">By = {By.toFixed(1)} kN</text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar lang={lang} summary={`Ay = ${Ay.toFixed(1)} kN · By = ${By.toFixed(1)} kN (ΣFy = 0)`}>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `موقعیت بار متمرکز a از تکیه‌گاه A: ${a.toFixed(1)} m (از L = 6 m)` : `Point load position a from Pin A: ${a.toFixed(1)} m (L = 6 m)`}
              </span>
              <input type="range" min={0.5} max={5.5} step={0.25} value={beamALocal} onChange={(e) => setBeamALocal(Number(e.target.value))} className="accent-[#007AFF] cursor-pointer" />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'truss_joint_section') {
    return (
      <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="trLoad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        <line x1="70" y1="150" x2="350" y2="150" stroke="#0284c7" strokeWidth="4" />
        <line x1="70" y1="150" x2="210" y2="55" stroke="#007AFF" strokeWidth="4" />
        <line x1="350" y1="150" x2="210" y2="55" stroke="#007AFF" strokeWidth="4" />
        <line x1="210" y1="55" x2="210" y2="150" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="2.2" strokeDasharray="4 3" />
        <line x1="152" y1="45" x2="152" y2="178" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="5 4" />
        <text x="115" y="188" fontSize="10.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">Section Cut a–a</text>
        <line x1="210" y1="12" x2="210" y2="48" stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#trLoad)" />
        <text x="218" y="28" fontSize="11.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">P = 24 kN</text>
        {[[70, 150, 'A'], [350, 150, 'B'], [210, 55, 'C'], [210, 150, 'D']].map(([cx, cy, lbl]) => (
          <g key={String(lbl)}>
            <circle cx={Number(cx)} cy={Number(cy)} r="5.5" className="fill-white dark:fill-slate-900 stroke-slate-900 dark:stroke-slate-100" strokeWidth="2" />
            <text x={Number(cx) + 8} y={Number(cy) + 14} fontSize="11" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">{lbl}</text>
          </g>
        ))}
        <text x="242" y="142" fontSize="10.5" fontWeight="700" className="fill-sky-600 dark:fill-sky-400">Tension (T)</text>
        <text x="92" y="90" fontSize="10.5" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">Comp. (C)</text>
      </svg>
    );
  }

  if (type === 'frame_two_force_member') {
    return (
      <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="frArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
          </marker>
          <marker id="frLoad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        <line x1="70" y1="30" x2="70" y2="180" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="5" />
        <line x1="70" y1="62" x2="320" y2="62" stroke="#0284c7" strokeWidth="7" strokeLinecap="round" />
        <line x1="70" y1="162" x2="320" y2="62" stroke="#007AFF" strokeWidth="5" strokeLinecap="round" />
        <line x1="195" y1="16" x2="195" y2="54" stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#frLoad)" />
        <text x="204" y="34" fontSize="11.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">P = 30 kN</text>
        <line x1="278" y1="86" x2="314" y2="70" stroke="#0d9488" strokeWidth="2.4" markerEnd="url(#frArr)" />
        <text x="210" y="138" fontSize="11" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]"><SvgSymText text="F_BC (Two-Force Strut)" /></text>
        <circle cx="70" cy="62" r="5" className="fill-white dark:fill-slate-900 stroke-slate-900 dark:stroke-slate-100" strokeWidth="2" />
        <circle cx="320" cy="62" r="5" className="fill-white dark:fill-slate-900 stroke-slate-900 dark:stroke-slate-100" strokeWidth="2" />
        <circle cx="70" cy="162" r="5" className="fill-white dark:fill-slate-900 stroke-slate-900 dark:stroke-slate-100" strokeWidth="2" />
        <text x="80" y="54" fontSize="11" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">A (Multi-Force AB)</text>
        <text x="328" y="66" fontSize="11" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">B</text>
        <text x="80" y="172" fontSize="11" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">C</text>
      </svg>
    );
  }

  if (type === 'statics_centroid_distributed') {
    const bf = Math.max(40, Math.min(200, params?.flangeW_mm ?? flangeWLocal));
    const A1 = 20 * 100;
    const A2 = bf * 20;
    const yBar = (A1 * 50 + A2 * 110) / (A1 + A2);
    const flangeSvgW = 48 + ((bf - 40) / 160) * 100;
    const flangeX = 104 - flangeSvgW / 2;
    const naY = 166 - (yBar / 120) * 128;

    return (
      <div>
        <svg viewBox="0 0 460 210" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
          <defs>
            <marker id="cenArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
            <marker id="cenTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
            </marker>
          </defs>
          <text x="20" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">Composite T-Section</text>
          <rect x={flangeX} y="38" width={flangeSvgW} height="22" rx="2" className="fill-sky-100 dark:fill-sky-900/50 stroke-sky-700 dark:stroke-sky-400" strokeWidth="1.8" />
          <rect x="92" y="60" width="24" height="106" rx="2" className="fill-teal-100 dark:fill-teal-900/50 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
          <line x1="28" y1="166" x2="180" y2="166" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.4" strokeDasharray="3 2" />
          <text x="150" y="180" fontSize="10" className="fill-slate-500 dark:fill-slate-400">y = 0</text>
          <line x1="28" y1={naY} x2="184" y2={naY} stroke="#e11d48" strokeWidth="1.8" strokeDasharray="5 3" />
          <circle cx="104" cy={naY} r="4.5" fill="#e11d48" />
          <text x="118" y={naY - 6} fontSize="10.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">ȳ = {yBar.toFixed(1)} mm</text>
          <circle cx="104" cy="49" r="3" fill="#0284c7" />
          <circle cx="104" cy="113" r="3" fill="#0d9488" />
          <text x="20" y="196" fontSize="10.5" className="fill-slate-600 dark:fill-slate-300">bf = {bf} mm · A = {(A1 + A2).toFixed(0)} mm²</text>

          <line x1="215" y1="20" x2="215" y2="195" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

          <text x="234" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">Triangular Load Resultant</text>
          <polygon points="240,126 426,126 426,52" className="fill-rose-100/80 dark:fill-rose-950/50 stroke-rose-500 dark:stroke-rose-400" strokeWidth="1.6" />
          <line x1="364" y1="42" x2="364" y2="122" stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#cenArr)" />
          <text x="312" y="38" fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">F_R = ½·w₀·L</text>
          <rect x="240" y="126" width="186" height="10" rx="2" className="fill-slate-400 dark:fill-slate-600 stroke-slate-700 dark:stroke-slate-300" strokeWidth="1.5" />
          <line x1="240" y1="168" x2="240" y2="140" stroke="#0d9488" strokeWidth="2.2" markerEnd="url(#cenTeal)" />
          <line x1="426" y1="168" x2="426" y2="140" stroke="#0d9488" strokeWidth="2.2" markerEnd="url(#cenTeal)" />
          <text x="232" y="182" fontSize="10.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">Ay</text>
          <text x="418" y="182" fontSize="10.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">By</text>
          <line x1="240" y1="154" x2="364" y2="154" stroke="#007AFF" strokeWidth="1.5" />
          <text x="285" y="168" fontSize="10.5" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">x̄ = ⅔ L</text>
          <text x="376" y="168" fontSize="10.5" className="fill-slate-500 dark:fill-slate-400">⅓ L</text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar lang={lang} summary={`ȳ = ${yBar.toFixed(2)} mm · A = ${A1 + A2} mm²`}>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `عرض بال بالایی T-Section (b_f): ${bf} mm` : `Top Flange Width (b_f): ${bf} mm`}
              </span>
              <input type="range" min={50} max={180} step={10} value={flangeWLocal} onChange={(e) => setFlangeWLocal(Number(e.target.value))} className="accent-[#007AFF] cursor-pointer" />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'statics_moment_inertia') {
    const H = Math.max(120, Math.min(240, (params?.webH_mm ?? boxHLocal - 20) + 20));
    const B = 100;
    const hIn = Math.max(60, H - 60);
    const bIn = 60;
    const A = B * H - bIn * hIn;
    const Ix = (B * H ** 3 - bIn * hIn ** 3) / 12;
    const rx = Math.sqrt(Ix / A);
    const boxSvgH = 82 + ((H - 120) / 120) * 58;
    const boxY = 104 - boxSvgH / 2;

    return (
      <div>
        <svg viewBox="0 0 460 210" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
          <defs>
            <marker id="inBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#007AFF" />
            </marker>
          </defs>
          <text x="24" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">Hollow Box (H = {H} mm)</text>
          <rect x="46" y={boxY} width="96" height={boxSvgH} rx="3" className="fill-sky-100 dark:fill-sky-900/50 stroke-sky-700 dark:stroke-sky-400" strokeWidth="2" />
          <rect x="66" y={boxY + 18} width="56" height={Math.max(24, boxSvgH - 36)} rx="2" className="fill-white dark:fill-[#0B1722] stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.5" strokeDasharray="4 2" />
          <line x1="24" y1="104" x2="168" y2="104" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="5 3" />
          <text x="150" y="99" fontSize="10.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">NA (x)</text>
          <text x="26" y="192" fontSize="10.5" className="fill-slate-600 dark:fill-slate-300">Ix = {(Ix / 1e6).toFixed(1)}×10⁶ mm⁴</text>

          <line x1="196" y1="20" x2="196" y2="195" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

          <text x="218" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">Parallel-Axis Theorem (Steiner)</text>
          <rect x="255" y="42" width="130" height="22" rx="2" className="fill-teal-100 dark:fill-teal-900/50 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
          <line x1="230" y1="53" x2="412" y2="53" stroke="#0d9488" strokeWidth="1.4" strokeDasharray="4 2" />
          <text x="394" y="47" fontSize="10" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">Īx,i</text>
          <rect x="308" y="64" width="24" height="92" className="fill-slate-200 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
          <line x1="226" y1="108" x2="424" y2="108" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="5 3" />
          <text x="395" y="122" fontSize="10.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">Global NA</text>
          <line x1="242" y1="106" x2="242" y2="58" stroke="#007AFF" strokeWidth="2" markerEnd="url(#inBlue)" />
          <text x="218" y="86" fontSize="11" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">dy</text>
          <text x="218" y="176" fontSize="11" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">Ix = Σ(Īx,i + Ai·dy,i²)</text>
          <text x="218" y="194" fontSize="10.5" className="fill-teal-700 dark:fill-teal-400">rx = √(Ix / A) = {rx.toFixed(1)} mm</text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar lang={lang} summary={`Ix = ${(Ix / 1e6).toFixed(2)}×10⁶ mm⁴ · rx = ${rx.toFixed(1)} mm`}>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `ارتفاع مقطع قوطی H (اثر توان سوم H³): ${H} mm` : `Box Section Depth H (Cubic H³ Effect): ${H} mm`}
              </span>
              <input type="range" min={120} max={240} step={10} value={boxHLocal} onChange={(e) => setBoxHLocal(Number(e.target.value))} className="accent-[#007AFF] cursor-pointer" />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'statics_virtual_work') {
    const thetaDeg = Math.max(20, Math.min(75, params?.theta_vw_deg ?? vwThetaLocal));
    const rad = (thetaDeg * Math.PI) / 180;
    const barLen = 148;
    const topY = 174 - barLen * Math.sin(rad);
    const botX = 48 + barLen * Math.cos(rad);
    const midX = (48 + botX) / 2;
    const midY = (topY + 174) / 2;
    const P = (20 / 2) * (Math.cos(rad) / Math.sin(rad));

    return (
      <div>
        <svg viewBox="0 0 460 210" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
          <defs>
            <marker id="vwRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
            <marker id="vwBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#007AFF" />
            </marker>
          </defs>
          <text x="20" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">Virtual Work (δU = 0)</text>
          <line x1="48" y1="36" x2="48" y2="174" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="3.5" />
          <line x1="48" y1="174" x2="214" y2="174" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="3.5" />
          <line x1="48" y1={topY} x2={botX} y2="174" stroke="#0284c7" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="48" y1={Math.min(168, topY + 14)} x2={Math.min(208, botX + 14)} y2="174" stroke="#0d9488" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx={midX} cy={midY} r="3.5" className="fill-slate-900 dark:fill-white" />
          <line x1={midX} y1={midY + 3} x2={midX} y2={Math.min(168, midY + 38)} stroke="#e11d48" strokeWidth="2.4" markerEnd="url(#vwRose)" />
          <text x={midX + 6} y={Math.min(166, midY + 30)} fontSize="10.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">W</text>
          <line x1={Math.min(214, botX + 32)} y1="164" x2={botX + 4} y2="164" stroke="#007AFF" strokeWidth="2.4" markerEnd="url(#vwBlue)" />
          <text x={Math.min(198, botX + 12)} y="154" fontSize="10.5" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">P</text>
          <text x="20" y="196" fontSize="10.5" className="fill-slate-600 dark:fill-slate-300">θ = {thetaDeg}° · P = {P.toFixed(1)} kN</text>

          <line x1="230" y1="20" x2="230" y2="195" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

          <text x="248" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">Potential Energy Stability V(θ)</text>
          <line x1="252" y1="166" x2="438" y2="166" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.4" />
          <line x1="252" y1="40" x2="252" y2="166" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.4" />
          <path d="M 262 72 Q 305 162 342 104 T 426 132" fill="none" stroke="#007AFF" strokeWidth="2.6" />
          <circle cx="301" cy="122" r="5" fill="#10b981" />
          <text x="266" y="148" fontSize="10" fontWeight="700" className="fill-emerald-600 dark:fill-emerald-400">Stable (V″ &gt; 0)</text>
          <circle cx="386" cy="79" r="5" fill="#e11d48" />
          <text x="348" y="64" fontSize="10" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">Unstable (V″ &lt; 0)</text>
          <text x="256" y="194" fontSize="10.5" className="fill-slate-600 dark:fill-slate-300">Equilibrium: dV/dθ = 0</text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar lang={lang} summary={`θ = ${thetaDeg}° → P = (W/2)cot(θ) = ${P.toFixed(2)} kN (W=20 kN)`}>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `زاویه میله با افق θ: ${thetaDeg}°` : `Leaning Bar Angle θ: ${thetaDeg}°`}
              </span>
              <input type="range" min={20} max={75} step={1} value={vwThetaLocal} onChange={(e) => setVwThetaLocal(Number(e.target.value))} className="accent-[#007AFF] cursor-pointer" />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  if (type === 'statics_load_path') {
    const B = wallBLocal;
    const W = 24 * B * 4.0;
    const fsOT = (W * (B / 2)) / (60 * (4 / 3));
    const fsSlide = (0.5 * W) / 60;
    const safe = fsOT >= 1.5 && fsSlide >= 1.5;
    const wallSvgW = 36 + ((B - 1.4) / 2.0) * 44;

    return (
      <div>
        <svg viewBox="0 0 460 210" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
          <defs>
            <marker id="lpArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#007AFF" />
            </marker>
            <marker id="lpRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
            </marker>
          </defs>
          <text x="20" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">Building Gravity Load Path</text>
          {[
            { y: 36, label: 'Slab (q kN/m²)' },
            { y: 74, label: 'Beam / Girder (V, M)' },
            { y: 112, label: 'Column (Axial N)' },
            { y: 150, label: 'Footing → Soil Bearing' },
          ].map((step, i) => (
            <g key={step.label}>
              <rect x="26" y={step.y} width="174" height="26" rx="5" className="fill-sky-50 dark:fill-sky-950/50 stroke-sky-600/60 dark:stroke-sky-400/60" strokeWidth="1.4" />
              <text x="34" y={step.y + 16} fontSize="10" fontWeight="700" className="fill-slate-900 dark:fill-slate-100">{step.label}</text>
              {i < 3 && <line x1="113" y1={step.y + 26} x2="113" y2={step.y + 36} stroke="#007AFF" strokeWidth="1.8" markerEnd="url(#lpArr)" />}
            </g>
          ))}

          <line x1="220" y1="20" x2="220" y2="195" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="1.2" />

          <text x="236" y="22" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-100">Retaining Wall (B = {B.toFixed(1)} m)</text>
          <line x1="234" y1="162" x2="442" y2="162" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="2.5" />
          <rect x={346 - wallSvgW} y="54" width={wallSvgW} height="108" rx="2" className="fill-slate-200 dark:fill-slate-700 stroke-slate-700 dark:stroke-slate-300" strokeWidth="2" />
          <polygon points="346,162 418,162 346,66" className="fill-amber-100/80 dark:fill-amber-950/45 stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.4" />
          <line x1="418" y1="126" x2="352" y2="126" stroke="#e11d48" strokeWidth="2.6" markerEnd="url(#lpRose)" />
          <text x="382" y="118" fontSize="10.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">P_H</text>
          <line x1={346 - wallSvgW / 2} y1="88" x2={346 - wallSvgW / 2} y2="148" stroke="#007AFF" strokeWidth="2.4" markerEnd="url(#lpArr)" />
          <circle cx={346 - wallSvgW} cy="162" r="4.5" fill="#e11d48" />
          <text x="236" y="184" fontSize="10" fontWeight="700" className={safe ? 'fill-emerald-600 dark:fill-emerald-400' : 'fill-rose-600 dark:fill-rose-400'}>
            FS_OT = {fsOT.toFixed(2)} · FS_slide = {fsSlide.toFixed(2)} ({safe ? 'OK' : 'UNSAFE'})
          </text>
        </svg>
        {isInteractive && (
          <InteractiveControlBar
            lang={lang}
            summary={`FS_OT = ${fsOT.toFixed(2)} · FS_slide = ${fsSlide.toFixed(2)} ${safe ? '✓' : '⚠'}`}
          >
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'fa' ? `عرض کف دیوار حائل B: ${B.toFixed(1)} m (H = 4 m, P_H = 60 kN/m)` : `Retaining Wall Base Width B: ${B.toFixed(1)} m (H = 4 m)`}
              </span>
              <input type="range" min={1.4} max={3.4} step={0.1} value={wallBLocal} onChange={(e) => setWallBLocal(Number(e.target.value))} className="accent-[#007AFF] cursor-pointer" />
            </label>
          </InteractiveControlBar>
        )}
      </div>
    );
  }

  // friction_incline_wedge
  const theta = Math.max(5, Math.min(55, params?.theta_slope_deg ?? slopeLocal));
  const mu = muLocal;
  const phiDeg = (Math.atan(mu) * 180) / Math.PI;
  const willSlip = theta > phiDeg;
  return (
    <div>
      <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="fricTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
          </marker>
          <marker id="fricRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        <line x1="40" y1="175" x2="380" y2="175" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="2.5" />
        <g transform={`translate(90, 175) rotate(${-theta})`}>
          <line x1="0" y1="0" x2="275" y2="0" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3.5" />
          <rect x="110" y="-44" width="66" height="44" rx="4" className="fill-slate-200 dark:fill-slate-700 stroke-slate-900 dark:stroke-slate-200" strokeWidth="2" />
          <line x1="143" y1="-22" x2="143" y2="-84" stroke="#0d9488" strokeWidth="2.4" markerEnd="url(#fricTeal)" />
          <text x="150" y="-76" fontSize="11.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">N</text>
          <line x1="176" y1="-6" x2="232" y2="-6" stroke="#007AFF" strokeWidth="2.4" markerEnd="url(#fricTeal)" />
          <text x="218" y="-14" fontSize="11.5" fontWeight="700" className="fill-[#007AFF] dark:fill-[#5AC8FA]">f ≤ μsN</text>
          <line x1="176" y1="-28" x2="242" y2="-28" stroke="#0284c7" strokeWidth="2.4" markerEnd="url(#fricTeal)" />
          <text x="234" y="-34" fontSize="11.5" fontWeight="700" className="fill-sky-600 dark:fill-sky-400">P</text>
        </g>
        <text x="35" y="160" fontSize="12" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">θ = {theta.toFixed(0)}°</text>
        <text x="25" y="28" fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">W = mg (Vertical Down)</text>
      </svg>
      {isInteractive && (
        <InteractiveControlBar
          lang={lang}
          summary={`φ_s = ${phiDeg.toFixed(1)}° · ${willSlip ? (lang === 'fa' ? 'لغزش (θ > φ_s)' : 'SLIPS (θ > φ_s)') : (lang === 'fa' ? 'ساکن (θ ≤ φ_s)' : 'STATIC (θ ≤ φ_s)')}`}
        >
          <label className="flex flex-col gap-1">
            <span className="text-slate-600 dark:text-slate-300">{lang === 'fa' ? `شیب سطح θ: ${theta}°` : `Slope θ: ${theta}°`}</span>
            <input type="range" min={5} max={50} step={1} value={slopeLocal} onChange={(e) => setSlopeLocal(Number(e.target.value))} className="accent-[#007AFF] cursor-pointer" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-slate-600 dark:text-slate-300">{lang === 'fa' ? `ضریب اصطکاک μ_s: ${mu.toFixed(2)}` : `Friction μ_s: ${mu.toFixed(2)}`}</span>
            <input type="range" min={0.15} max={0.8} step={0.05} value={muLocal} onChange={(e) => setMuLocal(Number(e.target.value))} className="accent-[#007AFF] cursor-pointer" />
          </label>
        </InteractiveControlBar>
      )}
    </div>
  );
};
