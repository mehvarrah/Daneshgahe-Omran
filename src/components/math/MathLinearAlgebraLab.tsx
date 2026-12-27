import React, { useEffect, useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  FlaskConical,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import {
  MATRIX_2X2_PRESETS,
  analyzeEigen2DOF,
  analyzeMatrix2x2,
  analyzePrincipalStress2D,
  type Matrix2x2,
  type MatrixPresetId,
  type Vec2,
} from '../../lib/math/math_linalg_engine';

export type MathLinearAlgebraLabTab = 'matrix_transform_lab' | 'eigen_modal_lab';

interface MathLinearAlgebraLabProps {
  langMode: LangMode;
  defaultTab?: MathLinearAlgebraLabTab;
}

export const MathLinearAlgebraLab: React.FC<MathLinearAlgebraLabProps> = ({
  langMode,
  defaultTab = 'matrix_transform_lab',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) =>
    langMode === 'fa' ? fa : langMode === 'en' ? en : `${fa} · ${en}`;

  const [tab, setTab] = useState<MathLinearAlgebraLabTab>(defaultTab);
  const [showSteps, setShowSteps] = useState<boolean>(true);

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  // ==================== LAB 4: 2x2 MATRIX TRANSFORM & SYSTEM ====================
  const [presetId, setPresetId] = useState<MatrixPresetId>('stiffness_2dof');
  const [a11, setA11] = useState<number>(2);
  const [a12, setA12] = useState<number>(-1);
  const [a21, setA21] = useState<number>(-1);
  const [a22, setA22] = useState<number>(1);
  const [vx, setVx] = useState<number>(1);
  const [vy, setVy] = useState<number>(1);
  const [bx, setBx] = useState<number>(1);
  const [by, setBy] = useState<number>(2);

  const applyPreset = (id: MatrixPresetId) => {
    const p = MATRIX_2X2_PRESETS.find((item) => item.id === id) || MATRIX_2X2_PRESETS[0];
    setPresetId(p.id);
    setA11(p.matrix[0][0]);
    setA12(p.matrix[0][1]);
    setA21(p.matrix[1][0]);
    setA22(p.matrix[1][1]);
    setBx(p.rhs[0]);
    setBy(p.rhs[1]);
    setVx(p.testVec[0]);
    setVy(p.testVec[1]);
  };

  const matAnalysis = useMemo(() => {
    const A: Matrix2x2 = [
      [a11, a12],
      [a21, a22],
    ];
    const b: Vec2 = [bx, by];
    const v: Vec2 = [vx, vy];
    return analyzeMatrix2x2(A, b, v);
  }, [a11, a12, a21, a22, bx, by, vx, vy]);

  // ==================== LAB 5: 2-DOF EIGEN / MODAL & PRINCIPAL STRESS ====================
  const [eigenSubMode, setEigenSubMode] = useState<'building_2dof' | 'principal_stress'>('building_2dof');
  const [m1, setM1] = useState<number>(100);
  const [m2, setM2] = useState<number>(100);
  const [k1, setK1] = useState<number>(40000);
  const [k2, setK2] = useState<number>(40000);
  const [activeMode, setActiveMode] = useState<1 | 2>(1);
  const [playing, setPlaying] = useState<boolean>(true);
  const [phaseRad, setPhaseRad] = useState<number>(0.7);

  // Principal Stress controls
  const [sigmaX, setSigmaX] = useState<number>(80);
  const [sigmaY, setSigmaY] = useState<number>(20);
  const [tauXY, setTauXY] = useState<number>(40);

  useEffect(() => {
    if (!playing || tab !== 'eigen_modal_lab' || eigenSubMode !== 'building_2dof') return;
    let frameId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const speed = activeMode === 1 ? 2.6 : 5.0;
      setPhaseRad((prev) => (prev + dt * speed) % (Math.PI * 2));
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [playing, tab, eigenSubMode, activeMode]);

  const modalRes = useMemo(
    () => analyzeEigen2DOF(m1, m2, k1, k2, activeMode, phaseRad),
    [m1, m2, k1, k2, activeMode, phaseRad]
  );

  const stressRes = useMemo(
    () => analyzePrincipalStress2D(sigmaX, sigmaY, tauXY),
    [sigmaX, sigmaY, tauXY]
  );

  // Helper for Lab 4 SVG coordinate mapping (center at 210, 145, scale 42px per unit)
  const mapX = (x: number) => 210 + Math.max(-4.5, Math.min(4.5, x)) * 40;
  const mapY = (y: number) => 145 - Math.max(-3.2, Math.min(3.2, y)) * 40;

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-[#122333] border border-[#173B59]/25 dark:border-slate-700 rounded-2xl p-4 sm:p-6 space-y-5 shadow-sm"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#173B59] text-[#64B5FF] flex items-center justify-center shrink-0">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-[#173B59] dark:text-white">
              {t(
                'استودیوی آزمایشگاه‌های جبر خطی و ماتریس‌ها (آزمایشگاه‌های ۴ و ۵)',
                'Linear Algebra & Eigen-Modal Virtual Labs (Labs 4 & 5)'
              )}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {t(
                'محاسبه لحظه‌ای تبدیل ماتریسی، دترمینان، عدد شرطی، مودهای طبیعی ساختمان دوطبقه و تنش‌های اصلی (داده آموزشی فرضی)',
                'Real-time matrix transforms, determinants, conditioning, 2-story natural modes & principal stresses (Hypothetical data)'
              )}
            </p>
          </div>
        </div>

        <button
 type="button"
 onClick={() => setShowSteps((s) => !s)}
 className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
 >
          {showSteps ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showSteps ? t('پنهان کردن گام‌ها', 'Hide Steps') : t('نمایش گام‌های ریاضی', 'Show Steps')}</span>
        </button>
      </div>

      {/* Tab switcher */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            {
              id: 'matrix_transform_lab',
              fa: 'آزمایشگاه ۴ · تبدیل ماتریسی، دترمینان و دستگاه Ax = b',
              en: 'Lab 4 · Matrix Transform, Determinant & Ax = b',
            },
            {
              id: 'eigen_modal_lab',
              fa: 'آزمایشگاه ۵ · مقادیر ویژه، مودهای سازه و تنش‌های اصلی',
              en: 'Lab 5 · Eigenvalues, Structural Modes & Principal Stress',
            },
          ] as const
        ).map((item) => (
          <button
 key={item.id}
 type="button"
 onClick={() => setTab(item.id)}
 className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
 tab === item.id
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-slate-50 dark:bg-[#0B1722] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#007AFF]/65'
 }`}
 >
            {uiLang === 'fa' ? item.fa : item.en}
          </button>
        ))}
      </div>

      {/* ================================================================= */}
      {/* LAB 4: MATRIX GEOMETRIC TRANSFORM, DETERMINANT, RANK & Ax = b     */}
      {/* ================================================================= */}
      {tab === 'matrix_transform_lab' && (
        <div className="space-y-4">
          {/* Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {t('سناریوی مهندسی:', 'Engineering Preset:')}
            </span>
            {MATRIX_2X2_PRESETS.map((p) => (
              <button
 key={p.id}
 type="button"
 onClick={() => applyPreset(p.id)}
 className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold border cursor-pointer transition-colors ${
 presetId === p.id
 ? 'bg-[#173B59]/12 border-[#007AFF] text-[#173B59] dark:text-[#64B5FF]'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
                {uiLang === 'fa' ? p.titleFa : p.titleEn}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Controls */}
            <div className="lg:col-span-5 space-y-3 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {t('درایه‌های ماتریس A (۲×۲)', 'Matrix A Entries (2×2)')}
                </span>
                <button
 type="button"
 onClick={() => applyPreset('stiffness_2dof')}
 className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#173B59] cursor-pointer"
 >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t('بازنشانی', 'Reset')}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5" dir="ltr">
                {[
                  { label: 'a₁₁', val: a11, set: setA11 },
                  { label: 'a₁₂', val: a12, set: setA12 },
                  { label: 'a₂₁', val: a21, set: setA21 },
                  { label: 'a₂₂', val: a22, set: setA22 },
                ].map((entry) => (
                  <div key={entry.label} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono-tabular text-slate-600 dark:text-slate-300">
                      <span>{entry.label}</span>
                      <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">{entry.val.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={-2.5}
                      max={2.5}
                      step={0.05}
                      value={entry.val}
                      onChange={(e) => entry.set(parseFloat(e.target.value))}
                      className="w-full accent-[#173B59]"
                    />
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2.5" dir="ltr">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono-tabular text-slate-600 dark:text-slate-300">
                    <span>vₓ (test)</span>
                    <span className="font-bold">{vx.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={-2}
                    max={2}
                    step={0.1}
                    value={vx}
                    onChange={(e) => setVx(parseFloat(e.target.value))}
                    className="w-full accent-[#007AFF]"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono-tabular text-slate-600 dark:text-slate-300">
                    <span>vᵧ (test)</span>
                    <span className="font-bold">{vy.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={-2}
                    max={2}
                    step={0.1}
                    value={vy}
                    onChange={(e) => setVy(parseFloat(e.target.value))}
                    className="w-full accent-[#007AFF]"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-white dark:bg-[#122333] p-2.5 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] text-slate-500">{t('دترمینان (ضریب مساحت)', 'Determinant')}</div>
                  <div
                    dir="ltr"
                    className={`font-mono-tabular font-extrabold text-sm ${
                      matAnalysis.isInvertible ? 'text-[#173B59] dark:text-[#64B5FF]' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    det(A) = {matAnalysis.det.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#122333] p-2.5 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] text-slate-500">{t('رتبه و عدد شرطی', 'Rank & Condition No.')}</div>
                  <div dir="ltr" className="font-mono-tabular font-extrabold text-sm text-slate-900 dark:text-white">
                    r = {matAnalysis.rank} · κ₂ ={' '}
                    {Number.isFinite(matAnalysis.conditionNumber)
                      ? matAnalysis.conditionNumber.toFixed(1)
                      : '∞'}
                  </div>
                </div>
              </div>

              <div
                className={`rounded-lg p-2.5 text-xs border ${
                  !matAnalysis.isInvertible
                    ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                    : matAnalysis.conditionNumber > 50
                    ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                    : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                }`}
              >
                {!matAnalysis.isInvertible
                  ? t(
                      'هشدار ناپایداری سازه‌ای: det(A) = 0 است! ماتریس وارون‌پذیر نیست (مکانیزم یا کمبود تکیه‌گاه).',
                      'Structural Singularity Warning: det(A) = 0! Matrix is non-invertible (unstable mechanism).'
                    )
                  : matAnalysis.conditionNumber > 50
                  ? t(
                      'هشدار بدشرطی عددی (κ₂ > 50): حساسیت شدید جواب به خطای گردکردن و تغییر کوچک نیرو.',
                      'Ill-Conditioning Warning (κ₂ > 50): solution is highly sensitive to round-off or load perturbations.'
                    )
                  : t(
                      'ماتریس خوش‌شرط و وارون‌پذیر است؛ دستگاه Ax = b جواب یکتا و پایدار دارد.',
                      'Well-conditioned invertible matrix; linear system Ax = b has a unique stable solution.'
                    )}
              </div>
            </div>

            {/* Interactive SVG Grid Transformation */}
            <div className="lg:col-span-7 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-between gap-2">
              <svg viewBox="0 0 420 290" className="w-full h-auto select-none">
                <defs>
                  <marker id="laArrNavy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#173B59" />
                  </marker>
                  <marker id="laArrGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#007AFF" />
                  </marker>
                  <marker id="laArrTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E" />
                  </marker>
                </defs>

                {/* Background Cartesian Grid */}
                {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((g) => (
                  <g key={`gx_${g}`}>
                    <line
                      x1={mapX(g)}
                      y1={15}
                      x2={mapX(g)}
                      y2={275}
                      stroke={g === 0 ? '#64748B' : '#CBD5E1'}
                      strokeWidth={g === 0 ? 1.4 : 0.7}
                      strokeOpacity={g === 0 ? 0.8 : 0.5}
                    />
                  </g>
                ))}
                {[-3, -2, -1, 0, 1, 2, 3].map((g) => (
                  <line
                    key={`gy_${g}`}
                    x1={20}
                    y1={mapY(g)}
                    x2={400}
                    y2={mapY(g)}
                    stroke={g === 0 ? '#64748B' : '#CBD5E1'}
                    strokeWidth={g === 0 ? 1.4 : 0.7}
                    strokeOpacity={g === 0 ? 0.8 : 0.5}
                  />
                ))}

                {/* Original Unit Square [0,1]^2 */}
                <polygon
                  points={`${mapX(0)},${mapY(0)} ${mapX(1)},${mapY(0)} ${mapX(1)},${mapY(1)} ${mapX(0)},${mapY(1)}`}
                  fill="#94A3B8"
                  fillOpacity="0.18"
                  stroke="#64748B"
                  strokeDasharray="4 3"
                  strokeWidth="1.2"
                />

                {/* Transformed Unit Square A([0,1]^2) */}
                <polygon
                  points={matAnalysis.unitSquareMapped
                    .map(([px, py]) => `${mapX(px)},${mapY(py)}`)
                    .join(' ')}
                  fill={matAnalysis.det >= 0 ? '#173B59' : '#E11D48'}
                  fillOpacity="0.20"
                  stroke={matAnalysis.det >= 0 ? '#173B59' : '#E11D48'}
                  strokeWidth="2"
                />

                {/* Null Space line if singular (rank 1) */}
                {matAnalysis.nullBasis && (
                  <line
                    x1={mapX(-3 * matAnalysis.nullBasis[0])}
                    y1={mapY(-3 * matAnalysis.nullBasis[1])}
                    x2={mapX(3 * matAnalysis.nullBasis[0])}
                    y2={mapY(3 * matAnalysis.nullBasis[1])}
                    stroke="#E11D48"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                )}

                {/* Original test vector v */}
                <line
                  x1={mapX(0)}
                  y1={mapY(0)}
                  x2={mapX(vx)}
                  y2={mapY(vy)}
                  stroke="#007AFF"
                  strokeWidth="2.4"
                  markerEnd="url(#laArrGold)"
                />
                <text x={mapX(vx) + 6} y={mapY(vy) - 4} fill="#0066D6" fontSize="11" fontWeight="700">
                  v
                </text>

                {/* Transformed vector Av */}
                <line
                  x1={mapX(0)}
                  y1={mapY(0)}
                  x2={mapX(matAnalysis.Av[0])}
                  y2={mapY(matAnalysis.Av[1])}
                  stroke="#0F766E"
                  strokeWidth="2.8"
                  markerEnd="url(#laArrTeal)"
                />
                <text
                  x={mapX(matAnalysis.Av[0]) + 6}
                  y={mapY(matAnalysis.Av[1]) - 6}
                  fill="#0F766E"
                  fontSize="11.5"
                  fontWeight="800"
                >
                  Av
                </text>

                {/* Basis column vectors a1, a2 */}
                <line
                  x1={mapX(0)}
                  y1={mapY(0)}
                  x2={mapX(a11)}
                  y2={mapY(a21)}
                  stroke="#173B59"
                  strokeWidth="2"
                  markerEnd="url(#laArrNavy)"
                />
                <line
                  x1={mapX(0)}
                  y1={mapY(0)}
                  x2={mapX(a12)}
                  y2={mapY(a22)}
                  stroke="#173B59"
                  strokeWidth="2"
                  strokeDasharray="3 2"
                  markerEnd="url(#laArrNavy)"
                />
              </svg>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300 px-1">
                <span>
                  {t(
                    'مربع خاکستری: مربع واحد (مساحت ۱) · متوازی‌الاضلاع سرمه‌ای: تصویر تحت A (مساحت = |det A|)',
                    'Gray dashed: Unit square (area 1) · Navy shaded: Mapped A([0,1]²) (area = |det A|)'
                  )}
                </span>
                <span dir="ltr" className="font-mono-tabular font-bold text-[#0F766E]">
                  Av = ({matAnalysis.Av[0].toFixed(2)}, {matAnalysis.Av[1].toFixed(2)})
                </span>
              </div>
            </div>
          </div>

          {showSteps && (
            <div className="rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs">
              <div className="font-bold text-[#173B59] dark:text-[#64B5FF]">
                {t('حل گام‌به‌گام دستگاه Ax = b و مقادیر تکین:', 'Step-by-Step Linear System Ax = b & Singular Values:')}
              </div>
              <div className="overflow-x-auto">
                <TextbookMath
                  expr={`A = \\begin{bmatrix} ${a11.toFixed(2)} & ${a12.toFixed(2)} \\\\ ${a21.toFixed(2)} & ${a22.toFixed(2)} \\end{bmatrix}, \\quad b = \\begin{bmatrix} ${bx.toFixed(1)} \\\\ ${by.toFixed(1)} \\end{bmatrix} \\implies ${
                    matAnalysis.solutionX
                      ? `x = A^{-1}b = \\begin{bmatrix} ${matAnalysis.solutionX[0].toFixed(3)} \\\\ ${matAnalysis.solutionX[1].toFixed(3)} \\end{bmatrix}`
                      : '\\det(A) = 0 \\; (\\text{Singular / No Unique Inverse})'
                  }`}
                  displayMode
                  size="sm"
                />
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                <HelpCircle className="w-3.5 h-3.5 inline-block me-1 text-[#007AFF]" />
                {t(
                  'پرسش راهنما: سناریوی «مکانیزم ناپایدار» را انتخاب کنید و ببینید چرا متوازی‌الاضلاع به یک خط تک‌بعدی فرو می‌پاشد و بردار v=(1,1) دقیقاً به صفر نگاشت می‌شود (Av = 0).',
                  'Guiding question: Select the Singular Mechanism preset and watch the unit square collapse onto a 1D line while v=(1,1) maps straight to zero!'
                )}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 5: 2-DOF STRUCTURAL MODES & 2D PRINCIPAL STRESSES             */}
      {/* ================================================================= */}
      {tab === 'eigen_modal_lab' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button
 type="button"
 onClick={() => setEigenSubMode('building_2dof')}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
 eigenSubMode === 'building_2dof'
 ? 'bg-[#173B59]/12 border-[#007AFF] text-[#173B59] dark:text-[#64B5FF]'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
                {t('ساختمان دوطبقه: مسئله مقدار ویژه تعمیم‌یافته (K − ω²M)φ = 0', '2-Story Building: Generalized Eigenproblem')}
              </button>
              <button
 type="button"
 onClick={() => setEigenSubMode('principal_stress')}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
 eigenSubMode === 'principal_stress'
 ? 'bg-[#173B59]/12 border-[#007AFF] text-[#173B59] dark:text-[#64B5FF]'
 : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
                {t('تانسور تنش متقارن ۲×۲: تنش‌های اصلی σ₁, σ₂', 'Symmetric 2×2 Stress Tensor: Principal Stresses')}
              </button>
            </div>

            {eigenSubMode === 'building_2dof' && (
              <div className="flex items-center gap-1.5">
                <button
 type="button"
 onClick={() => setPlaying((p) => !p)}
 className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#173B59] text-white cursor-pointer"
 >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{playing ? t('توقف', 'Pause') : t('پخش مود', 'Play Mode')}</span>
                </button>
                <button
 type="button"
 onClick={() => {
 setM1(100);
 setM2(100);
 setK1(40000);
 setK2(40000);
 setActiveMode(1);
 setPhaseRad(0.7);
 }}
 className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
 >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {eigenSubMode === 'building_2dof' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Controls */}
              <div className="lg:col-span-5 space-y-3 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-4">
                <div className="flex gap-2">
                  {([1, 2] as const).map((md) => (
                    <button
 key={md}
 type="button"
 onClick={() => setActiveMode(md)}
 className={`flex-1 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
 activeMode === md
 ? 'bg-[#173B59] text-white border-[#173B59]'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                      {md === 1
                        ? t('مود ۱ (هم‌فاز · فرکانس پایه)', 'Mode 1 (In-Phase · Fundamental)')
                        : t('مود ۲ (ناهم‌فاز · فرکانس بالاتر)', 'Mode 2 (Out-of-Phase · Higher)')}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3" dir="ltr">
                  {[
                    { label: 'm₁ (ton)', val: m1, min: 40, max: 200, step: 10, set: setM1 },
                    { label: 'm₂ (ton)', val: m2, min: 40, max: 200, step: 10, set: setM2 },
                    { label: 'k₁ (kN/m)', val: k1, min: 10000, max: 80000, step: 2000, set: setK1 },
                    { label: 'k₂ (kN/m)', val: k2, min: 10000, max: 80000, step: 2000, set: setK2 },
                  ].map((s) => (
                    <div key={s.label} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono-tabular text-slate-600 dark:text-slate-300">
                        <span>{s.label}</span>
                        <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">{s.val}</span>
                      </div>
                      <input
                        type="range"
                        min={s.min}
                        max={s.max}
                        step={s.step}
                        value={s.val}
                        onChange={(e) => s.set(parseFloat(e.target.value))}
                        className="w-full accent-[#173B59]"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 p-2.5">
                    <div className="text-[11px] text-slate-500">{t('مود ۱ (پایه)', 'Mode 1')}</div>
                    <div dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-[#64B5FF]">
                      T₁ = {modalRes.period1Sec.toFixed(3)} s ({modalRes.freq1Hz.toFixed(2)} Hz)
                    </div>
                    <div dir="ltr" className="font-mono-tabular text-[11px] text-slate-600 dark:text-slate-300">
                      φ₁ = [{modalRes.phi1[0].toFixed(3)}, 1.000]ᵀ
                    </div>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 p-2.5">
                    <div className="text-[11px] text-slate-500">{t('مود ۲', 'Mode 2')}</div>
                    <div dir="ltr" className="font-mono-tabular font-bold text-[#0F766E] dark:text-teal-300">
                      T₂ = {modalRes.period2Sec.toFixed(3)} s ({modalRes.freq2Hz.toFixed(2)} Hz)
                    </div>
                    <div dir="ltr" className="font-mono-tabular text-[11px] text-slate-600 dark:text-slate-300">
                      φ₂ = [{modalRes.phi2[0].toFixed(3)}, 1.000]ᵀ
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-2.5 text-[11.5px] text-emerald-900 dark:text-emerald-200">
                  {t(
                    `کنترل تعامد جرمی و سختی مودها: φ₁ᵀMφ₂ = ${modalRes.massOrthogonality.toExponential(1)} ≈ 0 ✓ (ضمانت جداسازی کامل معادلات مودال!)`,
                    `Modal Orthogonality Audit: φ₁ᵀMφ₂ = ${modalRes.massOrthogonality.toExponential(1)} ≈ 0 ✓ (Exact modal decoupling!)`
                  )}
                </div>
              </div>

              {/* Animated 2-Story Shear Frame SVG */}
              <div className="lg:col-span-7 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-between">
                <svg viewBox="0 0 420 265" className="w-full h-auto select-none">
                  {/* Ground */}
                  <line x1="75" y1="230" x2="345" y2="230" stroke="#173B59" strokeWidth="3" />
                  {[90, 120, 150, 180, 210, 240, 270, 300, 330].map((gx) => (
                    <line key={gx} x1={gx} y1="230" x2={gx - 10} y2="242" stroke="#64748B" strokeWidth="1.5" />
                  ))}

                  {/* Undeformed centerline */}
                  <line x1="210" y1="35" x2="210" y2="230" stroke="#94A3B8" strokeDasharray="5 4" strokeWidth="1.2" />

                  {(() => {
                    const dx1 = modalRes.animDisp1[0] * 58;
                    const dx2 = modalRes.animDisp1[1] * 58;
                    const y0 = 230;
                    const y1 = 145;
                    const y2 = 60;
                    const halfW = 52;
                    return (
                      <g>
                        {/* Left & right columns Story 1 (cubic Bezier shear flexure) */}
                        {[-halfW, halfW].map((off) => (
                          <g key={`col_${off}`}>
                            <path
                              d={`M ${210 + off} ${y0} C ${210 + off} ${y0 - 35}, ${210 + off + dx1} ${y1 + 35}, ${210 + off + dx1} ${y1}`}
                              fill="none"
                              stroke="#173B59"
                              strokeWidth="3.5"
                            />
                            <path
                              d={`M ${210 + off + dx1} ${y1} C ${210 + off + dx1} ${y1 - 35}, ${210 + off + dx2} ${y2 + 35}, ${210 + off + dx2} ${y2}`}
                              fill="none"
                              stroke="#0F766E"
                              strokeWidth="3.5"
                            />
                          </g>
                        ))}

                        {/* Floor 1 slab */}
                        <rect
                          x={210 - halfW - 10 + dx1}
                          y={y1 - 7}
                          width={halfW * 2 + 20}
                          height={14}
                          rx={4}
                          fill="#173B59"
                        />
                        <text x={210 + dx1} y={y1 + 3} textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
                          m₁ = {m1} t
                        </text>

                        {/* Floor 2 (Roof) slab */}
                        <rect
                          x={210 - halfW - 10 + dx2}
                          y={y2 - 7}
                          width={halfW * 2 + 20}
                          height={14}
                          rx={4}
                          fill="#007AFF"
                        />
                        <text x={210 + dx2} y={y2 + 3} textAnchor="middle" fill="#122333" fontSize="10" fontWeight="800">
                          m₂ = {m2} t
                        </text>

                        {/* Mode shape polyline overlay */}
                        <polyline
                          points={`210,${y0} ${210 + dx1},${y1} ${210 + dx2},${y2}`}
                          fill="none"
                          stroke="#E11D48"
                          strokeWidth="2"
                          strokeDasharray="4 3"
                        />
                        <circle cx={210 + dx1} cy={y1} r="4.5" fill="#E11D48" />
                        <circle cx={210 + dx2} cy={y2} r="4.5" fill="#E11D48" />
                      </g>
                    );
                  })()}

                  <text x="18" y="25" fill="#173B59" fontSize="12" fontWeight="800">
                    {activeMode === 1
                      ? `Mode 1: ω₁ = ${modalRes.omega1.toFixed(2)} rad/s`
                      : `Mode 2: ω₂ = ${modalRes.omega2.toFixed(2)} rad/s`}
                  </text>
                </svg>

                <p className="text-[11.5px] text-slate-600 dark:text-slate-300 px-1 leading-relaxed">
                  <RichMathText
                    text={t(
                      'در مود ۱ هر دو طبقه هم‌جهت (نسبت طلایی $0.618$ در سازه یکنواخت) و در مود ۲ خلاف جهت هم نوسان می‌کنند ($-1.618$).',
                      'In Mode 1 both stories sway in-phase (ratio $0.618$ for uniform floors); in Mode 2 they sway out-of-phase ($-1.618$).'
                    )}
                  />
                </p>
              </div>
            </div>
          ) : (
            /* 2D Symmetric Principal Stress Eigenproblem */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-3 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs font-bold text-[#173B59] dark:text-[#64B5FF]">
                  {t('مؤلفه‌های تانسور تنش صفحه‌ای (MPa · داده آموزشی فرضی)', 'Plane Stress Tensor Components (MPa · Hypothetical)')}
                </div>
                {[
                  { label: 'σₓ (MPa)', val: sigmaX, min: -100, max: 150, set: setSigmaX },
                  { label: 'σᵧ (MPa)', val: sigmaY, min: -100, max: 150, set: setSigmaY },
                  { label: 'τₓᵧ (MPa)', val: tauXY, min: -80, max: 80, set: setTauXY },
                ].map((s) => (
                  <div key={s.label} className="space-y-1" dir="ltr">
                    <div className="flex justify-between text-[11px] font-mono-tabular">
                      <span>{s.label}</span>
                      <span className="font-bold text-[#173B59] dark:text-[#64B5FF]">{s.val} MPa</span>
                    </div>
                    <input
                      type="range"
                      min={s.min}
                      max={s.max}
                      step={2}
                      value={s.val}
                      onChange={(e) => s.set(parseFloat(e.target.value))}
                      className="w-full accent-[#173B59]"
                    />
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-2 text-xs pt-1" dir="ltr">
                  <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 p-2.5">
                    <div className="text-[11px] text-slate-500">σ₁ (λ₁)</div>
                    <div className="font-mono-tabular font-extrabold text-[#173B59] dark:text-[#64B5FF]">
                      {stressRes.sigma1.toFixed(2)} MPa
                    </div>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 p-2.5">
                    <div className="text-[11px] text-slate-500">σ₂ (λ₂)</div>
                    <div className="font-mono-tabular font-extrabold text-[#0F766E] dark:text-teal-300">
                      {stressRes.sigma2.toFixed(2)} MPa
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300" dir="ltr">
                  θₚ = {stressRes.thetaPDeg.toFixed(2)}° · τₘₐₓ = {stressRes.tauMax.toFixed(2)} MPa · v₁·v₂ ={' '}
                  {stressRes.orthogonalityDot.toExponential(1)}
                </div>
              </div>

              <div className="lg:col-span-7 rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-center space-y-3">
                <div className="overflow-x-auto">
                  <TextbookMath
                    expr={`\\boldsymbol{\\sigma} = \\begin{bmatrix} ${sigmaX} & ${tauXY} \\\\ ${tauXY} & ${sigmaY} \\end{bmatrix} = \\mathbf{Q}\\begin{bmatrix} ${stressRes.sigma1.toFixed(1)} & 0 \\\\ 0 & ${stressRes.sigma2.toFixed(1)} \\end{bmatrix}\\mathbf{Q}^T`}
                    displayMode
                    size="sm"
                  />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t(
                    'قضیه طیفی ماتریس‌های متقارن تضمین می‌کند که تنش‌های اصلی (مقادیر ویژه) همواره حقیقی هستند و محورهای اصلی (بردارهای ویژه) دقیقاً با زاویه ۹۰ درجه بر هم عمودند (v₁·v₂ = 0).',
                    'The Spectral Theorem guarantees that symmetric stress tensors always have real principal stresses (eigenvalues) and orthogonal principal axes (v₁·v₂ = 0).'
                  )}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
