import React, { useState } from 'react';
import { SvgSymText } from '../lesson/TextbookMath';
import { DIAGRAM_TYPE_TO_KONKOOR_SCENE } from '../../lib/math/konkoor_visual_engine';
import { KonkoorMathVisualStage } from './KonkoorMathVisualStage';
import './konkoor-math-studio.css';

export type MathDiagramType =
  | 'math_a_algebra_log'
  | 'math_a_trig_vectors'
  | 'math_a_functions_units'
  | 'math_b_limit_deriv'
  | 'math_b_extrema_beam'
  | 'math_b_integral_dam'
  | 'math_c_polar_surface'
  | 'math_c_gradient_seepage'
  | 'math_c_multiple_flux'
  | 'math_d_matrix_system'
  | 'math_d_rank_nullspace'
  | 'math_d_eigen_modes'
  | 'math_d_lu_least_squares'
  | 'math_e_slope_field'
  | 'math_e_damping_regimes'
  | 'math_e_bvp_laplace'
  | 'math_f_complex_phasor'
  | 'math_f_fourier_spectrum'
  | 'math_f_pde_civil'
  | 'math_g_error_conditioning'
  | 'math_g_root_quadrature'
  | 'math_g_ode_fdm'
  | 'math_h_distributions'
  | 'math_h_ci_regression'
  | 'math_h_reliability_mc'
  | 'math_i_lp_feasible'
  | 'math_i_grad_kkt'
  | 'math_k_tensor_variational'
  | 'math_k_fem_buckingham'
  | 'math_j_algorithm_tools'
  | 'math_j_scientific_stack';

interface MathLessonDiagramProps {
  type: MathDiagramType;
  lang: 'fa' | 'en';
}

export const MathLessonDiagram: React.FC<MathLessonDiagramProps> = ({ type, lang }) => {
  const isFa = lang === 'fa';
  const mappedSceneId = DIAGRAM_TYPE_TO_KONKOOR_SCENE[type];
  const [viewMode, setViewMode] = useState<'interactive' | 'classic'>('interactive');

  if (mappedSceneId && viewMode === 'interactive') {
    return (
      <div className="w-full" dir={isFa ? 'rtl' : 'ltr'}>
        <div className="kmv-lesson-embed-bar">
          <div className="kmv-embed-mode-group" role="tablist" aria-label={isFa ? 'نحوهٔ نمایش نمودار درس' : 'Diagram display mode'}>
            <button
              type="button"
              role="tab"
              aria-selected="true"
              className="kmv-embed-mode-btn is-active"
              onClick={() => setViewMode('interactive')}
            >
              {isFa ? 'انیمیشن شهودی کنکور (تعاملی)' : 'Interactive Visual Proof'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected="false"
              className="kmv-embed-mode-btn"
              onClick={() => setViewMode('classic')}
            >
              {isFa ? 'شماتیک کلاسیک عمران' : 'Classic Schematic'}
            </button>
          </div>
        </div>
        <KonkoorMathVisualStage sceneId={mappedSceneId} langMode={lang} compact />
      </div>
    );
  }

  return (
    <div className="w-full" dir={isFa ? 'rtl' : 'ltr'}>
      {mappedSceneId && (
        <div className="kmv-lesson-embed-bar">
          <div className="kmv-embed-mode-group" role="tablist" aria-label={isFa ? 'نحوهٔ نمایش نمودار درس' : 'Diagram display mode'}>
            <button
              type="button"
              role="tab"
              aria-selected="false"
              className="kmv-embed-mode-btn"
              onClick={() => setViewMode('interactive')}
            >
              {isFa ? 'انیمیشن شهودی کنکور (تعاملی)' : 'Interactive Visual Proof'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected="true"
              className="kmv-embed-mode-btn is-active"
              onClick={() => setViewMode('classic')}
            >
              {isFa ? 'شماتیک کلاسیک عمران' : 'Classic Schematic'}
            </button>
          </div>
        </div>
      )}
    <div className="w-full rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 sm:p-4 overflow-x-auto">
      <svg
        viewBox="0 0 640 270"
        className="w-full max-w-[640px] mx-auto h-auto select-none"
        role="img"
        aria-label={type}
      >
        <defs>
          <marker id="mathArrowNavy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#173B59" />
          </marker>
          <marker id="mathArrowGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#007AFF" />
          </marker>
          <marker id="mathArrowTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E" />
          </marker>
        </defs>

        {type === 'math_a_algebra_log' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'مقیاس خطی در برابر مقیاس لگاریتمی (منحنی دانه‌بندی خاک و بزرگی زلزله)' : 'Linear vs. Logarithmic Scale (Soil Gradation & Earthquake Magnitude)'}
            </text>
            {/* Axes */}
            <line x1="70" y1="220" x2="590" y2="220" stroke="#64748B" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            <line x1="70" y1="220" x2="70" y2="45" stroke="#64748B" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            {/* Log grid lines */}
            {[
              { x: 110, label: '0.01 mm' },
              { x: 220, label: '0.1 mm' },
              { x: 330, label: '1.0 mm' },
              { x: 440, label: '10 mm' },
              { x: 550, label: '100 mm' },
            ].map((tick) => (
              <g key={tick.label}>
                <line x1={tick.x} y1="55" x2={tick.x} y2="220" stroke="#CBD5E1" strokeDasharray="3 3" />
                <text x={tick.x} y="238" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-mono">
                  {tick.label}
                </text>
              </g>
            ))}
            {/* S-shaped soil gradation curve */}
            <path
              d="M 110 212 C 180 208, 255 182, 330 132 C 395 88, 455 62, 540 58"
              fill="none"
              stroke="#173B59"
              strokeWidth="3"
            />
            {/* Key points D10, D30, D60 */}
            <circle cx="245" cy="186" r="4.5" fill="#007AFF" />
            <text x="253" y="198" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">
              <SvgSymText text="D_10 (10%)" />
            </text>
            <circle cx="356" cy="116" r="4.5" fill="#0F766E" />
            <text x="364" y="114" className="fill-teal-700 dark:fill-teal-300 text-[11px] font-bold">
              <SvgSymText text="D_60 (60%)" />
            </text>
            <text x="28" y="135" transform="rotate(-90 28 135)" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
              {isFa ? 'درصد عبوری (%)' : 'Percent Passing (%)'}
            </text>
            <text x="330" y="258" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
              {isFa ? 'قطر دانه در مقیاس log₁₀(d) — هر گام برابر ×۱۰' : 'Particle diameter on log₁₀(d) scale (each decade = ×10)'}
            </text>
          </>
        )}

        {type === 'math_a_trig_vectors' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'تجزیه بردار نیروی مهاربند مایل به مؤلفه‌های افقی و قائم' : 'Resolving an Inclined Brace Force into Orthogonal Components'}
            </text>
            <line x1="90" y1="215" x2="540" y2="215" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            <line x1="120" y1="230" x2="120" y2="48" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            {/* Main vector F */}
            <line x1="120" y1="215" x2="430" y2="75" stroke="#173B59" strokeWidth="3.2" markerEnd="url(#mathArrowNavy)" />
            {/* Horizontal component Fx */}
            <line x1="120" y1="215" x2="430" y2="215" stroke="#0F766E" strokeWidth="2.8" markerEnd="url(#mathArrowTeal)" />
            {/* Vertical component Fy */}
            <line x1="430" y1="215" x2="430" y2="75" stroke="#007AFF" strokeWidth="2.8" strokeDasharray="6 4" markerEnd="url(#mathArrowGold)" />
            {/* Angle arc */}
            <path d="M 185 215 A 65 65 0 0 0 179 188" fill="none" stroke="#007AFF" strokeWidth="2" />
            <text x="196" y="205" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[12px] font-bold">θ = 30°</text>
            <text x="260" y="130" className="fill-[#173B59] dark:fill-slate-100 text-[12.5px] font-bold">
              F = 100 kN
            </text>
            <text x="275" y="236" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[12px] font-bold">
              <SvgSymText text="F_x = F cos(θ) = 86.6 kN" />
            </text>
            <text x="445" y="150" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[12px] font-bold">
              <SvgSymText text="F_y = F sin(θ) = 50.0 kN" />
            </text>
            <text x="108" y="60" className="fill-slate-500 text-[11px] font-mono">y</text>
            <text x="536" y="232" className="fill-slate-500 text-[11px] font-mono">x</text>
          </>
        )}

        {type === 'math_a_functions_units' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'مفهوم تابع مهندسی (تنش بر حسب کرنش) و سازگاری یکاهای SI' : 'Engineering Function Mapping (Stress vs. Strain) & SI Consistency'}
            </text>
            {/* Input box */}
            <rect x="45" y="75" width="155" height="90" rx="12" fill="#E2E8F0" className="dark:fill-slate-800" stroke="#173B59" strokeWidth="1.5" />
            <text x="122" y="106" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[12px] font-bold">
              {isFa ? 'ورودی (دامنه)' : 'Input (Domain)'}
            </text>
            <text x="122" y="128" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[12px] font-mono">
              ε = ΔL / L (mm/mm)
            </text>
            <text x="122" y="148" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10.5px]">
              0 ≤ ε ≤ 0.002
            </text>
            {/* Function machine */}
            <line x1="200" y1="120" x2="245" y2="120" stroke="#007AFF" strokeWidth="2.5" markerEnd="url(#mathArrowGold)" />
            <rect x="250" y="65" width="145" height="110" rx="14" fill="#173B59" />
            <text x="322" y="103" textAnchor="middle" className="fill-[#64B5FF] text-[12px] font-bold">
              {isFa ? 'قاعده تابع (قانون هوک)' : 'Function Rule'}
            </text>
            <text x="322" y="128" textAnchor="middle" className="fill-white text-[14px] font-mono font-bold">
              σ(ε) = E · ε
            </text>
            <text x="322" y="152" textAnchor="middle" className="fill-slate-200 text-[10.5px] font-mono">
              E = 200,000 MPa
            </text>
            <line x1="395" y1="120" x2="440" y2="120" stroke="#007AFF" strokeWidth="2.5" markerEnd="url(#mathArrowGold)" />
            {/* Output box */}
            <rect x="445" y="75" width="155" height="90" rx="12" fill="#CCFBF1" className="dark:fill-teal-950/60" stroke="#0F766E" strokeWidth="1.5" />
            <text x="522" y="106" textAnchor="middle" className="fill-teal-900 dark:fill-teal-200 text-[12px] font-bold">
              {isFa ? 'خروجی یکتا (برد)' : 'Unique Output (Range)'}
            </text>
            <text x="522" y="128" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[12px] font-mono">
              σ (MPa = N/mm²)
            </text>
            <text x="522" y="148" textAnchor="middle" className="fill-teal-700 dark:fill-teal-400 text-[10.5px]">
              1 MPa = 1000 kN/m²
            </text>
            {/* Unit strip */}
            <rect x="85" y="200" width="470" height="44" rx="10" fill="#F2F8FF" className="dark:fill-amber-950/40" stroke="#007AFF" strokeWidth="1.2" />
            <text x="320" y="226" textAnchor="middle" className="fill-amber-900 dark:fill-amber-200 text-[11.5px] font-semibold">
              {isFa ? 'کنترل ابعادی: [MPa] × [بی‌بعد] = [MPa] ✓  |  هرگز kN را با N یا m را با mm بدون تبدیل مخلوط نکنید!' : 'Dimensional check: [MPa] × [1] = [MPa] ✓ | Never mix kN/N or m/mm without explicit conversion!'}
            </text>
          </>
        )}

        {type === 'math_b_limit_deriv' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'همگرایی خط قاطع به خط مماس: شیب نمودار لنگر = نیروی برشی V(x)' : 'Secant-to-Tangent Convergence: Slope of Moment Curve = Shear V(x)'}
            </text>
            <line x1="70" y1="220" x2="585" y2="220" stroke="#64748B" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            <line x1="70" y1="220" x2="70" y2="42" stroke="#64748B" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            {/* Parabola M(x) */}
            <path d="M 90 220 Q 320 15, 550 220" fill="none" stroke="#173B59" strokeWidth="3" />
            {/* Secant line */}
            <line x1="170" y1="156" x2="410" y2="116" stroke="#007AFF" strokeWidth="2" strokeDasharray="6 4" />
            {/* Tangent line at x0 */}
            <line x1="125" y1="196" x2="310" y2="68" stroke="#0F766E" strokeWidth="2.5" />
            {/* Points */}
            <circle cx="195" cy="147" r="5" fill="#0F766E" />
            <circle cx="370" cy="123" r="5" fill="#007AFF" />
            <text x="195" y="134" textAnchor="end" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">P(x₀, M(x₀))</text>
            <text x="378" y="114" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">Q(x₀+Δx)</text>
            <text x="480" y="75" className="fill-teal-700 dark:fill-teal-300 text-[11.5px] font-bold">
              {isFa ? 'خط مماس: V = dM/dx' : 'Tangent: V = dM/dx'}
            </text>
            <text x="480" y="95" className="fill-amber-700 dark:fill-amber-300 text-[11px]">
              {isFa ? 'خط قاطع: ΔM/Δx (با Δx→0)' : 'Secant: ΔM/Δx (as Δx→0)'}
            </text>
            <text x="572" y="238" className="fill-slate-500 text-[11px] font-mono">x (m)</text>
            <text x="28" y="130" transform="rotate(-90 28 130)" textAnchor="middle" className="fill-slate-500 text-[11px] font-mono">M(x) kN·m</text>
          </>
        )}

        {type === 'math_b_extrema_beam' && (
          <>
            <text x="320" y="20" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'کاربرد مشتق در تیر: محل صفرشدن برش V(x)=0 دقیقاً محل لنگر بیشینه M_max است' : 'Extrema in Beams: Zero Shear V(x)=0 Pinpoints Maximum Moment M_max'}
            </text>
            {/* Shear V(x) top */}
            <line x1="90" y1="95" x2="550" y2="95" stroke="#64748B" strokeWidth="1.2" />
            <path d="M 110 55 L 530 135" fill="none" stroke="#0F766E" strokeWidth="2.8" />
            <polygon points="110,95 110,55 320,95" fill="#0F766E" fillOpacity="0.14" />
            <polygon points="320,95 530,95 530,135" fill="#007AFF" fillOpacity="0.16" />
            <circle cx="320" cy="95" r="4.5" fill="#DC2626" />
            <text x="115" y="50" className="fill-teal-700 dark:fill-teal-300 text-[11px] font-bold">V(x) = +20 kN</text>
            <text x="528" y="148" textAnchor="end" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">V(x) = -20 kN</text>
            <text x="330" y="86" className="fill-rose-600 dark:fill-rose-400 text-[11px] font-bold">V(5) = 0</text>
            {/* Vertical alignment line */}
            <line x1="320" y1="55" x2="320" y2="238" stroke="#DC2626" strokeWidth="1.4" strokeDasharray="4 4" />
            {/* Moment M(x) bottom */}
            <line x1="90" y1="238" x2="550" y2="238" stroke="#64748B" strokeWidth="1.2" />
            <path d="M 110 238 Q 320 132, 530 238" fill="#173B59" fillOpacity="0.12" stroke="#173B59" strokeWidth="2.8" />
            <circle cx="320" cy="185" r="5" fill="#DC2626" />
            <line x1="255" y1="185" x2="385" y2="185" stroke="#DC2626" strokeWidth="1.8" />
            <text x="320" y="175" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11.5px] font-bold">
              <SvgSymText text="M_max = 50 kN·m (مماس افقی)" />
            </text>
          </>
        )}

        {type === 'math_b_integral_dam' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'تفسیر انتگرال معین: جمع مستطیل‌های ریمان و نیروی هیدرواستاتیک سد' : 'Definite Integral: Riemann Rectangles & Hydrostatic Dam Thrust'}
            </text>
            {/* Left panel: Riemann sums */}
            <line x1="45" y1="220" x2="300" y2="220" stroke="#64748B" strokeWidth="1.4" />
            <line x1="45" y1="220" x2="45" y2="55" stroke="#64748B" strokeWidth="1.4" />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const x = 60 + i * 36;
              const h = 22 + i * 24;
              return (
                <rect
                  key={i}
                  x={x}
                  y={220 - h}
                  width="36"
                  height={h}
                  fill="#0F766E"
                  fillOpacity="0.22"
                  stroke="#0F766E"
                  strokeWidth="1.2"
                />
              );
            })}
            <path d="M 60 210 Q 170 165, 276 64" fill="none" stroke="#173B59" strokeWidth="2.6" />
            <text x="170" y="246" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[11px] font-semibold">
              {isFa ? 'جمع ریمان: Σ f(xᵢ)Δx → ∫ f(x)dx' : 'Riemann Sum: Σ f(xᵢ)Δx → ∫ f(x)dx'}
            </text>

            {/* Right panel: Hydrostatic wedge on dam */}
            <polygon points="485,60 540,60 580,220 485,220" fill="#CBD5E1" className="dark:fill-slate-700" stroke="#334155" strokeWidth="1.8" />
            <polygon points="485,75 485,220 365,220" fill="#0284C7" fillOpacity="0.24" stroke="#0284C7" strokeWidth="2" />
            {[95, 130, 165, 200].map((y, idx) => (
              <line
                key={y}
                x1={460 - idx * 24}
                y1={y}
                x2="482"
                y2={y}
                stroke="#0284C7"
                strokeWidth="2"
                markerEnd="url(#mathArrowNavy)"
              />
            ))}
            <text x="415" y="132" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[11px] font-bold">
              p(y) = γy
            </text>
            <text x="460" y="246" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[11px] font-semibold">
              {isFa ? 'نیروی کل سد: F = ∫₀ᴴ γy dy = ½γH²' : 'Total Thrust: F = ∫₀ᴴ γy dy = ½γH²'}
            </text>
          </>
        )}

        {type === 'math_c_polar_surface' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'مختصات قطبی پیرامون تونل دایره‌ای (r, θ) و سطح چندمتغیره z(x,y)' : 'Polar Coordinates Around a Circular Tunnel (r, θ) & Multivariable Surface'}
            </text>
            {/* Polar Tunnel */}
            <circle cx="185" cy="142" r="78" fill="#E2E8F0" fillOpacity="0.45" stroke="#64748B" strokeDasharray="4 4" />
            <circle cx="185" cy="142" r="42" fill="#FFFFFF" className="dark:fill-[#0B1722]" stroke="#173B59" strokeWidth="2.6" />
            <line x1="90" y1="142" x2="285" y2="142" stroke="#94A3B8" strokeWidth="1.2" />
            <line x1="185" y1="50" x2="185" y2="232" stroke="#94A3B8" strokeWidth="1.2" />
            <line x1="185" y1="142" x2="245" y2="94" stroke="#007AFF" strokeWidth="2.5" markerEnd="url(#mathArrowGold)" />
            <circle cx="245" cy="94" r="4" fill="#007AFF" />
            <text x="252" y="88" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">(r, θ)</text>
            <text x="185" y="250" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
              x = r cosθ , y = r sinθ
            </text>

            {/* Right: Contour surface */}
            {[82, 62, 42, 22].map((rx, idx) => (
              <ellipse
                key={rx}
                cx="465"
                cy="142"
                rx={rx}
                ry={rx * 0.62}
                fill="#0F766E"
                fillOpacity={0.08 + idx * 0.07}
                stroke="#0F766E"
                strokeWidth="1.6"
              />
            ))}
            <circle cx="465" cy="142" r="3.5" fill="#173B59" />
            <text x="465" y="250" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
              {isFa ? 'خطوط تراز z(x,y) = c (نقشه توپوگرافی / نشست پی)' : 'Level Contours z(x,y) = c (Terrain / Settlement)'}
            </text>
          </>
        )}

        {type === 'math_c_gradient_seepage' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'تعامد بردار گرادیان ∇h بر خطوط هم‌پتانسیل (جریان نشت دارسی در خاک)' : 'Gradient Orthogonality to Equipotential Contours (Darcy Seepage)'}
            </text>
            {/* Equipotential curves */}
            {[115, 200, 290, 385, 480].map((x, idx) => (
              <g key={x}>
                <path
                  d={`M ${x} 52 Q ${x + 35} 140, ${x - 10} 225`}
                  fill="none"
                  stroke="#173B59"
                  strokeWidth="2"
                  strokeDasharray={idx === 2 ? undefined : '5 3'}
                />
                <text x={x} y="242" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-mono">
                  h={20 - idx * 3}m
                </text>
              </g>
            ))}
            {/* Flow lines perpendicular (-grad h) */}
            <path d="M 110 105 C 215 112, 340 116, 495 110" fill="none" stroke="#0F766E" strokeWidth="2.6" markerEnd="url(#mathArrowTeal)" />
            <path d="M 105 170 C 215 178, 340 176, 485 168" fill="none" stroke="#0F766E" strokeWidth="2.6" markerEnd="url(#mathArrowTeal)" />
            {/* +grad h arrow pointing opposite */}
            <line x1="304" y1="114" x2="232" y2="112" stroke="#007AFF" strokeWidth="3" markerEnd="url(#mathArrowGold)" />
            <circle cx="304" cy="114" r="4.5" fill="#007AFF" />
            <text x="245" y="96" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11.5px] font-bold">
              +∇h ({isFa ? 'بیشترین افزایش هد' : 'steepest rise'})
            </text>
            <text x="418" y="98" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[11.5px] font-bold">
              v = -k∇h ({isFa ? 'مسیر جریان آب' : 'seepage flow'})
            </text>
          </>
        )}

        {type === 'math_c_multiple_flux' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'نگاشت ژاکوبین المان FEM و قضیه دیورژانس گاوس (شار حجم کنترل)' : 'FEM Jacobian Element Mapping & Gauss Divergence Control Volume'}
            </text>
            {/* Reference element -> Physical distorted element */}
            <rect x="55" y="85" width="90" height="90" fill="#173B59" fillOpacity="0.12" stroke="#173B59" strokeWidth="2" />
            <text x="100" y="134" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11.5px] font-mono">dξ dη</text>
            <line x1="155" y1="130" x2="205" y2="130" stroke="#007AFF" strokeWidth="2.5" markerEnd="url(#mathArrowGold)" />
            <text x="180" y="118" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">det(J)</text>
            <polygon points="220,92 315,75 300,180 212,168" fill="#0F766E" fillOpacity="0.16" stroke="#0F766E" strokeWidth="2" />
            <text x="262" y="134" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-mono">dx dy = |J|dξdη</text>

            {/* Right: Control volume Gauss Divergence */}
            <rect x="415" y="80" width="120" height="100" rx="14" fill="#0284C7" fillOpacity="0.14" stroke="#173B59" strokeWidth="2.2" />
            <line x1="365" y1="130" x2="410" y2="130" stroke="#0F766E" strokeWidth="2.5" markerEnd="url(#mathArrowTeal)" />
            <line x1="538" y1="130" x2="588" y2="130" stroke="#007AFF" strokeWidth="2.5" markerEnd="url(#mathArrowGold)" />
            <line x1="475" y1="78" x2="475" y2="48" stroke="#007AFF" strokeWidth="2.2" markerEnd="url(#mathArrowGold)" />
            <text x="475" y="134" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[12px] font-bold">
              ∭ (∇·F) dV
            </text>
            <text x="475" y="208" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-semibold">
              {isFa ? 'شار خروجی سطحی = ∬ F·n dS' : 'Surface Flux = ∬ F·n dS'}
            </text>
          </>
        )}

        {type === 'math_d_matrix_system' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'دستگاه تعادل سازه‌ای Ku = F و معنای هندسی دترمینان det(A)' : 'Structural Equilibrium Ku = F & Geometric Meaning of det(A)'}
            </text>
            {/* Left: 2-spring axial assembly */}
            <rect x="42" y="75" width="12" height="110" fill="#173B59" />
            <polyline points="54,130 72,130 80,115 92,145 104,115 116,145 124,130 142,130" fill="none" stroke="#173B59" strokeWidth="2.4" />
            <circle cx="152" cy="130" r="12" fill="#007AFF" stroke="#173B59" strokeWidth="2" />
            <text x="152" y="134" textAnchor="middle" fill="#122333" fontSize="11" fontWeight="800">u₁</text>
            <polyline points="164,130 182,130 190,115 202,145 214,115 226,145 234,130 252,130" fill="none" stroke="#0F766E" strokeWidth="2.4" />
            <circle cx="262" cy="130" r="12" fill="#0F766E" stroke="#173B59" strokeWidth="2" />
            <text x="262" y="134" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">u₂</text>
            <line x1="274" y1="130" x2="316" y2="130" stroke="#007AFF" strokeWidth="2.8" markerEnd="url(#mathArrowGold)" />
            <text x="298" y="116" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">F₂</text>
            <text x="98" y="102" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-300 text-[11px] font-mono">k₁</text>
            <text x="208" y="102" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[11px] font-mono">k₂</text>
            <text x="175" y="210" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11.5px] font-mono">
              [[k₁+k₂, -k₂], [-k₂, k₂]] u = F
            </text>

            {/* Right: Unit square -> parallelogram area |det(A)| */}
            <rect x="375" y="115" width="60" height="60" fill="#94A3B8" fillOpacity="0.2" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.5" />
            <text x="405" y="150" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">Area = 1</text>
            <line x1="444" y1="145" x2="480" y2="145" stroke="#007AFF" strokeWidth="2.2" markerEnd="url(#mathArrowGold)" />
            <text x="462" y="135" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">A</text>
            <polygon points="495,175 568,162 595,95 522,108" fill="#173B59" fillOpacity="0.18" stroke="#173B59" strokeWidth="2.2" />
            <text x="546" y="140" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11px] font-bold">
              Area = |det A|
            </text>
            <text x="546" y="210" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px]">
              {isFa ? 'det(K)=0 ⇔ ناپایداری هندسی' : 'det(K)=0 ⇔ mechanism'}
            </text>
          </>
        )}

        {type === 'math_d_rank_nullspace' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'رتبه ماتریس سختی و فضای پوچ Null(K): تفاوت سازه پایدار و مکانیزم' : 'Stiffness Matrix Rank & Null(K): Stable Structure vs. Mechanism'}
            </text>
            {/* Left: Full rank stable */}
            <rect x="40" y="55" width="250" height="175" rx="12" fill="#0F766E" fillOpacity="0.08" stroke="#0F766E" strokeWidth="1.8" />
            <text x="165" y="78" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[12px] font-bold">
              {isFa ? 'سازه مقید و پایدار (رتبه کامل)' : 'Restrained Stable Frame (Full Rank)'}
            </text>
            <polygon points="85,180 165,105 245,180" fill="none" stroke="#173B59" strokeWidth="3" />
            <polygon points="75,195 95,195 85,180" fill="#0F766E" />
            <circle cx="245" cy="188" r="7" fill="none" stroke="#0F766E" strokeWidth="2.2" />
            <text x="165" y="214" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-mono">
              rank(K) = n · Null(K) = {'{0}'}
            </text>

            {/* Right: Rank deficient mechanism */}
            <rect x="350" y="55" width="250" height="175" rx="12" fill="#E11D48" fillOpacity="0.08" stroke="#E11D48" strokeWidth="1.8" />
            <text x="475" y="78" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[12px] font-bold">
              {isFa ? 'مکانیزم / کمبود تکیه‌گاه (رتبه ناقص)' : 'Mechanism / Rigid-Body Mode (Rank Deficient)'}
            </text>
            <polygon points="400,180 435,105 550,105 515,180" fill="none" stroke="#E11D48" strokeWidth="2.6" strokeDasharray="5 3" />
            <line x1="490" y1="95" x2="545" y2="95" stroke="#007AFF" strokeWidth="2.6" markerEnd="url(#mathArrowGold)" />
            <text x="515" y="88" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10.5px] font-bold">u ∈ Null(K)</text>
            <text x="475" y="214" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[11px] font-mono">
              K u = 0 (u ≠ 0) · det(K) = 0
            </text>
          </>
        )}

        {type === 'math_d_eigen_modes' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'مقادیر و بردارهای ویژه: مودهای طبیعی ساختمان و محورهای تنش اصلی' : 'Eigenvalues & Eigenvectors: Building Natural Modes & Principal Stress Axes'}
            </text>
            {/* Mode 1 */}
            <line x1="80" y1="215" x2="180" y2="215" stroke="#173B59" strokeWidth="3" />
            <line x1="130" y1="65" x2="130" y2="215" stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="1.3" />
            <polyline points="130,215 156,145 174,78" fill="none" stroke="#173B59" strokeWidth="3" />
            <circle cx="156" cy="145" r="5" fill="#007AFF" />
            <circle cx="174" cy="78" r="5" fill="#007AFF" />
            <text x="130" y="238" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11.5px] font-bold">
              Mode 1 (φ₁ = [0.618, 1]ᵀ)
            </text>

            {/* Mode 2 */}
            <line x1="255" y1="215" x2="355" y2="215" stroke="#173B59" strokeWidth="3" />
            <line x1="305" y1="65" x2="305" y2="215" stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="1.3" />
            <polyline points="305,215 344,145 278,78" fill="none" stroke="#0F766E" strokeWidth="3" />
            <circle cx="344" cy="145" r="5" fill="#0F766E" />
            <circle cx="278" cy="78" r="5" fill="#0F766E" />
            <text x="305" y="238" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11.5px] font-bold">
              Mode 2 (φ₂ = [-1.618, 1]ᵀ)
            </text>

            {/* Right: Principal Stress Orthogonal Eigenvectors */}
            <g transform="translate(505,138) rotate(-25)">
              <rect x="-34" y="-34" width="68" height="68" fill="#173B59" fillOpacity="0.12" stroke="#173B59" strokeWidth="2" />
              <line x1="36" y1="0" x2="72" y2="0" stroke="#007AFF" strokeWidth="2.8" markerEnd="url(#mathArrowGold)" />
              <line x1="-36" y1="0" x2="-72" y2="0" stroke="#007AFF" strokeWidth="2.8" markerEnd="url(#mathArrowGold)" />
              <line x1="0" y1="-36" x2="0" y2="-66" stroke="#0F766E" strokeWidth="2.4" markerEnd="url(#mathArrowTeal)" />
              <line x1="0" y1="36" x2="0" y2="66" stroke="#0F766E" strokeWidth="2.4" markerEnd="url(#mathArrowTeal)" />
            </g>
            <text x="505" y="238" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11.5px] font-bold">
              σ₁ ⊥ σ₂ (v₁·v₂ = 0)
            </text>
          </>
        )}

        {type === 'math_d_lu_least_squares' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'تصویر عمودی کمترین مربعات (AᵀAx̂ = Aᵀb) و تجزیه LU ماتریس سختی' : 'Least Squares Orthogonal Projection (AᵀAx̂ = Aᵀb) & LU Factorization'}
            </text>
            {/* Left: Orthogonal projection onto Col(A) */}
            <polygon points="45,195 190,145 305,185 160,235" fill="#173B59" fillOpacity="0.12" stroke="#173B59" strokeWidth="1.8" />
            <text x="242" y="196" className="fill-[#173B59] dark:fill-slate-200 text-[11px] font-bold">Col(A)</text>
            <line x1="120" y1="190" x2="215" y2="75" stroke="#007AFF" strokeWidth="2.8" markerEnd="url(#mathArrowGold)" />
            <line x1="120" y1="190" x2="215" y2="178" stroke="#0F766E" strokeWidth="2.8" markerEnd="url(#mathArrowTeal)" />
            <line x1="215" y1="178" x2="215" y2="78" stroke="#E11D48" strokeWidth="2" strokeDasharray="4 3" />
            <rect x="205" y="168" width="10" height="10" fill="none" stroke="#E11D48" strokeWidth="1.4" />
            <text x="155" y="118" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[12px] font-bold">b</text>
            <text x="172" y="205" className="fill-teal-700 dark:fill-teal-300 text-[11.5px] font-bold">p = Ax̂</text>
            <text x="234" y="128" className="fill-rose-600 dark:fill-rose-400 text-[11px] font-bold">e ⊥ Col(A)</text>

            {/* Right: A = L * U triangular block schematic */}
            <rect x="365" y="90" width="60" height="60" fill="#173B59" fillOpacity="0.15" stroke="#173B59" strokeWidth="2" />
            <text x="395" y="125" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[13px] font-bold">A</text>
            <text x="442" y="126" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[15px] font-bold">=</text>
            <polygon points="460,90 460,150 520,150" fill="#0F766E" fillOpacity="0.22" stroke="#0F766E" strokeWidth="2" />
            <text x="480" y="138" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[12px] font-bold">L</text>
            <polygon points="535,90 595,90 595,150" fill="#007AFF" fillOpacity="0.25" stroke="#007AFF" strokeWidth="2" />
            <text x="576" y="112" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[12px] font-bold">U</text>
            <text x="480" y="185" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">
              Ly = b → Ux = y
            </text>
            <text x="480" y="208" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[10.5px]">
              {isFa ? 'حل سریع چند ترکیب بار در FEM' : 'Fast multi-load-case FEM solve'}
            </text>
          </>
        )}

        {type === 'math_e_slope_field' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'میدان شیب معادله دیفرانسیل مرتبه اول و همگرایی به تعادل ماندگار' : 'First-Order ODE Slope Field & Convergence to Steady Equilibrium'}
            </text>
            <line x1="65" y1="225" x2="585" y2="225" stroke="#64748B" strokeWidth="1.6" />
            <line x1="65" y1="45" x2="65" y2="225" stroke="#64748B" strokeWidth="1.6" />
            <line x1="65" y1="130" x2="585" y2="130" stroke="#007AFF" strokeWidth="1.8" strokeDasharray="6 4" />
            <text x="580" y="122" textAnchor="end" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">
              {isFa ? 'تراز تعادل y∞ = q/k' : 'Steady State y∞ = q/k'}
            </text>
            {/* Decay curve from above */}
            <path d="M 65 62 C 170 72, 270 116, 560 128" fill="none" stroke="#173B59" strokeWidth="2.8" />
            <circle cx="65" cy="62" r="4.5" fill="#173B59" />
            {/* Growth curve from below */}
            <path d="M 65 205 C 170 192, 270 144, 560 132" fill="none" stroke="#0F766E" strokeWidth="2.8" />
            <circle cx="65" cy="205" r="4.5" fill="#0F766E" />
            {/* Slope ticks */}
            {[120, 200, 280, 360, 440, 520].map((tx) => (
              <g key={tx}>
                <line x1={tx - 8} y1="74" x2={tx + 8} y2="84" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1={tx - 8} y1="186" x2={tx + 8} y2="176" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1={tx - 8} y1="130" x2={tx + 8} y2="130" stroke="#007AFF" strokeWidth="1.5" />
              </g>
            ))}
            <text x="325" y="250" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">
              dy/dt = -k y + q · y(t) = y∞ + (y₀ - y∞) e^(-kt)
            </text>
          </>
        )}

        {type === 'math_e_damping_regimes' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'سه رژیم میرایی در معادله حرکت مرتبه دوم (m u″ + c u′ + k u = 0)' : 'Damping Regimes in 2nd-Order Structural ODE (m u″ + c u′ + k u = 0)'}
            </text>
            <line x1="65" y1="145" x2="585" y2="145" stroke="#64748B" strokeWidth="1.4" />
            <line x1="65" y1="45" x2="65" y2="230" stroke="#64748B" strokeWidth="1.6" />
            {/* Underdamped oscillating curve */}
            <path d="M 65 65 Q 115 215, 165 145 T 265 145 T 365 145 T 465 145 T 565 145" fill="none" stroke="#173B59" strokeWidth="2.8" />
            {/* Decay envelope */}
            <path d="M 65 65 Q 200 112, 565 142" fill="none" stroke="#007AFF" strokeWidth="1.5" strokeDasharray="5 4" />
            {/* Critically damped */}
            <path d="M 65 65 C 125 68, 175 138, 320 144 L 565 145" fill="none" stroke="#0F766E" strokeWidth="2.6" />
            {/* Overdamped */}
            <path d="M 65 65 C 165 78, 290 120, 565 140" fill="none" stroke="#E11D48" strokeWidth="2.2" strokeDasharray="6 3" />
            <text x="195" y="76" className="fill-[#173B59] dark:fill-sky-300 text-[11px] font-bold">
              {isFa ? 'زیربحرانی (0 < ζ < 1)' : 'Underdamped (0 < ζ < 1)'}
            </text>
            <text x="330" y="132" className="fill-teal-700 dark:fill-teal-300 text-[11px] font-bold">
              {isFa ? 'بحرانی (ζ = 1)' : 'Critical (ζ = 1)'}
            </text>
            <text x="415" y="108" className="fill-rose-600 dark:fill-rose-400 text-[11px] font-bold">
              {isFa ? 'فوق‌بحرانی (ζ > 1)' : 'Overdamped (ζ > 1)'}
            </text>
            <text x="325" y="252" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">
              r = -ζ ωₙ ± ωₙ √(ζ² - 1) · Envelope: ±A e^(-ζ ωₙ t)
            </text>
          </>
        )}

        {type === 'math_e_bvp_laplace' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'مسئله مقدار مرزی تیر/کمانش ستون (BVP) و نگاشت لاپلاس به حوزه s' : 'Beam/Buckling Boundary Value Problem (BVP) & Laplace s-Domain Mapping'}
            </text>
            {/* Left: Euler Column Buckling BVP */}
            <rect x="35" y="50" width="265" height="190" rx="12" fill="#173B59" fillOpacity="0.06" stroke="#173B59" strokeWidth="1.6" />
            <text x="167" y="72" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11.5px] font-bold">
              {isFa ? 'کمانش اویلر (BVP با مقادیر ویژه)' : 'Euler Buckling (BVP Eigenvalues)'}
            </text>
            <line x1="125" y1="88" x2="125" y2="205" stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="1.4" />
            <path d="M 125 88 Q 185 146, 125 205" fill="none" stroke="#007AFF" strokeWidth="3" />
            <circle cx="125" cy="88" r="4" fill="#173B59" />
            <circle cx="125" cy="205" r="4" fill="#173B59" />
            <text x="225" y="135" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[10.5px] font-mono">
              EI y″ + P y = 0
            </text>
            <text x="225" y="155" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10.5px] font-mono font-bold">
              P_cr = π²EI / (KL)²
            </text>
            <text x="167" y="226" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
              y(0) = 0,  y(L) = 0
            </text>

            {/* Right: Laplace Transform Box */}
            <rect x="335" y="50" width="270" height="190" rx="12" fill="#0F766E" fillOpacity="0.07" stroke="#0F766E" strokeWidth="1.6" />
            <text x="470" y="72" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11.5px] font-bold">
              {isFa ? 'تبدیل لاپلاس: ODE زمانی ← جبر در حوزه s' : 'Laplace Transform: Time ODE → s-Algebra'}
            </text>
            <rect x="355" y="92" width="100" height="44" rx="8" fill="#FFFFFF" stroke="#173B59" strokeWidth="1.5" />
            <text x="405" y="118" textAnchor="middle" className="fill-[#173B59] text-[11px] font-bold">ODE: y(t)</text>
            <line x1="457" y1="114" x2="490" y2="114" stroke="#007AFF" strokeWidth="2.4" markerEnd="url(#mathArrowGold)" />
            <rect x="494" y="92" width="96" height="44" rx="8" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
            <text x="542" y="118" textAnchor="middle" className="fill-teal-800 text-[11px] font-bold">Y(s) = H(s)F(s)</text>
            <text x="470" y="172" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">
              L{'{'}y′{'}'} = sY(s) - y(0)
            </text>
            <text x="470" y="196" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-mono">
              u(t) = (h * p)(t)  [Duhamel]
            </text>
          </>
        )}

        {type === 'math_f_complex_phasor' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'صفحه مختلط، فرمول اویلر (z = r e^(iθ)) و فازور پاسخ فرکانسی سازه' : 'Complex Plane, Euler Formula (z = r e^(iθ)) & Structural Frequency Phasor'}
            </text>
            {/* Left: Argand plane */}
            <line x1="60" y1="150" x2="290" y2="150" stroke="#64748B" strokeWidth="1.5" />
            <line x1="175" y1="50" x2="175" y2="235" stroke="#64748B" strokeWidth="1.5" />
            <circle cx="175" cy="150" r="68" fill="none" stroke="#CBD5E1" strokeWidth="1.4" strokeDasharray="4 3" />
            <line x1="175" y1="150" x2="228" y2="105" stroke="#173B59" strokeWidth="3" markerEnd="url(#mathArrowNavy)" />
            <line x1="228" y1="105" x2="228" y2="150" stroke="#0F766E" strokeWidth="1.6" strokeDasharray="3 3" />
            <text x="285" y="143" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-bold">Re(z)</text>
            <text x="182" y="60" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-bold">Im(z)</text>
            <text x="236" y="98" className="fill-[#173B59] dark:fill-white text-[11.5px] font-bold">z = r e^(iθ)</text>
            <text x="200" y="142" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10.5px] font-bold">θ</text>
            <text x="175" y="252" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-mono">
              e^(iθ) = cos θ + i sin θ
            </text>

            {/* Right: Complex Transfer Function H(omega) */}
            <rect x="335" y="62" width="265" height="158" rx="12" fill="#173B59" fillOpacity="0.06" stroke="#173B59" strokeWidth="1.6" />
            <text x="467" y="88" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[12px] font-bold">
              {isFa ? 'تابع انتقال مختلط در دینامیک سازه' : 'Complex Frequency Response H(ω)'}
            </text>
            <text x="467" y="122" textAnchor="middle" className="fill-[#0F766E] dark:fill-teal-300 text-[12px] font-mono font-bold">
              H(ω) = 1 / [(k - mω²) + i cω]
            </text>
            <text x="467" y="156" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px]">
              {isFa ? 'اندازه |H(ω)| = دامنه پاسخ پایدار' : 'Magnitude |H(ω)| = Steady amplitude'}
            </text>
            <text x="467" y="182" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px]">
              {isFa ? 'زاویه arg H(ω) = تأخیر فاز نسبت به بار' : 'Angle arg H(ω) = Phase lag behind load'}
            </text>
          </>
        )}

        {type === 'math_f_fourier_spectrum' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'دوگانگی حوزه زمان و حوزه فرکانس (سری و تبدیل فوریه سیگنال زلزله)' : 'Time-Domain vs. Frequency-Domain Duality (Fourier Series & Seismic Spectrum)'}
            </text>
            {/* Left: Time domain wave */}
            <rect x="35" y="52" width="255" height="175" rx="10" fill="#173B59" fillOpacity="0.05" stroke="#173B59" strokeWidth="1.5" />
            <text x="162" y="72" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11.5px] font-bold">
              {isFa ? 'حوزه زمان f(t)' : 'Time Domain f(t)'}
            </text>
            <line x1="52" y1="145" x2="274" y2="145" stroke="#94A3B8" strokeWidth="1.2" />
            <path d="M 52 145 L 70 112 L 88 178 L 106 96 L 128 192 L 152 104 L 176 184 L 200 118 L 226 168 L 252 132 L 274 145" fill="none" stroke="#173B59" strokeWidth="2.4" />
            <text x="162" y="214" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              a_g(t) = Σ cₙ cos(nω₀t - φₙ)
            </text>

            {/* Arrow */}
            <line x1="296" y1="138" x2="342" y2="138" stroke="#007AFF" strokeWidth="2.8" markerEnd="url(#mathArrowGold)" />
            <text x="319" y="126" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">FFT</text>

            {/* Right: Frequency spectrum */}
            <rect x="350" y="52" width="255" height="175" rx="10" fill="#0F766E" fillOpacity="0.06" stroke="#0F766E" strokeWidth="1.5" />
            <text x="477" y="72" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11.5px] font-bold">
              {isFa ? 'طیف فرکانسی |F(ω)|' : 'Frequency Spectrum |F(ω)|'}
            </text>
            <line x1="370" y1="190" x2="585" y2="190" stroke="#64748B" strokeWidth="1.4" />
            {[
              { x: 392, h: 32 },
              { x: 422, h: 68 },
              { x: 452, h: 98 },
              { x: 482, h: 52 },
              { x: 512, h: 28 },
              { x: 542, h: 16 },
              { x: 570, h: 10 },
            ].map((bar, idx) => (
              <rect
                key={idx}
                x={bar.x - 8}
                y={190 - bar.h}
                width="16"
                height={bar.h}
                rx="2"
                fill={idx === 2 ? '#007AFF' : '#0F766E'}
              />
            ))}
            <text x="452" y="86" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10px] font-bold">
              {isFa ? 'فرکانس غالب ω_dom' : 'Dominant ω_dom'}
            </text>
            <text x="477" y="214" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              F(ω) = ∫ f(t) e^(-iωt) dt
            </text>
          </>
        )}

        {type === 'math_f_pde_civil' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'سه معادله PDE کلاسیک در مهندسی عمران: انتشار (تحکیم)، موج (خاک) و لاپلاس (نشت)' : 'The 3 Canonical Civil PDEs: Diffusion (Consolidation), Wave (Soil) & Laplace (Seepage)'}
            </text>
            {/* Box 1: Parabolic (Consolidation / Heat) */}
            <rect x="26" y="54" width="186" height="186" rx="10" fill="#173B59" fillOpacity="0.07" stroke="#173B59" strokeWidth="1.6" />
            <text x="119" y="76" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11.5px] font-bold">
              {isFa ? '۱. سهموی (انتشار/تحکیم)' : '1. Parabolic (Diffusion)'}
            </text>
            <text x="119" y="102" textAnchor="middle" className="fill-[#0F766E] dark:fill-teal-300 text-[11px] font-mono font-bold">
              ∂u/∂t = c_v ∂²u/∂z²
            </text>
            <path d="M 48 195 Q 119 125, 190 195" fill="none" stroke="#173B59" strokeWidth="2.4" />
            <path d="M 48 195 Q 119 158, 190 195" fill="none" stroke="#007AFF" strokeWidth="2" strokeDasharray="4 3" />
            <text x="119" y="224" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
              {isFa ? 'تحکیم ترزاقی / گرمای بتن' : 'Terzaghi / Mass Concrete'}
            </text>

            {/* Box 2: Hyperbolic (Wave) */}
            <rect x="227" y="54" width="186" height="186" rx="10" fill="#0F766E" fillOpacity="0.07" stroke="#0F766E" strokeWidth="1.6" />
            <text x="320" y="76" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11.5px] font-bold">
              {isFa ? '۲. هذلولوی (موج برشی)' : '2. Hyperbolic (Wave)'}
            </text>
            <text x="320" y="102" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[11px] font-mono font-bold">
              ∂²u/∂t² = V_s² ∂²u/∂z²
            </text>
            <path d="M 248 165 Q 272 130, 296 165 T 344 165 T 392 165" fill="none" stroke="#0F766E" strokeWidth="2.5" />
            <text x="320" y="224" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
              {isFa ? 'انتشار موج زلزله در خاک' : '1D Seismic Site Response'}
            </text>

            {/* Box 3: Elliptic (Laplace) */}
            <rect x="428" y="54" width="186" height="186" rx="10" fill="#007AFF" fillOpacity="0.10" stroke="#007AFF" strokeWidth="1.6" />
            <text x="521" y="76" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11.5px] font-bold">
              {isFa ? '۳. بیضوی (لاپلاس/نشت)' : '3. Elliptic (Laplace)'}
            </text>
            <text x="521" y="102" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11px] font-mono font-bold">
              ∂²h/∂x² + ∂²h/∂y² = 0
            </text>
            <path d="M 455 135 Q 521 205, 587 135" fill="none" stroke="#173B59" strokeWidth="2" />
            <path d="M 472 135 Q 521 182, 570 135" fill="none" stroke="#173B59" strokeWidth="2" />
            <line x1="521" y1="125" x2="521" y2="195" stroke="#007AFF" strokeWidth="1.8" strokeDasharray="3 3" />
            <text x="521" y="224" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
              {isFa ? 'شبکه جریان نشت زیر سد' : 'Steady Dam Seepage'}
            </text>
          </>
        )}

        {type === 'math_g_error_conditioning' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'تقابل خطای برش و خطای گردکردن (منحنی V) + عدد شرطی ماتریس سختی' : 'Truncation vs. Round-off Error (V-Curve) & Stiffness Conditioning'}
            </text>
            {/* Left: V-Curve */}
            <rect x="24" y="42" width="292" height="205" rx="10" fill="#173B59" fillOpacity="0.05" stroke="#173B59" strokeWidth="1.4" />
            <text x="170" y="62" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11px] font-bold">
              {isFa ? 'خطای کل در مقیاس لگاریتمی log(E) بر حسب log(h)' : 'Total Error log(E) vs. Step log(h)'}
            </text>
            <line x1="54" y1="212" x2="296" y2="212" stroke="#64748B" strokeWidth="1.3" />
            <line x1="54" y1="78" x2="54" y2="212" stroke="#64748B" strokeWidth="1.3" />
            <path d="M 74 96 L 166 190 L 280 94" fill="none" stroke="#0F766E" strokeWidth="2.6" />
            <line x1="166" y1="84" x2="166" y2="212" stroke="#007AFF" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="166" cy="190" r="4.5" fill="#007AFF" />
            <text x="108" y="114" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[9.5px] font-bold">
              {isFa ? 'غالبیت گردکردن' : 'Round-off'}
            </text>
            <text x="235" y="114" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9.5px] font-bold">
              {isFa ? 'غالبیت برش' : 'Truncation'}
            </text>
            <text x="166" y="229" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10px] font-mono font-bold">
              h* (optimal)
            </text>

            {/* Right: Ill-conditioned 2-spring system */}
            <rect x="332" y="42" width="284" height="205" rx="10" fill="#007AFF" fillOpacity="0.08" stroke="#007AFF" strokeWidth="1.4" />
            <text x="474" y="62" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">
              {isFa ? 'بدشرطی در سازه: نسبت سختی k₁/k₂ = 10⁶' : 'Ill-Conditioned Structure: k₁/k₂ = 10⁶'}
            </text>
            <rect x="352" y="102" width="16" height="52" fill="#475569" rx="2" />
            <rect x="368" y="116" width="84" height="24" rx="4" fill="#173B59" />
            <text x="410" y="132" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">k₁ = 10⁸</text>
            <circle cx="462" cy="128" r="7" fill="#007AFF" />
            <path d="M 469 128 L 484 118 L 498 138 L 512 118 L 526 138 L 540 128" fill="none" stroke="#0F766E" strokeWidth="2.2" />
            <circle cx="546" cy="128" r="7" fill="#0F766E" />
            <text x="505" y="156" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-mono font-bold">k₂ = 10²</text>
            <text x="474" y="190" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11px] font-mono font-bold">
              κ₂(K) ≈ k₁/k₂ ⇒ log₁₀(κ) ≈ 6 digits lost
            </text>
            <text x="474" y="216" textAnchor="middle" className="fill-slate-600 dark:text-slate-300 text-[10px]">
              {isFa ? 'تفاوت سختی شدید موجب بزرگنمایی خطای عددی می‌شود' : 'Extreme stiffness contrast amplifies numerical error'}
            </text>
          </>
        )}

        {type === 'math_g_root_quadrature' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'ریشه‌یابی نیوتن-رافسون (کلبروک-وایت) و انتگرال‌گیری عددی سیمپسون/گاوس' : 'Newton-Raphson Root-Finding & Simpson/Gauss Numerical Quadrature'}
            </text>
            {/* Left: Newton-Raphson */}
            <rect x="24" y="42" width="290" height="205" rx="10" fill="#173B59" fillOpacity="0.05" stroke="#173B59" strokeWidth="1.4" />
            <text x="169" y="62" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11px] font-bold">
              {isFa ? 'همگرایی درجه دوم نیوتن-رافسون' : 'Quadratic Newton-Raphson Steps'}
            </text>
            <line x1="44" y1="186" x2="296" y2="186" stroke="#64748B" strokeWidth="1.4" />
            <path d="M 60 218 Q 165 182, 272 78" fill="none" stroke="#173B59" strokeWidth="2.4" />
            {/* Tangent from x0 */}
            <line x1="252" y1="98" x2="184" y2="186" stroke="#007AFF" strokeWidth="2" strokeDasharray="4 2" />
            <circle cx="252" cy="98" r="4" fill="#007AFF" />
            <circle cx="184" cy="186" r="4" fill="#0F766E" />
            <circle cx="132" cy="186" r="4.5" fill="#DC2626" />
            <text x="252" y="204" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">x₀</text>
            <text x="184" y="204" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono">x₁</text>
            <text x="132" y="204" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-mono font-bold">x*</text>
            <text x="169" y="232" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
              xₙ₊₁ = xₙ − f(xₙ)/f&apos;(xₙ)
            </text>

            {/* Right: Gauss / Simpson Quadrature */}
            <rect x="330" y="42" width="286" height="205" rx="10" fill="#0F766E" fillOpacity="0.06" stroke="#0F766E" strokeWidth="1.4" />
            <text x="473" y="62" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">
              {isFa ? 'انتگرال‌گیری عددی در FEM و احجام خاکی' : 'Gauss Quadrature (FEM) & Simpson Rule'}
            </text>
            <line x1="354" y1="190" x2="594" y2="190" stroke="#64748B" strokeWidth="1.4" />
            <path d="M 366 190 L 366 140 Q 473 72, 580 132 L 580 190 Z" fill="#0F766E" fillOpacity="0.16" stroke="#0F766E" strokeWidth="2" />
            <line x1="428" y1="110" x2="428" y2="190" stroke="#007AFF" strokeWidth="2" strokeDasharray="3 3" />
            <line x1="518" y1="108" x2="518" y2="190" stroke="#007AFF" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="428" cy="110" r="4.5" fill="#007AFF" />
            <circle cx="518" cy="108" r="4.5" fill="#007AFF" />
            <text x="428" y="206" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9.5px] font-mono">ξ₁=-1/√3</text>
            <text x="518" y="206" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9.5px] font-mono">ξ₂=+1/√3</text>
            <text x="473" y="232" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
              ∫ f(ξ)dξ ≈ Σ wᵢ f(ξᵢ)
            </text>
          </>
        )}

        {type === 'math_g_ode_fdm' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'گام‌برداری عددی ODE (اویلر در برابر RK4) و شبکه تفاضل محدود ۵نقطه‌ای PDE' : 'Numerical ODE Stepping (Euler vs. RK4) & 5-Point FDM Stencil'}
            </text>
            {/* Left: Euler vs RK4 */}
            <rect x="24" y="42" width="290" height="205" rx="10" fill="#173B59" fillOpacity="0.05" stroke="#173B59" strokeWidth="1.4" />
            <text x="169" y="62" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11px] font-bold">
              {isFa ? 'اویلر (۱ شیب) در برابر رانگ-کوتا (۴ شیب)' : 'Euler (1 Slope) vs. RK4 (4 Slopes)'}
            </text>
            <line x1="48" y1="205" x2="294" y2="205" stroke="#64748B" strokeWidth="1.3" />
            <path d="M 60 88 Q 145 162, 282 194" fill="none" stroke="#173B59" strokeWidth="2.4" />
            <path d="M 60 88 L 135 178 L 210 156 L 282 204" fill="none" stroke="#DC2626" strokeWidth="2" strokeDasharray="5 3" />
            <circle cx="135" cy="144" r="4" fill="#0F766E" />
            <circle cx="210" cy="175" r="4" fill="#0F766E" />
            <circle cx="282" cy="194" r="4" fill="#0F766E" />
            <text x="232" y="138" textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-bold">
              {isFa ? 'انحراف اویلر (O(h))' : 'Euler Drift O(h)'}
            </text>
            <text x="169" y="228" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold">
              {isFa ? 'نقاط سبز: RK4 منطبق بر منحنی دقیق O(h⁴)' : 'Teal dots: RK4 tracking exact O(h⁴)'}
            </text>

            {/* Right: 5-point FDM Stencil */}
            <rect x="330" y="42" width="286" height="205" rx="10" fill="#0F766E" fillOpacity="0.06" stroke="#0F766E" strokeWidth="1.4" />
            <text x="473" y="62" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">
              {isFa ? 'الگوی ۵نقطه‌ای تفاضل محدود (نشت لاپلاس)' : '5-Point FDM Stencil (Laplace Seepage)'}
            </text>
            <line x1="413" y1="142" x2="533" y2="142" stroke="#173B59" strokeWidth="2" />
            <line x1="473" y1="88" x2="473" y2="196" stroke="#173B59" strokeWidth="2" />
            <circle cx="473" cy="142" r="10" fill="#007AFF" />
            <circle cx="413" cy="142" r="7" fill="#0F766E" />
            <circle cx="533" cy="142" r="7" fill="#0F766E" />
            <circle cx="473" cy="88" r="7" fill="#0F766E" />
            <circle cx="473" cy="196" r="7" fill="#0F766E" />
            <text x="473" y="146" textAnchor="middle" className="fill-white text-[9.5px] font-mono font-bold">i,j</text>
            <text x="380" y="146" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-mono">i-1,j</text>
            <text x="566" y="146" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-mono">i+1,j</text>
            <text x="473" y="76" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-mono">i,j+1</text>
            <text x="473" y="213" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[9.5px] font-mono">i,j-1</text>
            <text x="473" y="234" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[10px] font-mono font-bold">
              hᵢ,ⱼ = ¼(hᵢ₊₁,ⱼ + hᵢ₋₁,ⱼ + hᵢ,ⱼ₊₁ + hᵢ,ⱼ₋₁)
            </text>
          </>
        )}

        {type === 'math_j_algorithm_tools' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'نردبان انتخاب ابزار محاسباتی در مهندسی عمران و چرخه تفکر الگوریتمی' : 'Civil Computational Tool Selection Ladder & Algorithmic Cycle'}
            </text>
            {[
              { x: 30, titleFa: '۱. حل دستی و تخمین', titleEn: '1. Hand Check', subFa: 'تعادل، ابعاد، مرتبه بزرگی', subEn: 'Equilibrium & units', color: '#173B59' },
              { x: 180, titleFa: '۲. صفحه‌گسترده', titleEn: '2. Spreadsheet', subFa: 'جدول طراحی تکراری', subEn: 'Tabular checks', color: '#0F766E' },
              { x: 330, titleFa: '۳. اسکریپت علمی', titleEn: '3. Octave / Python', subFa: 'ماتریس، ODE، داده', subEn: 'Matrices, ODE, stats', color: '#0066D6' },
              { x: 480, titleFa: '۴. نرم‌افزار FEM', titleEn: '4. Commercial FEM', subFa: 'مدل سه‌بعدی کامل', subEn: 'Full 3D models', color: '#475569' },
            ].map((b, i) => (
              <g key={i}>
                <rect x={b.x} y={64} width="132" height="106" rx="10" fill={b.color} fillOpacity="0.10" stroke={b.color} strokeWidth="1.6" />
                <text x={b.x + 66} y={98} textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11px] font-bold">
                  {isFa ? b.titleFa : b.titleEn}
                </text>
                <text x={b.x + 66} y={130} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
                  {isFa ? b.subFa : b.subEn}
                </text>
                {i < 3 && (
                  <line x1={b.x + 132} y1={117} x2={b.x + 150} y2={117} stroke="#007AFF" strokeWidth="2.2" markerEnd="url(#mathArrowGold)" />
                )}
              </g>
            ))}
            <rect x="64" y="196" width="512" height="44" rx="8" fill="#173B59" fillOpacity="0.06" stroke="#173B59" strokeWidth="1.2" strokeDasharray="4 3" />
            <text x="320" y="222" textAnchor="middle" className="fill-[#173B59] dark:fill-[#64B5FF] text-[11px] font-bold">
              {isFa
                ? 'اصل طلایی: ابزار پیچیده‌تر هرگز جایگزین کنترل دستی، تحلیل ابعادی و آزمون حالت مرزی نیست!'
                : 'Golden Rule: Complex solvers never replace hand checks, unit audits & benchmark verification!'}
            </text>
          </>
        )}

        {type === 'math_j_scientific_stack' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'پشته محاسبات علمی مهندسی عمران: Octave/MATLAB و Python + خط لوله اعتبارسنجی' : 'Civil Scientific Computing Stack: Octave/MATLAB, Python & Verification Pipeline'}
            </text>
            {/* Left stack: Octave/MATLAB */}
            <rect x="28" y="48" width="276" height="114" rx="10" fill="#173B59" fillOpacity="0.06" stroke="#173B59" strokeWidth="1.5" />
            <text x="166" y="70" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11.5px] font-bold">
              GNU Octave / MATLAB
            </text>
            <text x="166" y="96" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono">
              u = K \ F;  [V, D] = eig(K, M);
            </text>
            <text x="166" y="122" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
              {isFa ? 'جبر ماتریسی برداری، تحلیل مودال و رسم طیف' : 'Vectorized matrices, modal analysis & plotting'}
            </text>
            <text x="166" y="144" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-semibold">
              {isFa ? 'GNU Octave کاملاً رایگان و متن‌باز است' : 'GNU Octave is free & open-source'}
            </text>

            {/* Right stack: Python */}
            <rect x="336" y="48" width="276" height="114" rx="10" fill="#0F766E" fillOpacity="0.07" stroke="#0F766E" strokeWidth="1.5" />
            <text x="474" y="70" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11.5px] font-bold">
              Scientific Python Ecosystem
            </text>
            <text x="474" y="96" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10.5px] font-mono">
              NumPy · SciPy · SymPy · Matplotlib
            </text>
            <text x="474" y="122" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
              {isFa ? 'حل ODE/بهینه‌سازی، جبر نمادین و داده آزمایشگاهی' : 'ODE/optimization, symbolic checks & lab data'}
            </text>
            <text x="474" y="144" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10px] font-semibold">
              {isFa ? 'مناسب دفترچه‌های محاسباتی بازتولیدپذیر' : 'Ideal for reproducible calculation notebooks'}
            </text>

            {/* Bottom verification bar */}
            <rect x="28" y="182" width="584" height="62" rx="10" fill="#007AFF" fillOpacity="0.10" stroke="#007AFF" strokeWidth="1.5" />
            <text x="320" y="204" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">
              {isFa ? 'چهار قفل بازتولیدپذیری و کنترل خطای کد مهندسی' : 'Four Pillars of Reproducible Engineering Code QA'}
            </text>
            <text x="320" y="228" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10.5px]">
              {isFa
                ? '۱. ثبت صریح واحدهای SI   ·   ۲. تست با حالت تحلیلی بسته   ·   ۳. کنترل باقیمانده ||Ku-F||   ·   ۴. نسخه‌بندی و مستندسازی'
                : '1. Explicit SI units   ·   2. Analytical benchmark test   ·   3. Residual ||Ku-F|| check   ·   4. Versioned notebook'}
            </text>
          </>
        )}

        {type === 'math_h_distributions' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'توزیع‌های کلیدی احتمال در مهندسی عمران: نرمال (بتن)، پواسون (ترافیک) و گامبل (سیلاب)' : 'Key Civil Distributions: Normal (Concrete), Poisson (Traffic) & Gumbel (Floods)'}
            </text>
            {/* Panel 1: Normal / Lognormal */}
            <rect x="22" y="42" width="188" height="202" rx="10" fill="#173B59" fillOpacity="0.05" stroke="#173B59" strokeWidth="1.4" />
            <text x="116" y="62" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11px] font-bold">
              {isFa ? 'نرمال و لوگ‌نرمال' : 'Normal & Lognormal'}
            </text>
            <line x1="36" y1="188" x2="196" y2="188" stroke="#64748B" strokeWidth="1.2" />
            <path d="M 42 186 C 68 184, 88 86, 116 86 C 144 86, 164 184, 190 186" fill="#173B59" fillOpacity="0.14" stroke="#173B59" strokeWidth="2.2" />
            <line x1="88" y1="112" x2="88" y2="188" stroke="#007AFF" strokeWidth="1.8" strokeDasharray="3 2" />
            <text x="88" y="206" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9.5px] font-mono font-bold">
              5% (f′c)
            </text>
            <text x="116" y="228" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px]">
              {isFa ? 'مقاومت بتن و خاک' : 'Concrete & Soil Strength'}
            </text>

            {/* Panel 2: Poisson */}
            <rect x="226" y="42" width="188" height="202" rx="10" fill="#0F766E" fillOpacity="0.06" stroke="#0F766E" strokeWidth="1.4" />
            <text x="320" y="62" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">
              {isFa ? 'پواسون (گسسته)' : 'Poisson (Discrete)'}
            </text>
            <line x1="242" y1="188" x2="398" y2="188" stroke="#64748B" strokeWidth="1.2" />
            {[
              { x: 258, h: 24 },
              { x: 278, h: 58 },
              { x: 298, h: 86 },
              { x: 318, h: 94 },
              { x: 338, h: 72 },
              { x: 358, h: 44 },
              { x: 378, h: 22 },
            ].map((b, i) => (
              <rect key={i} x={b.x - 6} y={188 - b.h} width="12" height={b.h} rx="2" fill={i === 3 ? '#007AFF' : '#0F766E'} />
            ))}
            <text x="320" y="206" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[9.5px] font-mono font-bold">
              P(k) = λ^k e^(-λ) / k!
            </text>
            <text x="320" y="228" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px]">
              {isFa ? 'ورود خودرو / رخداد زلزله' : 'Traffic Arrivals / Quakes'}
            </text>

            {/* Panel 3: Gumbel Extreme Value */}
            <rect x="430" y="42" width="188" height="202" rx="10" fill="#007AFF" fillOpacity="0.09" stroke="#007AFF" strokeWidth="1.4" />
            <text x="524" y="62" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">
              {isFa ? 'گامبل (مقادیر حدی)' : 'Gumbel (Extreme Value)'}
            </text>
            <line x1="444" y1="188" x2="604" y2="188" stroke="#64748B" strokeWidth="1.2" />
            <path d="M 450 186 C 464 184, 474 90, 494 90 C 516 90, 540 166, 600 184" fill="#007AFF" fillOpacity="0.22" stroke="#0066D6" strokeWidth="2.2" />
            <line x1="566" y1="145" x2="566" y2="188" stroke="#DC2626" strokeWidth="1.8" strokeDasharray="3 2" />
            <text x="566" y="206" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9.5px] font-mono font-bold">
              Q₁₀₀ (T=100yr)
            </text>
            <text x="524" y="228" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px]">
              {isFa ? 'سیلاب و باد حداکثر سالانه' : 'Annual Peak Flood & Wind'}
            </text>
          </>
        )}

        {type === 'math_h_ci_regression' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'فاصله اطمینان نمونه‌گیری (1/√n) و برازش کمترین مربعات موهر-کولمب (OLS)' : 'Sampling Confidence Interval (1/√n) & Mohr-Coulomb OLS Regression'}
            </text>
            {/* Left: CI shrinking with n */}
            <rect x="24" y="42" width="286" height="202" rx="10" fill="#173B59" fillOpacity="0.05" stroke="#173B59" strokeWidth="1.4" />
            <text x="167" y="62" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11px] font-bold">
              {isFa ? 'کاهش عرض فاصله اطمینان با رشد حجم نمونه n' : 'CI Narrowing as Sample Size n Grows'}
            </text>
            <line x1="167" y1="78" x2="167" y2="210" stroke="#0F766E" strokeWidth="1.6" strokeDasharray="4 3" />
            <text x="167" y="226" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-mono font-bold">
              {isFa ? 'میانگین واقعی μ' : 'True Mean μ'}
            </text>
            {[
              { y: 102, hw: 88, label: 'n = 9' },
              { y: 142, hw: 44, label: 'n = 36' },
              { y: 182, hw: 22, label: 'n = 144' },
            ].map((row, idx) => (
              <g key={idx}>
                <line x1={167 - row.hw} y1={row.y} x2={167 + row.hw} y2={row.y} stroke="#007AFF" strokeWidth="4" strokeLinecap="round" />
                <circle cx="167" cy={row.y} r="4" fill="#173B59" />
                <text x="50" y={row.y + 4} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono font-bold">
                  {row.label}
                </text>
              </g>
            ))}

            {/* Right: OLS Regression + Residuals */}
            <rect x="330" y="42" width="286" height="202" rx="10" fill="#007AFF" fillOpacity="0.08" stroke="#007AFF" strokeWidth="1.4" />
            <text x="473" y="62" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">
              {isFa ? 'رگرسیون کمترین مربعات: τ_f = c + σ_n tan(φ)' : 'OLS Fit: τ_f = c + σ_n tan(φ)'}
            </text>
            <line x1="358" y1="205" x2="594" y2="205" stroke="#64748B" strokeWidth="1.3" />
            <line x1="358" y1="78" x2="358" y2="205" stroke="#64748B" strokeWidth="1.3" />
            <line x1="358" y1="184" x2="586" y2="92" stroke="#173B59" strokeWidth="2.4" />
            {[
              { x: 390, y: 164, yhat: 171 },
              { x: 432, y: 162, yhat: 154 },
              { x: 474, y: 129, yhat: 137 },
              { x: 516, y: 128, yhat: 120 },
              { x: 558, y: 97, yhat: 103 },
            ].map((pt, i) => (
              <g key={i}>
                <line x1={pt.x} y1={pt.y} x2={pt.x} y2={pt.yhat} stroke="#DC2626" strokeWidth="1.6" strokeDasharray="2.5 2" />
                <circle cx={pt.x} cy={pt.y} r="4.5" fill="#007AFF" stroke="#FFFFFF" strokeWidth="1.2" />
              </g>
            ))}
            <text x="473" y="226" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[10px] font-mono">
              min Σ e_i² = min Σ (y_i − ŷ_i)²
            </text>
          </>
        )}

        {type === 'math_h_reliability_mc' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'قابلیت اعتماد سازه: هم‌پوشانی مقاومت R و بار S، شاخص β و شبیه‌سازی مونت‌کارلو' : 'Structural Reliability: R vs. S Overlap, Reliability Index β & Monte Carlo'}
            </text>
            {/* Left: Overlapping R & S */}
            <rect x="24" y="42" width="288" height="202" rx="10" fill="#173B59" fillOpacity="0.05" stroke="#173B59" strokeWidth="1.4" />
            <text x="168" y="62" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11px] font-bold">
              {isFa ? 'توزیع بار S و مقاومت R' : 'Load S & Resistance R PDFs'}
            </text>
            <line x1="40" y1="196" x2="296" y2="196" stroke="#64748B" strokeWidth="1.3" />
            {/* S bell */}
            <path d="M 46 195 C 74 192, 92 94, 122 94 C 152 94, 170 192, 198 195" fill="#007AFF" fillOpacity="0.22" stroke="#007AFF" strokeWidth="2.2" />
            {/* R bell */}
            <path d="M 134 195 C 162 192, 182 94, 212 94 C 242 94, 260 192, 288 195" fill="#173B59" fillOpacity="0.20" stroke="#173B59" strokeWidth="2.2" />
            <text x="115" y="88" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10.5px] font-bold">S</text>
            <text x="218" y="88" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[10.5px] font-bold">R</text>
            <text x="166" y="182" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[9.5px] font-bold">
              {isFa ? 'تداخل (R < S)' : 'Overlap'}
            </text>
            <text x="168" y="224" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
              P_f = P(R − S &lt; 0)
            </text>

            {/* Right: Safety Margin M = R - S */}
            <rect x="328" y="42" width="288" height="202" rx="10" fill="#0F766E" fillOpacity="0.06" stroke="#0F766E" strokeWidth="1.4" />
            <text x="472" y="62" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">
              {isFa ? 'حاشیه ایمنی M = R − S و شاخص β' : 'Safety Margin M = R − S & Index β'}
            </text>
            <line x1="344" y1="196" x2="600" y2="196" stroke="#64748B" strokeWidth="1.3" />
            {/* Failure tail shading M < 0 */}
            <path d="M 356 195 C 378 193, 396 178, 412 152 L 412 195 Z" fill="#DC2626" fillOpacity="0.55" />
            {/* Full M curve */}
            <path d="M 356 195 C 398 192, 434 90, 488 90 C 542 90, 566 192, 594 195" fill="none" stroke="#0F766E" strokeWidth="2.4" />
            {/* Zero limit state line */}
            <line x1="412" y1="84" x2="412" y2="196" stroke="#DC2626" strokeWidth="1.8" strokeDasharray="4 3" />
            {/* Mean M line */}
            <line x1="488" y1="84" x2="488" y2="196" stroke="#173B59" strokeWidth="1.5" strokeDasharray="3 3" />
            {/* Beta arrow */}
            <line x1="414" y1="126" x2="486" y2="126" stroke="#007AFF" strokeWidth="2.2" />
            <text x="450" y="118" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10.5px] font-mono font-bold">
              β·σ_M
            </text>
            <text x="386" y="182" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9.5px] font-bold">P_f</text>
            <text x="412" y="210" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9.5px] font-mono">0</text>
            <text x="488" y="210" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[9.5px] font-mono">μ_M</text>
            <text x="472" y="232" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
              β = μ_M / σ_M ⇒ P_f = Φ(−β)
            </text>
          </>
        )}

        {type === 'math_i_lp_feasible' && (
          <>
            <text x="320" y="24" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[13px] font-bold">
              {isFa
                ? 'برنامه‌ریزی خطی (LP): ناحیه شدنی محدب و رأس بهینه سیمپلکس'
                : 'Linear Programming (LP): Convex Feasible Polygon & Simplex Optimal Vertex'}
            </text>
            {/* Left Panel: Feasible Polygon */}
            <rect x="20" y="40" width="335" height="212" rx="10" fill="#173B59" fillOpacity="0.06" stroke="#173B59" strokeWidth="1.3" />
            <line x1="56" y1="220" x2="332" y2="220" stroke="#64748B" strokeWidth="1.5" />
            <line x1="56" y1="220" x2="56" y2="58" stroke="#64748B" strokeWidth="1.5" />
            {/* Feasible region polygon */}
            <polygon points="56,220 220,220 250,152 178,98 56,120" fill="#173B59" fillOpacity="0.22" stroke="#173B59" strokeWidth="2" />
            {/* Constraint lines */}
            <line x1="56" y1="120" x2="322" y2="74" stroke="#007AFF" strokeWidth="1.6" strokeDasharray="5 3" />
            <line x1="130" y1="62" x2="292" y2="184" stroke="#0F766E" strokeWidth="1.6" strokeDasharray="5 3" />
            <line x1="210" y1="234" x2="285" y2="72" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
            {/* Iso-objective line at optimal corner (178, 98) */}
            <line x1="108" y1="68" x2="278" y2="140" stroke="#10B981" strokeWidth="2.2" />
            {/* Corner vertices */}
            {[
              [56, 220],
              [220, 220],
              [250, 152],
              [56, 120],
            ].map(([vx, vy], i) => (
              <circle key={i} cx={vx} cy={vy} r="4" fill="#007AFF" stroke="#FFFFFF" strokeWidth="1.2" />
            ))}
            <circle cx="178" cy="98" r="6" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
            <text x="190" y="90" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-bold">
              {isFa ? 'رأس بهینه (x₁*, x₂*)' : 'Optimal Vertex x*'}
            </text>
            <text x="148" y="176" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-200 text-[10.5px] font-bold">
              {isFa ? 'ناحیه شدنی (Feasible)' : 'Feasible Region'}
            </text>
            <text x="326" y="236" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">x₁</text>
            <text x="46" y="64" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">x₂</text>

            {/* Right Panel: Simplex Concept & Sensitivity */}
            <rect x="372" y="40" width="248" height="212" rx="10" fill="#007AFF" fillOpacity="0.08" stroke="#007AFF" strokeWidth="1.3" />
            <text x="496" y="64" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">
              {isFa ? 'منطق سیمپلکس و قیمت سایه' : 'Simplex Logic & Shadow Price'}
            </text>
            <text x="496" y="92" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[10.5px] font-mono">
              max Z = c₁x₁ + c₂x₂
            </text>
            <text x="496" y="114" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
              A·x ≤ b,   x ≥ 0
            </text>
            <line x1="392" y1="130" x2="600" y2="130" stroke="#007AFF" strokeOpacity="0.4" strokeWidth="1" />
            <text x="496" y="152" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[10px]">
              {isFa ? '۱. بهینه سراسری همیشه در یک رأس است' : '1. Optimum always lies on a vertex'}
            </text>
            <text x="496" y="176" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[10px]">
              {isFa ? '۲. قید فعال: متغیر کمکی sᵢ = 0' : '2. Binding constraint: slack sᵢ = 0'}
            </text>
            <text x="496" y="200" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[10px]">
              {isFa ? '۳. قیمت سایه: λᵢ = ∂Z*/∂bᵢ' : '3. Shadow price: λᵢ = ∂Z*/∂bᵢ'}
            </text>
            <text x="496" y="232" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-bold">
              {isFa ? 'حرکت از رأس به رأس تا بهبود = ۰' : 'Pivot corner-to-corner until optimal'}
            </text>
          </>
        )}

        {type === 'math_i_grad_kkt' && (
          <>
            <text x="320" y="24" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[13px] font-bold">
              {isFa
                ? 'نزول گرادیان روی خطوط تراز و شرط بهینگی مقید (KKT)'
                : 'Gradient Descent on Level Contours & KKT Constrained Optimality'}
            </text>
            {/* Left: Unconstrained Gradient Descent */}
            <rect x="20" y="40" width="292" height="212" rx="10" fill="#173B59" fillOpacity="0.06" stroke="#173B59" strokeWidth="1.3" />
            <text x="166" y="60" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-200 text-[11px] font-bold">
              {isFa ? 'نزول گرادیان: xₖ₊₁ = xₖ − α∇f(xₖ)' : 'Gradient Descent: xₖ₊₁ = xₖ − α∇f(xₖ)'}
            </text>
            <ellipse cx="172" cy="154" rx="108" ry="62" fill="none" stroke="#6BA0C7" strokeWidth="1.2" opacity="0.55" />
            <ellipse cx="172" cy="154" rx="72" ry="40" fill="none" stroke="#6BA0C7" strokeWidth="1.4" opacity="0.75" />
            <ellipse cx="172" cy="154" rx="36" ry="20" fill="#007AFF" fillOpacity="0.14" stroke="#007AFF" strokeWidth="1.6" />
            {/* Zig-zag descent trajectory */}
            <polyline
              points="74,116 112,182 138,136 156,164 166,149 172,154"
              fill="none"
              stroke="#007AFF"
              strokeWidth="2.4"
            />
            <circle cx="74" cy="116" r="4.5" fill="#173B59" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="172" cy="154" r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.8" />
            <text x="74" y="106" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[9.5px] font-mono">x₀</text>
            <text x="192" y="158" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono font-bold">x*</text>
            <text x="166" y="238" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px]">
              {isFa ? 'جهت −∇f بر خط تراز عمود است' : '−∇f is perpendicular to contours'}
            </text>

            {/* Right: KKT Constrained Geometry */}
            <rect x="328" y="40" width="292" height="212" rx="10" fill="#0F766E" fillOpacity="0.06" stroke="#0F766E" strokeWidth="1.3" />
            <text x="474" y="60" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">
              {isFa ? 'تفسیر هندسی شرط KKT روی مرز قید' : 'Geometric KKT Condition at Boundary'}
            </text>
            {/* Feasible half-space below curve */}
            <path d="M 352 178 Q 470 112 598 158 L 598 226 L 352 226 Z" fill="#0F766E" fillOpacity="0.14" />
            <path d="M 352 178 Q 470 112 598 158" fill="none" stroke="#DC2626" strokeWidth="2.2" />
            {/* Tangent objective contour */}
            <circle cx="468" cy="100" r="40" fill="none" stroke="#173B59" strokeWidth="1.7" strokeDasharray="4 3" />
            <circle cx="468" cy="100" r="22" fill="none" stroke="#173B59" strokeWidth="1.2" opacity="0.55" />
            {/* KKT point */}
            <circle cx="472" cy="140" r="5.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.8" />
            {/* Opposing gradient arrows */}
            <line x1="472" y1="140" x2="476" y2="178" stroke="#173B59" strokeWidth="2.2" />
            <line x1="472" y1="140" x2="468" y2="104" stroke="#DC2626" strokeWidth="2.2" />
            <text x="514" y="176" className="fill-[#173B59] dark:fill-sky-200 text-[10px] font-mono font-bold">∇f(x*)</text>
            <text x="518" y="108" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-mono font-bold">∇g(x*)</text>
            <text x="474" y="238" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-mono">
              ∇f + μ∇g = 0,  μ ≥ 0,  μ·g(x*) = 0
            </text>
          </>
        )}

        {type === 'math_k_tensor_variational' && (
          <>
            <text x="320" y="24" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[13px] font-bold">
              {isFa
                ? 'تانسور تنش کوشی (σᵢⱼ) و اصل حداقل انرژی پتانسیل (δΠ = 0)'
                : 'Cauchy Stress Tensor (σᵢⱼ) & Minimum Potential Energy (δΠ = 0)'}
            </text>
            {/* Left: 3D Cauchy Stress Element */}
            <rect x="20" y="40" width="292" height="212" rx="10" fill="#173B59" fillOpacity="0.06" stroke="#173B59" strokeWidth="1.3" />
            <text x="166" y="60" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-200 text-[11px] font-bold">
              {isFa ? 'المان تنش سه‌بعدی محیط پیوسته' : '3D Continuum Stress Element'}
            </text>
            {/* Isometric cube */}
            <polygon points="116,126 196,126 196,198 116,198" fill="#173B59" fillOpacity="0.16" stroke="#173B59" strokeWidth="1.8" />
            <polygon points="116,126 148,96 228,96 196,126" fill="#2A6391" fillOpacity="0.22" stroke="#173B59" strokeWidth="1.8" />
            <polygon points="196,126 228,96 228,168 196,198" fill="#0F273B" fillOpacity="0.22" stroke="#173B59" strokeWidth="1.8" />
            {/* Normal stress arrows */}
            <line x1="172" y1="110" x2="172" y2="74" stroke="#007AFF" strokeWidth="2.4" />
            <polygon points="172,70 167,79 177,79" fill="#007AFF" />
            <text x="184" y="82" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10px] font-mono font-bold">σ₂₂</text>

            <line x1="212" y1="148" x2="256" y2="148" stroke="#007AFF" strokeWidth="2.4" />
            <polygon points="260,148 251,143 251,153" fill="#007AFF" />
            <text x="266" y="152" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10px] font-mono font-bold">σ₁₁</text>

            {/* Shear arrows */}
            <line x1="212" y1="138" x2="212" y2="108" stroke="#0F766E" strokeWidth="2" />
            <text x="234" y="114" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-mono">τ₁₂</text>

            <text x="166" y="234" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
              σᵢⱼ = σⱼᵢ,   σᵢⱼ,ⱼ + bᵢ = 0
            </text>

            {/* Right: Minimum Potential Energy Bowl */}
            <rect x="328" y="40" width="292" height="212" rx="10" fill="#007AFF" fillOpacity="0.08" stroke="#007AFF" strokeWidth="1.3" />
            <text x="474" y="60" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-bold">
              {isFa ? 'اصل حداقل انرژی پتانسیل کل (Π = U − W)' : 'Minimum Total Potential Energy (Π = U − W)'}
            </text>
            <line x1="354" y1="202" x2="594" y2="202" stroke="#64748B" strokeWidth="1.3" />
            <line x1="364" y1="202" x2="364" y2="80" stroke="#64748B" strokeWidth="1.3" />
            {/* Energy parabola */}
            <path d="M 382 96 Q 478 242 574 96" fill="none" stroke="#173B59" strokeWidth="2.6" />
            {/* Stationary tangent at minimum */}
            <line x1="436" y1="169" x2="520" y2="169" stroke="#10B981" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="478" cy="169" r="5.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.8" />
            <text x="478" y="155" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono font-bold">
              δΠ = 0
            </text>
            <text x="478" y="218" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">
              {isFa ? 'جواب تعادل واقعی u*(x)' : 'Equilibrium Displacement u*(x)'}
            </text>
            <text x="474" y="238" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[9.5px]">
              {isFa ? 'ریلی-ریتز و شکل ضعیف → ماتریس سختی FEM' : 'Rayleigh-Ritz & Weak Form → FEM [K]{u}={F}'}
            </text>
          </>
        )}

        {type === 'math_k_fem_buckingham' && (
          <>
            <text x="320" y="24" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[13px] font-bold">
              {isFa
                ? 'توابع شکل اجزای محدود (FEM) و مدل‌سازی/قابلیت اعتماد پیشرفته'
                : 'FEM Hat Shape Functions Nᵢ(x) & Reliability U-Space (FORM)'}
            </text>
            {/* Left: FEM 1D Hat Shape Functions */}
            <rect x="20" y="40" width="292" height="212" rx="10" fill="#173B59" fillOpacity="0.06" stroke="#173B59" strokeWidth="1.3" />
            <text x="166" y="60" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-200 text-[11px] font-bold">
              {isFa ? 'توابع شکل کلاهی گالرکین Nᵢ(x)' : 'Galerkin Hat Basis Functions Nᵢ(x)'}
            </text>
            <line x1="42" y1="184" x2="292" y2="184" stroke="#64748B" strokeWidth="1.5" />
            {/* Hat functions */}
            <polyline points="56,112 126,184" fill="none" stroke="#6BA0C7" strokeWidth="1.8" strokeDasharray="4 3" />
            <polygon points="56,184 126,112 196,184" fill="#007AFF" fillOpacity="0.2" stroke="#007AFF" strokeWidth="2.4" />
            <polyline points="126,184 196,112 266,184" fill="none" stroke="#0F766E" strokeWidth="2" />
            {[
              [56, 'x₁'],
              [126, 'x₂'],
              [196, 'x₃'],
              [266, 'x₄'],
            ].map(([nx, lbl]) => (
              <g key={String(lbl)}>
                <circle cx={Number(nx)} cy="184" r="4" fill="#173B59" stroke="#FFFFFF" strokeWidth="1.2" />
                <text x={Number(nx)} y="200" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-mono">
                  {lbl}
                </text>
              </g>
            ))}
            <text x="126" y="102" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[10px] font-mono font-bold">N₂(x)=1</text>
            <text x="166" y="232" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
              uₕ(x) = Σ uᵢ Nᵢ(x) ⇒ [K]&#123;u&#125; = &#123;F&#125;
            </text>

            {/* Right: FORM Reliability U-Space & Buckingham Pi */}
            <rect x="328" y="40" width="292" height="212" rx="10" fill="#0F766E" fillOpacity="0.06" stroke="#0F766E" strokeWidth="1.3" />
            <text x="474" y="60" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">
              {isFa ? 'فضای نرمال استاندارد FORM و شاخص β' : 'FORM Standard Normal Space (β Distance)'}
            </text>
            <line x1="364" y1="154" x2="584" y2="154" stroke="#64748B" strokeWidth="1.2" />
            <line x1="464" y1="214" x2="464" y2="76" stroke="#64748B" strokeWidth="1.2" />
            {/* Standard normal concentric contours */}
            <circle cx="464" cy="154" r="24" fill="none" stroke="#6BA0C7" strokeWidth="1.1" strokeDasharray="3 3" />
            <circle cx="464" cy="154" r="48" fill="none" stroke="#6BA0C7" strokeWidth="1.2" strokeDasharray="3 3" />
            {/* Limit state surface g(u) = 0 */}
            <path d="M 412 86 Q 486 106 544 188" fill="none" stroke="#DC2626" strokeWidth="2.2" />
            {/* Shortest distance β to MPP u* */}
            <line x1="464" y1="154" x2="498" y2="120" stroke="#007AFF" strokeWidth="2.6" />
            <circle cx="498" cy="120" r="5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x="488" y="148" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[11px] font-mono font-bold">β</text>
            <text x="514" y="114" className="fill-rose-700 dark:fill-rose-400 text-[9.5px] font-mono font-bold">u* (MPP)</text>
            <text x="474" y="232" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">
              β = min ||u||  s.t. g(u)=0  |  Π = n − k
            </text>
          </>
        )}
      </svg>
    </div>
    </div>
  );
};
