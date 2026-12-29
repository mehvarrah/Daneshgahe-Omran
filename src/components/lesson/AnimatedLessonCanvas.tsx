import React, { useId } from 'react';
import { DiagramType } from '../../data/module_specs';
import { AnimSceneKind } from '../../data/lesson_storyboards';
import type { LangMode } from '../views/ChapterSandbox';
import { EngineeringDiagram, resolveSubVariant, DiagramSubVariant } from '../diagrams/EngineeringDiagram';
import { SvgSymText } from './TextbookMath';

interface AnimatedLessonCanvasProps {
  diagram: DiagramType;
  modKey?: string;
  animScene: AnimSceneKind;
  params: Record<string, number>;
  t: number; // 0..1 keyframe progress within current slide
  langMode: LangMode;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function seg(t: number, start: number, end: number) {
  return clamp01((t - start) / Math.max(0.0001, end - start));
}

interface TopicCanvasMeta {
  shortTitleFa: string;
  shortTitleEn: string;
  overviewHeader: string;
  overviewFooter: string;
  fbdFooter: string;
  stressFooter: string;
  labModelCaption: string;
  labGaugeFooter: string;
}

function getTopicCanvasMeta(
  v: DiagramSubVariant,
  diagram: DiagramType,
  p: Record<string, number>,
  isEn: boolean
): TopicCanvasMeta {
  const safeA = Math.max(40, p.A || p.b * p.t || 500);
  const safeL = Math.max(0.5, p.L || 2);
  const sAx = (p.P * 1000) / safeA;

  if (diagram === 'thermal_axial' || v === 'thermal_axial') {
    const E = p.E || 200;
    const dT = p.dT || 60;
    const sigT = E * 1000 * 12e-6 * dT;
    return {
      shortTitleFa: 'کرنش و تنش حرارتی مقید',
      shortTitleEn: 'Restrained Thermal Strain & Stress',
      overviewHeader: isEn
        ? `Thermal Restrained Member · ΔT = +${dT}°C, E = ${E} GPa`
        : `عضو محوری مقید تحت تغییر دما · ΔT = +${dT}°C و E = ${E} GPa`,
      overviewFooter: `δ_T = α·ΔT·L · σ_T = -E·α·ΔT = -${sigT.toFixed(1)} MPa`,
      fbdFooter: `δ_total = α·ΔT·L − R·L/(A·E) = 0  ⇒  σ_T = -${sigT.toFixed(1)} MPa`,
      stressFooter: `ε_T = α·ΔT = ${(12e-6 * dT * 1000).toFixed(2)}×10⁻³  ·  σ_T = -${sigT.toFixed(1)} MPa`,
      labModelCaption: `ΔT = ${dT}°C · α = 12×10⁻⁶ /°C · L = ${safeL} m`,
      labGaugeFooter: `σ_T = E·α·ΔT = ${sigT.toFixed(1)} MPa`,
    };
  }

  if (diagram === 'tension_test' || v === 'tension_test' || diagram === 'hooke_poisson' || v === 'hooke_poisson') {
    const E = p.E || 200;
    const nu = p.nu || 0.3;
    const G = E / (2 * (1 + nu));
    const sig = p.sigma || sAx;
    const epsMicro = (sig / (E * 1000)) * 1e6;
    const isPoisson = diagram === 'hooke_poisson' || v === 'hooke_poisson';
    return {
      shortTitleFa: isPoisson ? 'قانون هوک تعمیم‌یافته و نسبت پواسون' : 'آزمایش کشش و منحنی تنش-کرنش',
      shortTitleEn: isPoisson ? "Generalized Hooke's Law & Poisson's Ratio" : 'Tensile Test & σ–ε Curve',
      overviewHeader: isEn
        ? `${isPoisson ? 'Tri-Axial Elastic Contraction' : 'Standard Tensile Specimen'} · E = ${E} GPa, ν = ${nu}`
        : `${isPoisson ? 'قانون هوک و انقباض عرضی پواسون' : 'نمونه استاندارد آزمایش کشش'} · E = ${E} GPa و ν = ${nu}`,
      overviewFooter: `G = E / [2(1+ν)] = ${G.toFixed(1)} GPa  ·  ε_lat = -ν·ε_long`,
      fbdFooter: `ΣF_x = 0 ⇒ σ = P / A₀ = ${sig.toFixed(1)} MPa · ε = ${epsMicro.toFixed(0)} με`,
      stressFooter: `σ = E·ε = ${sig.toFixed(1)} MPa  ·  ε_lat = -${(nu * epsMicro).toFixed(0)} με`,
      labModelCaption: `E = ${E} GPa · ν = ${nu} · G = ${G.toFixed(1)} GPa`,
      labGaugeFooter: `G = E / 2(1+ν) = ${G.toFixed(1)} GPa`,
    };
  }

  if (diagram === 'shear_strain_plate' || v === 'shear_strain_plate') {
    const gamRad = ((p.dx || 0.8) / Math.max(10, p.h || 200)) * 1000;
    const G = (p.E || 75) / (2 * (1 + (p.nu || 0.3)));
    return {
      shortTitleFa: 'کرنش برشی زاویه‌ای و قانون هوک برشی',
      shortTitleEn: 'Shear Strain Distortion & Shear Modulus G',
      overviewHeader: isEn
        ? `Angular Corner Distortion · Δx = ${p.dx} mm, G = ${G.toFixed(1)} GPa`
        : `تغییر زاویه المان برشی · Δx = ${p.dx} mm و G = ${G.toFixed(1)} GPa`,
      overviewFooter: `γ_xy = Δx / h = ${gamRad.toFixed(2)} mrad  ·  τ = G·γ`,
      fbdFooter: `ΣF_x = 0 · ΣM_z = 0 ⇒ τ_xy = τ_yx · γ_xy = π/2 − θ′`,
      stressFooter: `γ_xy = ${gamRad.toFixed(2)}×10⁻³ rad  ·  τ = G·γ`,
      labModelCaption: `Δx = ${p.dx} mm · h = ${p.h} mm · γ = ${gamRad.toFixed(2)} mrad`,
      labGaugeFooter: `τ = G·γ  ·  γ = ${gamRad.toFixed(2)} mrad`,
    };
  }

  if (diagram === 'strain_bars' || diagram === 'strain_linkage' || v === 'strain_bars' || v === 'strain_truss' || v === 'rotating_mechanism') {
    const epsMill = ((p.delta || 1.8) / safeL);
    return {
      shortTitleFa: 'کرنش نرمال، تغییر طول و سازگاری سینماتیکی',
      shortTitleEn: 'Normal Strain & Kinematic Compatibility',
      overviewHeader: isEn
        ? `Axial Deformation & Displacement Geometry · L = ${safeL} m, δ = ${p.delta} mm`
        : `تغییر شکل محوری و سینماتیک جابجایی · L = ${safeL} m و δ = ${p.delta} mm`,
      overviewFooter: `ε = δ / L = ${epsMill.toFixed(2)} mm/m (×10⁻³)  ·  L′ = L(1 + ε)`,
      fbdFooter: `Compatibility: ΔL = L′ − L = ${p.delta} mm  ·  ε = ΔL / L`,
      stressFooter: `ε = ΔL / L = ${epsMill.toFixed(2)}×10⁻³  ·  σ = E·ε`,
      labModelCaption: `L = ${safeL} m · ΔL = ${p.delta} mm · ε = ${epsMill.toFixed(2)} mm/m`,
      labGaugeFooter: `ε = ${epsMill.toFixed(2)}×10⁻³ (mm/m)`,
    };
  }

  if (v === 'rigid_bar_rods' || v === 'rigid_bar_opposing' || v === 'right_angle_bar' || diagram === 'rigid_bar_rods') {
    return {
      shortTitleFa: 'تیر صلب و میله‌های تغییرشکل‌پذیر (نامعین)',
      shortTitleEn: 'Rigid Bar & Deformable Axial Rods',
      overviewHeader: isEn
        ? `Rigid Lever Rotation + Axial Rod Elongation · P = ${p.P} kN`
        : `چرخش تیر صلب و هم‌سازگاری تغییر طول میله‌ها · P = ${p.P} kN`,
      overviewFooter: `ΣM_pin = 0  ·  Compatible Triangles: δ_B / a = δ_C / b`,
      fbdFooter: `ΣM_O = 0 (F₁·a + F₂·b = P·L)  &  δ_B / a = δ_C / b`,
      stressFooter: `F_i = (A_i·E_i / L_i)·δ_i  ·  σ_i = F_i / A_i`,
      labModelCaption: `P = ${p.P} kN · L = ${safeL} m · A = ${safeA} mm²`,
      labGaugeFooter: `σ_rod = F / A = ${sAx.toFixed(1)} MPa`,
    };
  }

  if (diagram === 'coaxial_axial' || v === 'coaxial_axial' || v === 'rod_and_post' || v === 'misfit_bar' || diagram === 'compound_axial' || v === 'compound_axial') {
    const isCoax = diagram === 'coaxial_axial' || v === 'coaxial_axial';
    const isMisfit = v === 'misfit_bar';
    return {
      shortTitleFa: isCoax ? 'استوانه و هسته هم‌محور (بارگذاری موازی)' : isMisfit ? 'میله با خطای مونتاژ (Misfit)' : 'میله پله‌ای و اتصال سری محوری',
      shortTitleEn: isCoax ? 'Coaxial Core & Sleeve Compatibility' : isMisfit ? 'Indeterminate Misfit Assembly' : 'Stepped / Series Axial Member',
      overviewHeader: isEn
        ? `${isCoax ? 'Parallel Coaxial Assembly' : isMisfit ? 'Initial Gap Assembly' : 'Multi-Segment Axial Bar'} · P = ${p.P} kN`
        : `${isCoax ? 'مجموعه هم‌محور موازی' : isMisfit ? 'مونتاژ با لقی اولیه' : 'میله چندمقطعی سری'} · P = ${p.P} kN`,
      overviewFooter: isCoax
        ? `δ_core = δ_tube  ·  F_core + F_tube = P = ${p.P} kN`
        : isMisfit
        ? `δ_1 + δ_2 = Δ_gap  ·  ΣF_x = 0`
        : `δ_total = Σ(N_i·L_i / A_i·E_i)  ·  P = ${p.P} kN`,
      fbdFooter: isCoax
        ? `F₁ + F₂ = ${p.P} kN  &  F₁L/(A₁E₁) = F₂L/(A₂E₂)`
        : `Section Balance: N_i = ${p.P} kN  ·  δ = Σ(N_i·L_i / A_i·E_i)`,
      stressFooter: `σ_i = N_i / A_i  ·  δ_total = Σ[N_i·L_i / (A_i·E_i)]`,
      labModelCaption: `P = ${p.P} kN · L = ${safeL} m · A = ${safeA} mm²`,
      labGaugeFooter: `σ_ref = P / A = ${sAx.toFixed(1)} MPa`,
    };
  }

  if (diagram === 'pin_clevis' || diagram === 'double_shear') {
    const nShear = diagram === 'double_shear' ? 2 : 1;
    const tauPin = (p.P * 1000) / (nShear * ((Math.PI * p.d * p.d) / 4));
    const sBear = (p.P * 1000) / Math.max(20, p.d * p.t);
    return {
      shortTitleFa: diagram === 'double_shear' ? 'پین و چنگک (برش مضاعف و اتکایی)' : 'اتصال پینی (تنش نرمال، برشی و اتکایی)',
      shortTitleEn: diagram === 'double_shear' ? 'Double-Shear Clevis & Bearing' : 'Pin Clevis: Tension, Shear & Bearing',
      overviewHeader: isEn
        ? `Pin Connection · P = ${p.P} kN, d = ${p.d} mm, t = ${p.t} mm`
        : `اتصال پینی (${nShear === 2 ? 'دوبرشی' : 'تک‌برشی'}) · P = ${p.P} kN و d = ${p.d} mm`,
      overviewFooter: `τ_pin = ${tauPin.toFixed(1)} MPa · σ_b = ${sBear.toFixed(1)} MPa`,
      fbdFooter: `V_pin = P / ${nShear} = ${(p.P / nShear).toFixed(1)} kN · σ_b = P/(d·t) = ${sBear.toFixed(1)} MPa`,
      stressFooter: `τ_pin = ${tauPin.toFixed(1)} MPa · σ_b = ${sBear.toFixed(1)} MPa`,
      labModelCaption: `d = ${p.d} mm · b = ${p.b} mm · t = ${p.t} mm (${nShear}V)`,
      labGaugeFooter: `σ_b = ${sBear.toFixed(1)} MPa · τ = ${tauPin.toFixed(1)} MPa`,
    };
  }

  if (diagram === 'punch_shear' || v === 'punch_shear') {
    const aV = Math.PI * p.d * p.t;
    const tauPunch = (p.P * 1000) / Math.max(30, aV);
    return {
      shortTitleFa: 'برش پانچ ورق (تنش برشی محیطی)',
      shortTitleEn: 'Plate Punching Shear Stress',
      overviewHeader: isEn
        ? `Cylindrical Punch Surface · d = ${p.d} mm, t = ${p.t} mm`
        : `سطح جانبی استوانه پانچ · d = ${p.d} mm و t = ${p.t} mm`,
      overviewFooter: `A_v = π·d·t = ${aV.toFixed(0)} mm²  ⇒  τ = ${tauPunch.toFixed(1)} MPa`,
      fbdFooter: `ΣF_y = 0 ⇒ V_wall = P = ${p.P} kN  on  A_v = π·d·t`,
      stressFooter: `τ_punch = P / (π·d·t) = ${tauPunch.toFixed(1)} MPa`,
      labModelCaption: `d = ${p.d} mm · t = ${p.t} mm · A_v = ${aV.toFixed(0)} mm²`,
      labGaugeFooter: `τ_punch = P/(πdt) = ${tauPunch.toFixed(1)} MPa`,
    };
  }

  if (v === 'shear_key_gear' || diagram === 'bolted_flange') {
    const tauKey = (p.P * 1000) / Math.max(40, p.b * p.t);
    const isFlange = v === 'bolted_flange' || v === 'bolted_splice';
    return {
      shortTitleFa: isFlange ? 'اتصال پیچ‌شده و تنش برشی مستقیم' : 'خار شفت و چرخ‌دنده (برش افقی)',
      shortTitleEn: isFlange ? 'Bolted Joint Direct Shear' : 'Shaft Key Direct Shear',
      overviewHeader: isEn
        ? `${isFlange ? 'Multi-Bolt Shear Transfer' : 'Shaft-Hub Key Torque Transfer'} · P = ${p.P} kN`
        : `${isFlange ? 'انتقال برش در پیچ‌های اتصال' : 'انتقال نیرو از شفت به خار'} · P = ${p.P} kN`,
      overviewFooter: isFlange
        ? `V_bolt = P / n  ·  τ = V_bolt / (πd²/4)`
        : `F = T/r = ${p.P} kN  ·  τ_key = F/(b·L) = ${tauKey.toFixed(1)} MPa`,
      fbdFooter: isFlange
        ? `ΣF = 0 ⇒ ΣV_bolts = P = ${p.P} kN`
        : `ΣM_axis = 0 ⇒ F_key·r = T  ·  τ = F / (b·L)`,
      stressFooter: isFlange
        ? `τ_bolt = V_bolt / A_bolt · σ_b = V_bolt / (d·t)`
        : `τ_key = F / (b·L) = ${tauKey.toFixed(1)} MPa`,
      labModelCaption: `P = ${p.P} kN · b = ${p.b} mm · t = ${p.t} mm`,
      labGaugeFooter: `τ_avg = ${tauKey.toFixed(1)} MPa · σ_g = ${sAx.toFixed(1)} MPa`,
    };
  }

  if (diagram === 'inclined_plane') {
    const th = p.theta || 30;
    const rad = (th * Math.PI) / 180;
    const s0 = (p.P * 1000) / safeA;
    const sTh = s0 * Math.cos(rad) ** 2;
    const tTh = s0 * Math.sin(rad) * Math.cos(rad);
    return {
      shortTitleFa: 'تنش نرمال و برشی روی صفحه مایل',
      shortTitleEn: 'Normal & Shear Stress on Inclined Plane',
      overviewHeader: isEn
        ? `Oblique Section Cut · P = ${p.P} kN, θ = ${th}°`
        : `برش تحت زاویه مایل · P = ${p.P} kN و θ = ${th}°`,
      overviewFooter: `σ_θ = ${sTh.toFixed(1)} MPa · |τ_θ| = ${tTh.toFixed(1)} MPa`,
      fbdFooter: `N = P·cos(${th}°) , V = -P·sin(${th}°)  on  A_θ = A/cos(θ)`,
      stressFooter: `σ_θ = σ₀·cos²θ = ${sTh.toFixed(1)} MPa · |τ_θ| = ${tTh.toFixed(1)} MPa`,
      labModelCaption: `θ = ${th}° · σ₀ = ${s0.toFixed(1)} MPa · A = ${safeA} mm²`,
      labGaugeFooter: `θ = ${th}° · Peak τ at 45°`,
    };
  }

  if (diagram === 'torsion_shaft' || diagram === 'gear_train' || diagram === 'coaxial_torsion') {
    const tauMax = (2 * p.T * 1000) / (Math.PI * Math.max(10, p.c) ** 3);
    return {
      shortTitleFa: diagram === 'gear_train' ? 'قطار چرخ‌دنده‌ها و انتقال گشتاور' : diagram === 'coaxial_torsion' ? 'شفت هم‌محور نامعین پیچشی' : 'پیچش شفت دایره‌ای',
      shortTitleEn: diagram === 'gear_train' ? 'Gear Train Torque Ratio' : diagram === 'coaxial_torsion' ? 'Coaxial Torsional Compatibility' : 'Circular Shaft Torsion',
      overviewHeader: isEn
        ? `Torsional Torque Flow · T = ${p.T} N·m, c = ${p.c} mm`
        : `انتقال گشتاور پیچشی · T = ${p.T} N·m و شعاع c = ${p.c} mm`,
      overviewFooter: `τ_max = T·c / J = ${tauMax.toFixed(1)} MPa  ·  φ = T·L / (G·J)`,
      fbdFooter: `ΣT_x = 0 ⇒ T_int = ${p.T} N·m  ·  τ(ρ) = (T·ρ)/J`,
      stressFooter: `τ_max = ${tauMax.toFixed(1)} MPa  ·  φ = T·L / (G·J)`,
      labModelCaption: `T = ${p.T} N·m · c = ${p.c} mm · τ_max = ${tauMax.toFixed(1)} MPa`,
      labGaugeFooter: `τ_max = ${tauMax.toFixed(1)} MPa`,
    };
  }

  if (diagram === 'beam_diagrams' || diagram === 'beam_deflection' || diagram === 'indeterminate_beam') {
    const L = p.L || 6;
    const a = Math.min(p.a || 2, L - 0.5);
    const Mmax = ((p.P * (L - a)) / L) * a;
    return {
      shortTitleFa: diagram === 'beam_diagrams' ? 'نمودارهای برش V(x) و لنگر M(x)' : diagram === 'indeterminate_beam' ? 'تیر نامعین استاتیکی (برهم‌نهی)' : 'خیز و شیب منحنی الاستیک تیر',
      shortTitleEn: diagram === 'beam_diagrams' ? 'Beam Shear & Moment Diagrams' : diagram === 'indeterminate_beam' ? 'Statically Indeterminate Beam' : 'Beam Elastic Deflection Curve',
      overviewHeader: isEn
        ? `Flexural Beam Span · L = ${L} m, P = ${p.P} kN`
        : `دهانه تیر خمشی · طول L = ${L} m و بار P = ${p.P} kN`,
      overviewFooter: `V = dM/dx  ·  M_max = ${Mmax.toFixed(1)} kN·m  ·  EI·v″ = M(x)`,
      fbdFooter: `ΣF_y = 0, ΣM_A = 0 ⇒ V(x), M(x)  (M_max = ${Mmax.toFixed(1)} kN·m)`,
      stressFooter: `σ = -M·y / I  ·  EI·(d²v/dx²) = M(x)`,
      labModelCaption: `L = ${L} m · P = ${p.P} kN · M_max = ${Mmax.toFixed(1)} kN·m`,
      labGaugeFooter: `M_max = ${Mmax.toFixed(1)} kN·m`,
    };
  }

  if (diagram === 'centroid_t_u' || diagram === 'beam_flexure' || diagram === 'composite_beam' || diagram === 'eccentric_c_clamp') {
    return {
      shortTitleFa: diagram === 'centroid_t_u' ? 'مرکز سطح و ممان اینرسی مقطع' : diagram === 'composite_beam' ? 'تیر مرکب (مقطع تبدیل‌یافته)' : diagram === 'eccentric_c_clamp' ? 'بارگذاری محوری خارج از مرکز' : 'خمش خالص و توزیع خطی تنش',
      shortTitleEn: diagram === 'centroid_t_u' ? 'Centroid & Moment of Inertia' : diagram === 'composite_beam' ? 'Composite Transformed Section' : diagram === 'eccentric_c_clamp' ? 'Eccentric Axial + Bending' : 'Pure Flexure Stress Distribution',
      overviewHeader: isEn
        ? `Cross-Section Geometry & Neutral Axis · M = ${p.M} kN·m`
        : `هندسه مقطع عرضی و محور خنثی · M = ${p.M} kN·m`,
      overviewFooter: `ȳ = Σ(ỹ_i·A_i)/ΣA_i  ·  I = Σ(Ī + A·d²)  ·  σ = -My/I`,
      fbdFooter: `ΣF_x = 0 (∫σ dA = P)  &  ΣM_NA = M = ${p.M} kN·m`,
      stressFooter: `σ(y) = -(M·y) / I_x  ·  M = ${p.M} kN·m`,
      labModelCaption: `M = ${p.M} kN·m · P = ${p.P} kN · I = ${(p.I / 1e6).toFixed(1)}×10⁶`,
      labGaugeFooter: `M = ${p.M} kN·m · σ = -My/I`,
    };
  }

  if (diagram === 'transverse_shear' || diagram === 'fastener_shear_flow') {
    const isFlow = diagram === 'fastener_shear_flow';
    const tauRect = (1.5 * p.V * 1000) / Math.max(100, (p.b || 100) * (p.h || 200));
    const qFlow = (p.V * 1000 * (p.Q || 300) * 1e3) / Math.max(1e6, p.I * 1e6);
    return {
      shortTitleFa: isFlow ? 'جریان برش q و فاصله میخ/پیچ' : 'تنش برشی عرضی جوراوسکی در تیر',
      shortTitleEn: isFlow ? 'Shear Flow q & Fastener Spacing' : 'Transverse Shear Stress τ = VQ/(It)',
      overviewHeader: isEn
        ? `${isFlow ? 'Built-Up Fastener Shear Flow' : 'Transverse Shear Distribution'} · V = ${p.V} kN`
        : `${isFlow ? 'جریان برش در تیر مرکب میخ‌کوبی' : 'توزیع برش عرضی جوراوسکی'} · V = ${p.V} kN`,
      overviewFooter: isFlow
        ? `q = V·Q / I = ${qFlow.toFixed(1)} N/mm  ·  s = n·F_nail / q`
        : `τ(y) = V·Q / (I·t)  ·  τ_rect,max = ${tauRect.toFixed(2)} MPa`,
      fbdFooter: `Horizontal Shear Balance: ΔH = ΔM·Q / I ⇒ q = V·Q / I`,
      stressFooter: isFlow ? `q = ${qFlow.toFixed(1)} N/mm` : `τ_max = ${tauRect.toFixed(2)} MPa`,
      labModelCaption: `V = ${p.V} kN · Q = A′·ȳ′ · ${isFlow ? `q = ${qFlow.toFixed(1)} N/mm` : `τ_max = ${tauRect.toFixed(2)} MPa`}`,
      labGaugeFooter: isFlow ? `q = ${qFlow.toFixed(1)} N/mm` : `V = ${p.V} kN · Peak at N.A.`,
    };
  }

  if (diagram === 'stress_element' || diagram === 'mohr_circle' || diagram === 'strain_rosette' || diagram === 'inertia_mohr') {
    const a = diagram === 'inertia_mohr' ? p.Ix : diagram === 'strain_rosette' ? p.ex : p.sx;
    const b = diagram === 'inertia_mohr' ? p.Iy : diagram === 'strain_rosette' ? p.ey : p.sy;
    const cVal = diagram === 'inertia_mohr' ? p.Ixy : diagram === 'strain_rosette' ? p.gxy / 2 : p.txy;
    const C = (a + b) / 2;
    const R = Math.sqrt(((a - b) / 2) ** 2 + cVal ** 2);
    return {
      shortTitleFa: diagram === 'inertia_mohr' ? 'تبدیل ممان اینرسی و محورهای اصلی' : diagram === 'strain_rosette' ? 'روزت کرنش و تبدیل کرنش' : 'تبدیل تنش و دایره مور',
      shortTitleEn: diagram === 'inertia_mohr' ? 'Inertia Transformation & Principal Axes' : diagram === 'strain_rosette' ? 'Strain Rosette & Strain Mohr Circle' : "Stress Transformation & Mohr's Circle",
      overviewHeader: isEn
        ? `Rotated Element & Mohr Coordinates · θ = ${p.theta || 30}°`
        : `المان چرخیده و مختصات دایره مور · θ = ${p.theta || 30}°`,
      overviewFooter: `C = ${C.toFixed(1)} · R = ${R.toFixed(1)} · Max = ${(C + R).toFixed(1)}`,
      fbdFooter: `Wedge Equilibrium: σ_x′, τ_x′y′ at rotation angle 2θ`,
      stressFooter: `Principal Limits: C ± R = ${(C + R).toFixed(1)}, ${(C - R).toFixed(1)}`,
      labModelCaption: `C = ${C.toFixed(1)} · R = ${R.toFixed(1)} · θ = ${p.theta || 30}°`,
      labGaugeFooter: `C=${C.toFixed(1)} · R=${R.toFixed(1)}`,
    };
  }

  if (diagram === 'pressure_vessel' || diagram === 'combined_3d') {
    const hoop = (p.p * p.r) / (p.t || 12);
    const isVessel = diagram === 'pressure_vessel';
    return {
      shortTitleFa: isVessel ? 'مخزن جدار نازک تحت فشار' : 'بارگذاری ترکیبی سه‌بعدی و برهم‌نهی',
      shortTitleEn: isVessel ? 'Thin-Walled Pressure Vessel' : '3D Combined Loading Superposition',
      overviewHeader: isEn
        ? isVessel ? `Thin-Wall Membrane · p = ${p.p} MPa, r/t = ${(p.r / (p.t || 12)).toFixed(1)}` : `Combined P + M + T at Point K`
        : isVessel ? `پوسته جدار نازک · p = ${p.p} MPa و r/t = ${(p.r / (p.t || 12)).toFixed(1)}` : `برهم‌نهی بارهای P + M + T در نقطه K`,
      overviewFooter: isVessel
        ? `σ_hoop = p·r/t = ${hoop.toFixed(1)} MPa  ·  σ_axial = ${(hoop / 2).toFixed(1)} MPa`
        : `σ_K = P/A ± M·c/I  ·  τ_K = T·c/J + V·Q/(I·t)`,
      fbdFooter: isVessel
        ? `Fluid Balance: 2(σ_hoop·t·L) = p·(2r·L) ⇒ σ_h = ${hoop.toFixed(1)} MPa`
        : `Section Cut at K: ΣF = P, ΣM_z = M, ΣT_x = T`,
      stressFooter: isVessel
        ? `τ_max,abs = σ_1 / 2 = ${(hoop / 2).toFixed(1)} MPa`
        : `σ_1,2 = (σ_K/2) ± √[(σ_K/2)² + τ_K²]`,
      labModelCaption: isVessel
        ? `p = ${p.p} MPa · r = ${p.r} mm · t = ${p.t} mm`
        : `P = ${p.P} kN · M = ${p.M} kN·m · T = ${p.T} N·m`,
      labGaugeFooter: isVessel ? `σ_hoop = ${hoop.toFixed(1)} MPa` : `Combined σ_1 & τ_max`,
    };
  }

  // Fallback for axial_bar / beam_strut_fs / three_bar_truss
  return {
    shortTitleFa: 'تنش نرمال محوری و طراحی ایمن',
    shortTitleEn: 'Axial Normal Stress & Safety Design',
    overviewHeader: isEn
      ? `Prismatic Axial Member · P = ${p.P} kN, A = ${safeA} mm²`
      : `عضو منشوری تحت بار محوری · P = ${p.P} kN و A = ${safeA} mm²`,
    overviewFooter: `σ = P / A = ${sAx.toFixed(1)} MPa  ·  FS = σ_fail / σ`,
    fbdFooter: `ΣF_x = 0 ⇒ N_int = P = ${p.P} kN  ⇒  σ = ${sAx.toFixed(1)} MPa`,
    stressFooter: `σ = P / A = ${sAx.toFixed(1)} MPa  ·  δ = P·L / (A·E)`,
    labModelCaption: `P = ${p.P} kN · A = ${safeA} mm² · σ = ${sAx.toFixed(1)} MPa`,
    labGaugeFooter: `σ = P / A = ${sAx.toFixed(1)} MPa`,
  };
}

export const AnimatedLessonCanvas: React.FC<AnimatedLessonCanvasProps> = ({
  diagram,
  modKey,
  animScene,
  params,
  t,
  langMode,
}) => {
  const uid = useId().replace(/:/g, '');
  const hatchId = `l-hatch-${uid}`;
  const gridId = `l-grid-${uid}`;
  const arrTeal = `l-arr-teal-${uid}`;
  const arrAmber = `l-arr-amber-${uid}`;
  const arrRose = `l-arr-rose-${uid}`;
  const arrBlue = `l-arr-blue-${uid}`;

  const p = {
    P: 45,
    b: 60,
    t: 10,
    d: 16,
    theta: 30,
    A: 500,
    L: 6,
    a: 2,
    E: 200,
    nu: 0.3,
    T: 800,
    T1: 300,
    ratio: 2.5,
    d2: 50,
    c: 25,
    V: 60,
    M: 25,
    w: 16,
    h: 200,
    Q: 300,
    Fn: 8,
    EI: 10,
    sx: 80,
    sy: -20,
    txy: 40,
    ex: 400,
    ey: -100,
    gxy: 300,
    p: 2.0,
    r: 400,
    dT: 60,
    I: 4e6,
    J: 8e6,
    Ix: 60,
    Iy: 20,
    Ixy: 15,
    bf: 120,
    tf: 20,
    hw: 120,
    dx: 0.8,
    delta: 1.8,
    sigma: 140,
    sigmaY: 250,
    FS: 1.8,
    ...params,
  };

  const isEn = langMode === 'en';
  const v: DiagramSubVariant = resolveSubVariant(diagram, modKey);
  const isDouble = diagram === 'double_shear';
  const topicMeta = getTopicCanvasMeta(v, diagram, p, isEn);

  // ---------------------------------------------------------------------------
  // 1. LIVE LAB SPLIT DIAGNOSTIC STAGE (Slide 3 - NEVER repeats Slide 1!)
  // ---------------------------------------------------------------------------
  if (animScene === 'live_lab') {
    return renderLiveLabSplit({
      v,
      diagram,
      modKey,
      p,
      t,
      isEn,
      langMode,
      topicMeta,
      gridId,
      hatchId,
      arrTeal,
      arrAmber,
      arrRose,
      arrBlue,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. PIN & CLEVIS / DOUBLE SHEAR BESPOKE STORYBOARD SCENES (M1.1 Exact Match!)
  // ---------------------------------------------------------------------------
  const isPinFamily = diagram === 'pin_clevis' || diagram === 'double_shear';

  if (isPinFamily) {
    const nShear = isDouble ? 2 : 1;
    const sGross = (p.P * 1000) / (p.b * p.t);
    const sNet = (p.P * 1000) / (Math.max(5, p.b - p.d) * p.t);
    const tauPin = (p.P * 1000) / (nShear * ((Math.PI * p.d * p.d) / 4));
    const sBearing = (p.P * 1000) / (p.d * p.t);

    if (animScene === 'overview') {
      const flowShift = (t * 80) % 40;
      const pull = Math.sin(t * Math.PI) * 5;
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          <rect x="30" y="65" width="16" height="120" fill={`url(#${hatchId})`} className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.5" />
          <path d="M 46,78 L 195,78 A 20,20 0 0 1 215,98 L 215,103 L 46,103 Z" className="fill-slate-300/80 dark:fill-slate-700/85 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
          {isDouble && (
            <path d="M 46,147 L 215,147 L 215,152 A 20,20 0 0 1 195,172 L 46,172 Z" className="fill-slate-300/80 dark:fill-slate-700/85 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
          )}

          <g transform={`translate(${pull}, 0)`}>
            <polygon points="154,104 374,104 388,92 168,92" className="fill-teal-600/35 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.4" />
            <rect x="154" y="104" width="220" height="42" rx="6" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <circle cx="185" cy="125" r="14" className="fill-amber-400 dark:fill-amber-500 stroke-amber-800 dark:stroke-amber-100" strokeWidth="2.2" />
            <circle cx="185" cy="125" r="5" className="fill-amber-700/40" />

            {[0, 1, 2].map((i) => {
              const px = 340 - ((flowShift + i * 48) % 145);
              return <circle key={i} cx={px} cy="125" r="3.5" className="fill-amber-500" />;
            })}

            <line x1="374" y1="125" x2="432" y2="125" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3.5" markerEnd={`url(#${arrAmber})`} />
            <text x="405" y="110" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[13px] font-bold">
              P = {p.P} kN
            </text>
          </g>

          <line x1="72" y1="90" x2="26" y2="90" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" markerEnd={`url(#${arrTeal})`} />
          {isDouble && <line x1="72" y1="160" x2="26" y2="160" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" markerEnd={`url(#${arrTeal})`} />}

          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[13px] font-bold">
            {isEn ? `Pin Connection (${isDouble ? 'Double Shear' : 'Single Shear'}): Force Flow Through Joint` : `مسیر انتقال نیروی P از میله به پین و چنگک (${isDouble ? 'دوبرشی' : 'تک‌برشی'})`}
          </text>
          <text x="230" y="216" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[12px]">
            b = {p.b} mm · t = {p.t} mm · d = {p.d} mm
          </text>
        </svg>
      );
    }

    if (animScene === 'explode_load') {
      const sep = seg(t, 0.08, 0.72) * 34;
      const showVec = seg(t, 0.55, 0.95);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          <g transform={`translate(${-sep * 0.4}, ${-sep})`}>
            <path d="M 60,78 L 210,78 A 14,14 0 0 1 224,92 L 224,104 L 60,104 Z" className="fill-slate-300/85 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
            <circle cx="194" cy="91" r="10" className="fill-slate-50 dark:fill-[#0C161A] stroke-slate-500" strokeDasharray="3 2" />
            {showVec > 0.1 && (
              <line x1="194" y1="91" x2={194 + 34 * showVec} y2="91" className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrRose})`} />
            )}
          </g>

          <g>
            <rect x="182" y="102" width="24" height="46" rx="6" className="fill-amber-400/90 dark:fill-amber-500 stroke-amber-800 dark:stroke-amber-100" strokeWidth="2" />
            {showVec > 0.1 && (
              <>
                <line x1="182" y1="108" x2={182 - 34 * showVec} y2="108" className="stroke-teal-700 dark:stroke-teal-300" strokeWidth="2.4" markerEnd={`url(#${arrTeal})`} />
                {isDouble && <line x1="182" y1="142" x2={182 - 34 * showVec} y2="142" className="stroke-teal-700 dark:stroke-teal-300" strokeWidth="2.4" markerEnd={`url(#${arrTeal})`} />}
                <line x1="208" y1="125" x2={208 + 38 * showVec} y2="125" className="stroke-amber-600 dark:stroke-amber-300" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
              </>
            )}
          </g>

          {isDouble && (
            <g transform={`translate(${-sep * 0.4}, ${sep})`}>
              <path d="M 60,146 L 224,146 L 224,158 A 14,14 0 0 1 210,172 L 60,172 Z" className="fill-slate-300/85 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
              <circle cx="194" cy="159" r="10" className="fill-slate-50 dark:fill-[#0C161A] stroke-slate-500" strokeDasharray="3 2" />
            </g>
          )}

          <g transform={`translate(${sep * 1.35}, 0)`}>
            <rect x="174" y="106" width="180" height="38" rx="6" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            <circle cx="204" cy="125" r="12" className="fill-slate-50 dark:fill-[#0C161A] stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.6" />
            <line x1="354" y1="125" x2="404" y2="125" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
            <text x="380" y="110" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
              P
            </text>
          </g>

          <text x="230" y="230" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-semibold">
            {isDouble
              ? `Top & Bottom Clevis Arms: P/2 = ${(p.P / 2).toFixed(1)} kN each`
              : `Single Overlap Action-Reaction: F = ${p.P} kN`}
          </text>
        </svg>
      );
    }

    if (animScene === 'cut_gross') {
      const cutDrop = seg(t, 0.0, 0.32);
      const slide = seg(t, 0.32, 0.7) * 56;
      const stressGrow = seg(t, 0.52, 0.96);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Left fixed half with pin */}
          <polygon points="48,88 68,76 238,76 218,88" className="fill-teal-700/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.5" />
          <rect x="48" y="88" width="170" height="74" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="102" cy="125" r="15" className="fill-amber-400/85 stroke-amber-800" strokeWidth="1.8" />
          <line x1="48" y1="125" x2="14" y2="125" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />

          {/* Section cut line */}
          <line x1="218" y1={52} x2="218" y2={52 + cutDrop * 144} strokeDasharray="6 4" className="stroke-rose-500" strokeWidth="2.5" />

          {/* Right cut free-body prism sliding open */}
          <g transform={`translate(${slide}, 0)`}>
            {/* Top face */}
            <polygon points="218,88 238,76 346,76 326,88" className="fill-teal-700/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.6" />
            {/* Right end face */}
            <polygon points="326,88 346,76 346,150 326,162" className="fill-teal-700/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.6" />
            {/* Front face */}
            <rect x="218" y="88" width="108" height="74" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            {/* Exposed hatched cross-section face */}
            <polygon points="218,88 238,76 238,150 218,162" fill={`url(#${hatchId})`} className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.4" />
            {/* Pulling load P on right end */}
            <line x1="336" y1="119" x2="380" y2="119" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
            <text x="366" y="106" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
              P
            </text>
            {/* Uniform normal stress arrows */}
            {stressGrow > 0.05 &&
              [-22, -7, 8, 23].map((dy, idx) => (
                <line key={idx} x1={226} y1={120 + dy} x2={226 - 36 * stressGrow} y2={120 + dy} className="stroke-rose-500" strokeWidth="2" markerEnd={`url(#${arrRose})`} />
              ))}
          </g>

          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[13px] font-bold">
            <SvgSymText text={isEn ? `Gross Area Exposed: A_gross = ${p.b} × ${p.t} = ${p.b * p.t} mm²` : `مقطع برش کامل (ناخالص): A_gross = ${p.b} × ${p.t} = ${p.b * p.t} mm²`} />
          </text>
          <text x="230" y="222" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[13px] font-bold">
            <SvgSymText text={`σ_gross = P / (b·t) = ${sGross.toFixed(1)} MPa`} />
          </text>
        </svg>
      );
    }

    if (animScene === 'cut_net') {
      const cutDrop = seg(t, 0.0, 0.32);
      const slide = seg(t, 0.32, 0.7) * 58;
      const stressGrow = seg(t, 0.52, 0.96);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          <path d="M 54,82 L 164,82 L 164,106 A 19,19 0 0 0 164,144 L 164,168 L 54,168 Z" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <line x1="54" y1="125" x2="18" y2="125" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />

          <line x1="166" y1="54" x2="166" y2={54 + cutDrop * 142} strokeDasharray="6 4" className="stroke-rose-500" strokeWidth="2.5" />

          <g transform={`translate(${slide}, 0)`}>
            <polygon points="166,82 186,70 336,70 316,82" className="fill-teal-700/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.6" />
            <polygon points="316,82 336,70 336,156 316,168" className="fill-teal-700/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.6" />
            <path d="M 166,82 L 316,82 L 316,168 L 166,168 L 166,144 A 19,19 0 0 1 166,106 Z" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            <polygon points="166,82 186,70 186,94 166,106" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.4" />
            <path d="M 166,106 A 19,19 0 0 1 166,144" fill="none" strokeDasharray="3 2" className="stroke-slate-400" strokeWidth="1.6" />
            <polygon points="166,144 186,132 186,156 166,168" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.4" />
            <line x1="326" y1="120" x2="372" y2="120" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
            {stressGrow > 0.05 && (
              <>
                <line x1="176" y1="88" x2={176 - 44 * stressGrow} y2="88" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrRose})`} />
                <line x1="176" y1="98" x2={176 - 44 * stressGrow} y2="98" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrRose})`} />
                <line x1="176" y1="150" x2={176 - 44 * stressGrow} y2="150" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrRose})`} />
                <line x1="176" y1="160" x2={176 - 44 * stressGrow} y2="160" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrRose})`} />
              </>
            )}
          </g>

          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[13px] font-bold">
            <SvgSymText text={isEn ? `Net Section Missing Hole d=${p.d}mm: A_net = (${p.b}-${p.d})×${p.t} = ${(p.b - p.d) * p.t} mm²` : `مقطع خالص پس از کسر سوراخ d=${p.d}mm: دو نوار مجزا به مساحت ${(p.b - p.d) * p.t} mm²`} />
          </text>
          <text x="230" y="222" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[13px] font-bold">
            <SvgSymText text={`σ_net = ${sNet.toFixed(1)} MPa  >  σ_gross (${sGross.toFixed(1)} MPa)`} />
          </text>
        </svg>
      );
    }

    if (animScene === 'shear_cut') {
      const sliceShift = seg(t, 0.25, 0.85) * 32;
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          <rect x="195" y="52" width="38" height="44" rx="4" className="fill-amber-400/90 dark:fill-amber-500 stroke-amber-800 dark:stroke-amber-100" strokeWidth="2" />
          <ellipse cx={214 + sliceShift * 0.5} cy="98" rx="19" ry="7" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.2" />

          <g transform={`translate(${sliceShift}, 0)`}>
            <rect x="195" y="102" width="38" height="46" rx="3" className="fill-teal-600/30 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <line x1="234" y1="125" x2="310" y2="125" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3.5" markerEnd={`url(#${arrAmber})`} />
            <text x="288" y="112" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
              P = {p.P} kN
            </text>
          </g>

          {isDouble ? (
            <>
              <ellipse cx={214 + sliceShift * 0.5} cy="152" rx="19" ry="7" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.2" />
              <rect x="195" y="154" width="38" height="44" rx="4" className="fill-amber-400/90 dark:fill-amber-500 stroke-amber-800 dark:stroke-amber-100" strokeWidth="2" />
            </>
          ) : (
            <line x1="170" y1="98" x2="290" y2="98" strokeDasharray="5 3" className="stroke-rose-500" strokeWidth="1.8" />
          )}

          <line x1="195" y1="98" x2="152" y2="98" className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrRose})`} />
          {isDouble && <line x1="195" y1="152" x2="152" y2="152" className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrRose})`} />}

          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[13px] font-bold">
            <SvgSymText text={isEn ? `${isDouble ? 'Double Shear (2 Circular Faces)' : 'Single Shear (1 Circular Face)'}: A_pin = πd²/4 = ${((Math.PI * p.d * p.d) / 4).toFixed(0)} mm²` : `برش عرضی پین در ${nShear} مقطع دایره‌ای: A_pin = ${((Math.PI * p.d * p.d) / 4).toFixed(0)} mm²`} />
          </text>
          <text x="230" y="226" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[13px] font-bold">
            <SvgSymText text={`τ_pin = ${tauPin.toFixed(1)} MPa`} />
          </text>
        </svg>
      );
    }

    if (animScene === 'bearing_proj') {
      const pullPin = seg(t, 0.15, 0.55) * 48;
      const projGlow = seg(t, 0.5, 1.0);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          <path d="M 110,76 L 340,76 L 340,174 L 110,174 L 110,149 A 24,24 0 0 0 110,101 Z" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <path d="M 110,101 A 24,24 0 0 1 110,149" fill="none" className="stroke-amber-500" strokeWidth="6" strokeOpacity={0.35 + 0.55 * projGlow} />

          <rect x="168" y="101" width="28" height="48" fill={`url(#${hatchId})`} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.5" opacity={projGlow} />
          {projGlow > 0.2 && (
            <>
              <line x1="168" y1="112" x2="128" y2="112" className="stroke-amber-600" strokeWidth="2.4" markerEnd={`url(#${arrAmber})`} />
              <line x1="168" y1="138" x2="128" y2="138" className="stroke-amber-600" strokeWidth="2.4" markerEnd={`url(#${arrAmber})`} />
              <text x="182" y="92" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                t = {p.t}
              </text>
              <text x="216" y="130" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                d = {p.d}
              </text>
            </>
          )}

          <g transform={`translate(${-pullPin}, 0)`}>
            <circle cx="110" cy="125" r="22" className="fill-amber-400/90 stroke-amber-800" strokeWidth="2" />
            <line x1="86" y1="125" x2="40" y2="125" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
          </g>

          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[13px] font-bold">
            <SvgSymText text={isEn ? `Projected Bearing Rectangle: A_b = d × t = ${p.d} × ${p.t} = ${p.d * p.t} mm²` : `سطح تصویر اتکایی (له‌شدگی): A_b = d × t = ${p.d * p.t} mm²`} />
          </text>
          <text x="230" y="222" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[13px] font-bold">
            <SvgSymText text={`σ_b = P / (d·t) = ${sBearing.toFixed(1)} MPa`} />
          </text>
        </svg>
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 3. CHOREOGRAPHED SLIDE 1 ('overview'): LOAD-PATH & SYSTEM REVEAL (Distinct from Slide 3!)
  // ---------------------------------------------------------------------------
  if (animScene === 'overview') {
    const enter = seg(t, 0.0, 0.35);
    const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
    const flow = (t * 100) % 50;

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <text x="230" y="22" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">
          <SvgSymText text={topicMeta.overviewHeader} />
        </text>

        {/* Embedded sub-variant structure inside wide overview frame (exact 380:220 ratio) */}
        <g opacity={0.35 + 0.65 * enter}>
          <EngineeringDiagram
            diagram={diagram}
            modKey={modKey}
            params={params}
            animPhase={t * 0.4}
            mode="stage"
            langMode={langMode}
            nestedBox={{ x: 68, y: 28, width: 324, height: 188 }}
          />
        </g>

        {/* Animated MecMovies Load-Flow Particles & Governing Quantity */}
        <g opacity={seg(t, 0.12, 0.45)}>
          <line x1="56" y1="224" x2="404" y2="224" className="stroke-teal-700/35 dark:stroke-teal-400/35" strokeWidth="3" strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => {
            const px = 62 + ((flow * 6.8 + i * 86) % 336);
            return <circle key={i} cx={px} cy="224" r={3 + pulse * 1.2} className="fill-amber-500" />;
          })}
          <text x="230" y="241" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-bold">
            <SvgSymText text={topicMeta.overviewFooter} />
          </text>
        </g>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 4. CH1 CUT_GROSS / SHEAR_CUT FOR NON-PIN CH1 MODULES (Key, Flange, Punch, Two-Bar)
  // ---------------------------------------------------------------------------
  if (animScene === 'cut_gross' || animScene === 'shear_cut') {
    const cutDrop = seg(t, 0.0, 0.35);
    const slide = seg(t, 0.35, 0.78) * 44;
    const vec = seg(t, 0.6, 1.0);

    if (v === 'shear_key_gear') {
      const tauKey = (p.P * 1000) / Math.max(40, p.b * p.t);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Bottom shaft + key lower half */}
          <rect x="86" y="136" width="240" height="44" rx="4" className="fill-slate-300/80 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
          <rect x="176" y="124" width="60" height="14" className="fill-amber-400/90 stroke-amber-800" strokeWidth="1.8" />
          {/* Top gear hub + upper half of sheared key sliding right */}
          <g transform={`translate(${slide}, 0)`}>
            <rect x="108" y="64" width="196" height="46" rx="4" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            <rect x="176" y="108" width="60" height="14" className="fill-amber-400/90 stroke-rose-500" strokeWidth="2" />
            <line x1="304" y1="86" x2="366" y2="86" className="stroke-amber-600" strokeWidth="3.2" markerEnd={`url(#${arrAmber})`} />
          </g>
          {/* Red Horizontal Shear Plane through Key Midplane */}
          <line x1="120" y1="123" x2={120 + cutDrop * 220} y2="123" strokeDasharray="6 3" className="stroke-rose-500" strokeWidth="2.4" />
          {vec > 0.1 && (
            <line x1="176" y1="123" x2={176 - 46 * vec} y2="123" className="stroke-rose-500" strokeWidth="2.6" markerEnd={`url(#${arrRose})`} />
          )}
          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">
            <SvgSymText text={isEn ? 'Horizontal Shear Plane Slicing Rectangular Key: A_key = b × L' : 'برش مستقیم افقی از میانه خار مستطیلی: A_key = b × L'} />
          </text>
          <text x="230" y="218" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text={`F = T / r = ${p.P} kN  ⇒  τ_key = F / (b·L) = ${tauKey.toFixed(1)} MPa`} />
          </text>
        </svg>
      );
    }

    if (v === 'punch_shear') {
      const drop = seg(t, 0.15, 0.85) * 34;
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Die blocks */}
          <rect x="86" y="150" width="96" height="38" className="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
          <rect x="278" y="150" width="96" height="38" className="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
          {/* Left & right sheet */}
          <rect x="86" y="126" width="104" height="24" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <rect x="270" y="126" width="104" height="24" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          {/* Sheared circular slug descending */}
          <rect x="190" y={126 + drop} width="80" height="24" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.2" />
          {/* Punch */}
          <g transform={`translate(0, ${drop})`}>
            <rect x="190" y="54" width="80" height="72" className="fill-slate-700 dark:fill-slate-300 stroke-slate-900" strokeWidth="1.8" />
            <line x1="230" y1="20" x2="230" y2="50" className="stroke-amber-600" strokeWidth="3.5" markerEnd={`url(#${arrAmber})`} />
          </g>
          {/* Shear arrows on cylindrical wall */}
          <line x1="190" y1="150" x2="190" y2="112" className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrRose})`} />
          <line x1="270" y1="150" x2="270" y2="112" className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrRose})`} />
          <text x="230" y="222" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text={`A_v = π·d·t = ${(Math.PI * p.d * p.t).toFixed(0)} mm²  ⇒  τ = ${((p.P * 1000) / (Math.PI * p.d * p.t)).toFixed(1)} MPa`} />
          </text>
        </svg>
      );
    }

    if (v === 'two_bar_truss' || v === 'beam_strut_fs') {
      const showVec = seg(t, 0.25, 0.85);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Joint B Isolated Free-Body Diagram */}
          <circle cx="240" cy="122" r="10" className="fill-amber-500 stroke-white" strokeWidth="2" />
          {/* Load P down */}
          <line x1="240" y1="132" x2="240" y2={132 + 64 * showVec} className="stroke-rose-500" strokeWidth="3.2" markerEnd={`url(#${arrRose})`} />
          {/* Tie Tension F_AB up-left */}
          <line x1="230" y1="118" x2={230 - 110 * showVec} y2={118 - 54 * showVec} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3.5" markerEnd={`url(#${arrTeal})`} />
          {/* Strut Compression F_BC pushing right */}
          <line x1={120} y1="122" x2={120 + 106 * showVec} y2="122" className="stroke-amber-600" strokeWidth="3.5" markerEnd={`url(#${arrAmber})`} />
          <text x="160" y="76" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-bold">
            <SvgSymText text="F_AB (Tension)" />
          </text>
          <text x="135" y="142" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
            <SvgSymText text="F_BC (Compression)" />
          </text>
          <text x="230" y="226" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text={`Joint Equilibrium: ΣF_x = 0 , ΣF_y = 0  ⇒  σ = F / A`} />
          </text>
        </svg>
      );
    }

    // Standard axial/flange section cut
    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <rect x="64" y="88" width="150" height="72" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
        <line x1="64" y1="124" x2="22" y2="124" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
        <line x1="214" y1="54" x2="214" y2={54 + cutDrop * 140} strokeDasharray="6 4" className="stroke-rose-500" strokeWidth="2.4" />
        <g transform={`translate(${slide}, 0)`}>
          <polygon points="214,88 234,76 234,148 214,160" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.4" />
          <rect x="234" y="76" width="120" height="72" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          {vec > 0.1 &&
            [-20, 0, 20].map((dy, idx) => (
              <line key={idx} x1="224" y1={120 + dy} x2={224 - 38 * vec} y2={120 + dy} className="stroke-rose-500" strokeWidth="2.2" markerEnd={`url(#${arrRose})`} />
            ))}
        </g>
        <text x="230" y="220" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text={`σ = P / A = ${((p.P * 1000) / Math.max(40, p.b * p.t)).toFixed(1)} MPa`} />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 5. WEDGE FBD / INCLINED PLANE / RIGID BAR / COAXIAL / THERMAL / STRAIN MECHANISMS
  // ---------------------------------------------------------------------------
  if (animScene === 'wedge_fbd') {
    if (v === 'inclined_plane') {
      const deg = p.theta || 30;
      const rad = (deg * Math.PI) / 180;
      const dx = Math.tan(rad) * 38;
      const slide = seg(t, 0.25, 0.7) * 28;
      const vecGrow = seg(t, 0.55, 1.0);
      const s0 = (p.P * 1000) / p.A;
      const N = p.P * Math.cos(rad);
      const V = p.P * Math.sin(rad);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          <polygon points={`76,84 ${220 + dx},84 ${220 - dx},164 76,164`} className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
          <line x1="76" y1="124" x2="28" y2="124" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
          <g transform={`translate(${slide + 14}, 0)`} opacity={1 - seg(t, 0.5, 0.9) * 0.55}>
            <polygon points={`${220 + dx},84 352,84 352,164 ${220 - dx},164`} className="fill-slate-300/60 dark:fill-slate-700/60 stroke-slate-500" strokeWidth="1.6" strokeDasharray="4 3" />
          </g>
          {vecGrow > 0.05 && (
            <>
              <line x1="220" y1="124" x2={220 + 52 * vecGrow * Math.cos(rad)} y2={124 - 52 * vecGrow * Math.sin(rad)} className="stroke-teal-700 dark:stroke-teal-300" strokeWidth="2.8" markerEnd={`url(#${arrTeal})`} />
              <line x1="220" y1="124" x2={220 + 44 * vecGrow * Math.sin(rad)} y2={124 + 44 * vecGrow * Math.cos(rad)} className="stroke-rose-500" strokeWidth="2.8" markerEnd={`url(#${arrRose})`} />
            </>
          )}
          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[12px] font-bold">
            N = P·cos({deg}°) = {N.toFixed(1)} kN · V = P·sin({deg}°) = {V.toFixed(1)} kN
          </text>
          <text x="230" y="220" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text={`σ_θ = ${(s0 * Math.cos(rad) ** 2).toFixed(1)} MPa  ·  |τ_θ| = ${(s0 * Math.sin(rad) * Math.cos(rad)).toFixed(1)} MPa`} />
          </text>
        </svg>
      );
    }

    if (v === 'rigid_bar_rods' || v === 'rigid_bar_opposing' || v === 'right_angle_bar' || v === 'rotating_mechanism') {
      const tilt = seg(t, 0.1, 0.85) * 26;
      const isOpp = v === 'rigid_bar_opposing';
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Undeformed horizontal ghost */}
          <line x1="88" y1="116" x2="368" y2="116" strokeDasharray="5 4" className="stroke-slate-400" strokeWidth="2.5" />
          <circle cx="88" cy="116" r="6" className="fill-slate-800 dark:fill-white" />
          {/* Rod 1 */}
          <line x1="194" y1="42" x2="194" y2={116 + tilt * 0.38} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="5" />
          {/* Rod 2 */}
          {isOpp ? (
            <line x1="286" y1={116 + tilt * 0.7} x2="286" y2="188" className="stroke-amber-600" strokeWidth="5" />
          ) : (
            <line x1="286" y1="42" x2="286" y2={116 + tilt * 0.7} className="stroke-amber-600" strokeWidth="5" />
          )}
          {/* Rotated rigid bar */}
          <line x1="88" y1="116" x2="368" y2={116 + tilt} className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="6.5" strokeLinecap="round" />
          <line x1="364" y1={116 + tilt} x2="364" y2={166 + tilt} className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrRose})`} />
          {/* Similar triangles indicator */}
          <text x="194" y="152" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-bold">
            <SvgSymText text="δ_B" />
          </text>
          <text x="286" y="164" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
            <SvgSymText text="δ_C" />
          </text>
          <text x="230" y="224" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text="Geometric Compatibility: δ_B / a = δ_C / b  &  ΣM_pin = 0" />
          </text>
        </svg>
      );
    }

    if (v === 'coaxial_axial' || v === 'rod_and_post') {
      const comp = seg(t, 0.1, 0.85) * 18;
      const isCoax = v === 'coaxial_axial';
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          <rect x="110" y="182" width="240" height="14" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
          {isCoax ? (
            <>
              <rect x="148" y={74 + comp} width="32" height={108 - comp} className="fill-amber-500/25 stroke-amber-600" strokeWidth="2.2" />
              <rect x="280" y={74 + comp} width="32" height={108 - comp} className="fill-amber-500/25 stroke-amber-600" strokeWidth="2.2" />
              <rect x="198" y={74 + comp} width="64" height={108 - comp} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
              <rect x="132" y={58 + comp} width="196" height="16" rx="2" className="fill-slate-600 dark:fill-slate-300" />
              <line x1="230" y1="18" x2="230" y2={54 + comp} className="stroke-rose-500" strokeWidth="3.5" markerEnd={`url(#${arrRose})`} />
            </>
          ) : (
            <>
              <rect x="180" y={120 + comp * 0.5} width="100" height={62 - comp * 0.5} className="fill-amber-500/25 stroke-amber-600" strokeWidth="2.2" />
              <rect x="208" y={62 + comp} width="44" height={58 - comp * 0.5} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
              <line x1="230" y1="20" x2="230" y2={58 + comp} className="stroke-rose-500" strokeWidth="3.5" markerEnd={`url(#${arrRose})`} />
            </>
          )}
          <text x="230" y="224" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text={isCoax ? 'Parallel Coaxial Compatibility: δ_core = δ_tube  &  F₁ + F₂ = P' : 'Series Compatibility: δ_total = δ_rod + δ_post'} />
          </text>
        </svg>
      );
    }

    const isThermal = diagram === 'thermal_axial';
    const isShearFrame = diagram === 'shear_strain_plate';
    const phase = seg(t, 0.08, 0.85);
    const deltaPx = phase * 34;

    if (isShearFrame) {
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          <rect x="130" y="74" width="180" height="104" fill="none" strokeDasharray="5 3" className="stroke-slate-400" strokeWidth="1.8" />
          <polygon points={`${130 + deltaPx},74 ${310 + deltaPx},74 310,178 130,178`} className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" />
          <line x1="130" y1="74" x2={130 + deltaPx} y2="74" className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrRose})`} />
          <text x="230" y="38" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">
            {isEn ? 'Angular Distortion defines Shear Strain γ = δ_s / L ≈ π/2 − θ′' : 'تغییر زاویه کنج‌ها تعریف کرنش برشی مهندسی γ است'}
          </text>
          <text x="230" y="218" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text={`γ_xy = Δx / h = ${(deltaPx * 0.015).toFixed(3)} rad`} />
          </text>
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <rect x="48" y="68" width="16" height="114" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
        <rect x="64" y="102" width="230" height="46" fill="none" strokeDasharray="5 3" className="stroke-slate-400" strokeWidth="1.6" />
        <rect
          x="64"
          y={102 + (isThermal ? 0 : phase * 3)}
          width={230 + (isThermal ? deltaPx * 0.45 : deltaPx)}
          height={46 - (isThermal ? 0 : phase * 6)}
          rx="4"
          className={isThermal ? 'fill-amber-500/30 stroke-amber-600 dark:stroke-amber-400' : 'fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400'}
          strokeWidth="2.4"
        />
        {isThermal ? (
          <>
            <rect x="336" y="68" width="16" height="114" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
            <line x1="336" y1="125" x2={336 - 38 * phase} y2="125" className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrRose})`} />
            <text x="195" y="88" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
              ΔT = +{Math.round(phase * (p.dT || 60))} °C
            </text>
          </>
        ) : (
          <line x1={294 + deltaPx} y1="125" x2={352 + deltaPx} y2="125" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
        )}
        <text x="230" y="218" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text={isThermal ? 'δ_total = α·ΔT·L − P·L/(A·E) = 0  ⇒  σ_T = -E·α·ΔT' : 'δ = P·L / (A·E)  ·  ε = δ / L'} />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 6. BEAM SHEAR & MOMENT MOVING SECTION CUT SWEEP
  // ---------------------------------------------------------------------------
  if (animScene === 'beam_sweep') {
    const L = p.L || 6;
    const a = Math.min(p.a || 2, L - 0.5);
    const xCutFrac = clamp01(0.05 + t * 0.9);
    const xPos = 66 + xCutFrac * 328;
    const xLoad = 66 + (a / L) * 328;
    const Ra = (p.P * (L - a)) / L;
    const Rb = p.P - Ra;
    const Mmax = Ra * a;
    const curX = xCutFrac * L;
    const curM = curX <= a ? Ra * curX : Rb * (L - curX);

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <line x1="66" y1="54" x2="394" y2="54" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="4" />
        <polygon points="66,56 56,72 76,72" className="fill-teal-700 dark:fill-teal-400" />
        <circle cx="394" cy="63" r="6" className="fill-teal-700 dark:fill-teal-400" />
        <line x1={xLoad} y1="16" x2={xLoad} y2="48" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />

        <line x1={xPos} y1="22" x2={xPos} y2="215" strokeDasharray="5 3" className="stroke-rose-500" strokeWidth="2" />
        <circle cx={xPos} cy="54" r="4.5" className="fill-rose-500" />

        <line x1="66" y1="122" x2="394" y2="122" className="stroke-slate-400" strokeWidth="1" />
        {xPos <= xLoad ? (
          <polygon points={`66,122 66,94 ${xPos},94 ${xPos},122`} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
        ) : (
          <>
            <polygon points={`66,122 66,94 ${xLoad},94 ${xLoad},122`} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
            <polygon points={`${xLoad},122 ${xLoad},146 ${xPos},146 ${xPos},122`} className="fill-rose-500/25 stroke-rose-500" strokeWidth="1.8" />
          </>
        )}

        <line x1="66" y1="200" x2="394" y2="200" className="stroke-slate-400" strokeWidth="1" />
        {xPos <= xLoad ? (
          <polygon points={`66,200 ${xPos},${200 - 44 * (curM / Math.max(1, Mmax))} ${xPos},200`} className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
        ) : (
          <polygon points={`66,200 ${xLoad},156 ${xPos},${200 - 44 * (curM / Math.max(1, Mmax))} ${xPos},200`} className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
        )}

        <text x="230" y="232" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[12px] font-bold">
          x = {curX.toFixed(2)} m · V(x) = {(curX <= a ? Ra : -Rb).toFixed(1)} kN · M(x) = {curM.toFixed(1)} kN·m
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 7. MOHR'S CIRCLE, STRESS ELEMENT, STRAIN ROSETTE & INERTIA AXES
  // ---------------------------------------------------------------------------
  if (animScene === 'mohr_build') {
    if (v === 'strain_rosette_arms') {
      const stretch = seg(t, 0.08, 0.78) * 20;
      const rot = seg(t, 0.55, 1.0) * 32;
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Left: 3-Gage Rosette Expanding */}
          <rect x="38" y="54" width="166" height="132" rx="8" className="fill-slate-200/50 dark:fill-slate-800/50 stroke-slate-500" strokeWidth="1.6" />
          <line x1="78" y1="154" x2={166 + stretch} y2="154" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="5" strokeLinecap="round" />
          <line x1="78" y1="154" x2={140 + stretch * 0.7} y2={92 - stretch * 0.7} className="stroke-amber-500" strokeWidth="5" strokeLinecap="round" />
          <line x1="78" y1="154" x2="78" y2={74 - stretch * 0.5} className="stroke-rose-500" strokeWidth="5" strokeLinecap="round" />
          <circle cx="78" cy="154" r="5" className="fill-slate-800 dark:fill-white" />
          {/* Right: Strain Mohr Circle */}
          <line x1="234" y1="120" x2="424" y2="120" className="stroke-slate-400" strokeWidth="1.5" />
          <line x1="300" y1="42" x2="300" y2="196" className="stroke-slate-400" strokeWidth="1.5" />
          <circle cx="332" cy="120" r="50" className="fill-teal-600/10 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.4" />
          <circle cx={332 + 50 * Math.cos(rot * 0.05)} cy={120 + 50 * Math.sin(rot * 0.05)} r="5" className="fill-amber-500" />
          <text x="230" y="226" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text="Rosette Readings (ε_a, ε_b, ε_c)  ⇒  Strain Circle (ε_1, ε_2, γ_max)" />
          </text>
        </svg>
      );
    }

    const cx = 268;
    const cy = 118;
    const r = 64;
    const startAngle = -0.58;
    const sweepCircle = seg(t, 0.15, 0.55);
    const rotProgress = seg(t, 0.55, 1.0);
    const cur2Theta = startAngle * (1 - rotProgress);
    const curThetaDeg = ((cur2Theta * 180) / Math.PI) / 2;
    const px = cx + r * Math.cos(cur2Theta);
    const py = cy + r * Math.sin(cur2Theta);
    const px2 = cx - r * Math.cos(cur2Theta);
    const py2 = cy - r * Math.sin(cur2Theta);
    const C = v === 'inertia_mohr' ? (p.Ix + p.Iy) / 2 : (p.sx + p.sy) / 2;
    const R = v === 'inertia_mohr' ? Math.sqrt(((p.Ix - p.Iy) / 2) ** 2 + p.Ixy ** 2) : Math.sqrt(((p.sx - p.sy) / 2) ** 2 + p.txy ** 2);

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <line x1="168" y1={cy} x2="390" y2={cy} className="stroke-slate-400" strokeWidth="1.5" />
        <line x1="226" y1="30" x2="226" y2="206" className="stroke-slate-400" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r={r} fill="none" strokeDasharray={`${sweepCircle * 2 * Math.PI * r} ${2 * Math.PI * r}`} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.6" />
        <line x1={px} y1={py} x2={px2} y2={py2} className="stroke-amber-500" strokeWidth="2.2" />
        <circle cx={cx} cy={cy} r="4" className="fill-teal-700 dark:fill-teal-300" />
        <circle cx={px} cy={py} r="5.5" className="fill-amber-500" />
        <circle cx={px2} cy={py2} r="5.5" className="fill-rose-500" />

        <g transform={`translate(88, 118) rotate(${curThetaDeg})`}>
          {v === 'inertia_mohr' ? (
            <>
              <polygon points="-24,-28 24,-28 24,-12 -8,-12 -8,28 -24,28" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <line x1="-38" y1="0" x2="38" y2="0" className="stroke-rose-500" strokeWidth="1.8" strokeDasharray="3 2" />
              <line x1="0" y1="-38" x2="0" y2="38" className="stroke-rose-500" strokeWidth="1.8" strokeDasharray="3 2" />
            </>
          ) : (
            <>
              <rect x="-26" y="-26" width="52" height="52" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
              <line x1="26" y1="0" x2="54" y2="0" className="stroke-amber-600" strokeWidth="2.4" markerEnd={`url(#${arrAmber})`} />
              <line x1="-26" y1="0" x2="-54" y2="0" className="stroke-amber-600" strokeWidth="2.4" markerEnd={`url(#${arrAmber})`} />
            </>
          )}
        </g>

        <text x="88" y="196" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-bold">
          θ = {curThetaDeg.toFixed(1)}°
        </text>
        <text x="278" y="226" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[12px] font-bold">
          {v === 'inertia_mohr' ? `C = ${C.toFixed(1)} · R = ${R.toFixed(1)} · I₁ = ${(C + R).toFixed(1)}` : `C = ${C.toFixed(1)} · R = ${R.toFixed(1)} · σ₁ = ${(C + R).toFixed(1)} MPa`}
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 8. PLANK HORIZONTAL SLIP & FASTENER SHEAR FLOW (CH9)
  // ---------------------------------------------------------------------------
  if (animScene === 'shear_slip') {
    const bend = seg(t, 0.1, 0.85) * 26;
    const cutY = 66 + seg(t, 0.2, 0.85) * 44;
    const isFast = diagram === 'fastener_shear_flow';
    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <path d={`M ${42 - (isFast ? bend * 0.1 : bend * 0.4)},68 Q 145,${68 + bend} ${248 + (isFast ? bend * 0.1 : bend * 0.4)},68`} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="14" strokeLinecap="round" strokeOpacity="0.65" />
        <path d={`M 42,88 Q 145,${88 + bend} 248,88`} fill="none" className="stroke-amber-500" strokeWidth="14" strokeLinecap="round" strokeOpacity="0.55" />

        {isFast &&
          [72, 118, 164, 210].map((nx, i) => (
            <line key={i} x1={nx} y1="54" x2={nx} y2={98 + bend * 0.6} className="stroke-rose-500" strokeWidth="3" />
          ))}

        <rect x="304" y="54" width="64" height="114" className="fill-slate-200/50 dark:fill-slate-800/50 stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
        <rect x="304" y="54" width="64" height={Math.max(4, cutY - 54)} fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="1.8" />
        <line x1="292" y1={cutY} x2="384" y2={cutY} strokeDasharray="4 3" className="stroke-rose-500" strokeWidth="2" />
        <path d={`M 392,54 Q 442,111 392,168 Z`} className="fill-rose-500/25 stroke-rose-500" strokeWidth="2" />

        <text x="230" y="218" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text={isFast ? `q = VQ/I = ${((p.V * 1000 * p.Q * 1e3) / Math.max(1e6, p.I * 1e6)).toFixed(1)} N/mm · s_max = n·F / q` : `Q = A′ · ȳ′   ⇒   τ_max = ${((1.5 * p.V * 1000) / ((params.b || 100) * (params.h || 200))).toFixed(2)} MPa`} />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 9. CENTROID DECOMPOSITION, COMPOSITE WIDTH MORPH & C-CLAMP SUPERPOSITION (CH8 / CH16)
  // ---------------------------------------------------------------------------
  if (animScene === 'centroid_build') {
    if (v === 'composite_beam') {
      const morph = seg(t, 0.15, 0.78);
      const extraW = morph * 48;
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Material 1 Core */}
          <rect x="114" y="48" width="76" height="92" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
          {/* Material 2 Morphing Width b_2 -> n * b_2 */}
          <rect x={114 - extraW} y="140" width={76 + extraW * 2} height="28" className="fill-amber-500/30 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
          <line x1="60" y1="118" x2="395" y2="118" strokeDasharray="6 3" className="stroke-slate-400" strokeWidth="1.8" />
          {/* Transformed Bowtie */}
          <line x1="312" y1="48" x2="312" y2="168" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
          <polygon points={`312,48 ${262},48 312,118 ${312 + 34 * (1 + morph * 0.8)},168 312,168`} className="fill-amber-500/25 stroke-amber-600" strokeWidth="2.2" />
          <text x="230" y="218" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text="Transformed Width: b_tr = n · b₂  (n = E₂ / E₁)" />
          </text>
        </svg>
      );
    }

    if (v === 'c_clamp' || v === 'corbel_bracket' || v === 'tree_bending' || v === 'jib_crane') {
      const sum = seg(t, 0.25, 0.9);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Uniform Axial Box P/A */}
          <text x="78" y="38" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-bold">
            P / A
          </text>
          <rect x="56" y="54" width="44" height="114" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <text x="134" y="116" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[18px] font-bold">
            +
          </text>
          {/* Bending Bowtie ±Mc/I */}
          <text x="206" y="38" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
            ± M·c / I
          </text>
          <polygon points="206,54 162,54 206,111 250,168 206,168" className="fill-amber-500/25 stroke-amber-600" strokeWidth="2" />
          <text x="278" y="116" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[18px] font-bold">
            =
          </text>
          {/* Combined Asymmetric Trapezoid */}
          <text x="356" y="38" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-bold">
            σ_comb
          </text>
          <polygon
            points={`356,54 ${356 - 24 * sum},54 ${356 + 68 * sum},168 356,168`}
            className="fill-rose-500/25 stroke-rose-500"
            strokeWidth="2.4"
          />
          <line x1="356" y1="54" x2="356" y2="168" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
          <text x="230" y="218" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text="Eccentric Normal Stress Superposition: σ = (P/A) ± (M·y / I)" />
          </text>
        </svg>
      );
    }

    const splitY = seg(t, 0.1, 0.45) * 14;
    const joinNA = seg(t, 0.5, 0.9);
    const tauLinear = seg(t, 0.55, 1.0);
    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        {v === 'centroid_u' ? (
          <path d="M 88,54 L 114,54 L 114,148 L 190,148 L 190,54 L 216,54 L 216,174 L 88,174 Z" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
        ) : v === 'beam_flexure_w' ? (
          <polygon points="88,48 216,48 216,70 166,70 166,156 216,156 216,178 88,178 88,156 138,156 138,70 88,70" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
        ) : (
          <>
            <g transform={`translate(0, ${-splitY * (1 - joinNA * 0.5)})`}>
              <rect x="88" y="48" width="128" height="28" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              <circle cx="152" cy="62" r="4" className="fill-amber-500" />
            </g>
            <g transform={`translate(0, ${splitY * (1 - joinNA * 0.5)})`}>
              <rect x="136" y="76" width="32" height="106" className="fill-sky-600/20 stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
              <circle cx="152" cy="129" r="4" className="fill-sky-600" />
            </g>
          </>
        )}
        <line x1="60" y1="98" x2="395" y2="98" strokeDasharray="6 3" className="stroke-amber-500" strokeWidth="2" opacity={0.3 + 0.7 * joinNA} />
        <line x1="305" y1="48" x2="305" y2="182" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
        <polygon points={`305,48 ${305 - 52 * tauLinear},48 305,98 ${305 + 68 * tauLinear},182 305,182`} className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
        <text x="230" y="220" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text="ȳ = Σ(ỹ_i·A_i) / ΣA_i   ·   σ(y) = -(M·y) / I_x" />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 10. TORSIONAL SHAFT, PIPE, GEAR TRAIN, COAXIAL & POWER SHAFT (CH6)
  // ---------------------------------------------------------------------------
  if (animScene === 'torsion_twist') {
    const twist = seg(t, 0.05, 0.9) * 28;
    const shearGrow = seg(t, 0.4, 1.0);
    const tauMax = (2 * p.T * 1000) / (Math.PI * p.c ** 3);

    if (v === 'gear_train_2' || v === 'gear_train_3') {
      const rot = t * 360;
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          <g transform={`translate(148, 114) rotate(${rot})`}>
            <circle r="38" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.6" strokeDasharray="8 5" />
            <line x1="-28" y1="0" x2="28" y2="0" className="stroke-teal-700" strokeWidth="2.4" />
          </g>
          <g transform={`translate(254, 114) rotate(${-rot / (p.ratio || 2)})`}>
            <circle r="68" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.6" strokeDasharray="10 6" />
            <line x1="-54" y1="0" x2="54" y2="0" className="stroke-amber-600" strokeWidth="2.4" />
          </g>
          {/* Equal Tangential Contact Force F_t */}
          <line x1="186" y1="138" x2="186" y2="88" className="stroke-rose-500" strokeWidth="2.8" markerEnd={`url(#${arrRose})`} />
          <text x="230" y="220" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text={`Pitch Force F_t = T₁/r₁ = T₂/r₂  ⇒  T₂ = ${(p.T1 * p.ratio).toFixed(0)} N·m`} />
          </text>
        </svg>
      );
    }

    const isPipe = v === 'pipe_torsion';
    const isCoax = v === 'coaxial_torsion';
    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <rect x="48" y="64" width="16" height="114" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" />
        <rect x="64" y="88" width="230" height="66" className={isCoax ? 'fill-amber-500/20 stroke-amber-600' : 'fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400'} strokeWidth="2" />
        {isCoax && <rect x="64" y="105" width="230" height="32" className="fill-teal-600/25 stroke-teal-700" strokeWidth="1.8" />}
        {isPipe && <rect x="64" y="105" width="230" height="32" fill="none" strokeDasharray="4 3" className="stroke-slate-500" strokeWidth="1.6" />}
        <line x1="64" y1="121" x2="294" y2="121" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1.4" />
        <line x1="64" y1="121" x2="294" y2={121 - twist} className="stroke-amber-500" strokeWidth="2.8" />
        <circle cx="362" cy="121" r="44" className="fill-amber-500/15 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
        {isPipe && <circle cx="362" cy="121" r="24" className="fill-slate-50 dark:fill-[#0C161A] stroke-slate-500" strokeWidth="1.8" />}
        {(isPipe ? [0.58, 0.78, 1] : [0, 0.35, 0.7, 1]).map((f, i) => (
          <line key={i} x1="362" y1={121 - f * 44} x2={362 + f * 36 * shearGrow} y2={121 - f * 44} className="stroke-rose-500" strokeWidth="2.2" markerEnd={`url(#${arrRose})`} />
        ))}
        <text x="230" y="216" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text={isCoax ? 'Coaxial Compatibility: φ₁ = φ₂  &  T_total = T₁ + T₂' : `φ(x) = T·x / (G·J)   ·   τ_max = T·c / J = ${tauMax.toFixed(1)} MPa`} />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 11. PRESSURE VESSEL & COMBINED 3D SUPERPOSITION FREE-BODY CUT (CH14 / CH15)
  // ---------------------------------------------------------------------------
  if (animScene === 'vessel_cut') {
    if (diagram === 'combined_3d') {
      const step = seg(t, 0.1, 0.95);
      const sAx = (p.P * 1000) / Math.max(100, p.A || 1200);
      const sBend = (p.M * 1e6) / Math.max(1000, (p.I || 4e6) / (p.c || 40));
      const tauT = (p.T * 1000 * (p.c || 40)) / Math.max(1000, p.J || 8e6);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          <text x="230" y="32" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">
            {isEn ? 'Superposition at Critical Point K: Axial + Bending + Torsion' : 'برهم‌نهی در نقطه بحرانی K: محوری + خمش + پیچش'}
          </text>
          {[
            { x: 34, title: isEn ? 'Axial (P)' : 'محوری P', val: `+${sAx.toFixed(1)} MPa`, show: step > 0.05 },
            { x: 168, title: isEn ? 'Bending (M)' : 'خمش M', val: `±${sBend.toFixed(1)} MPa`, show: step > 0.35 },
            { x: 302, title: isEn ? 'Torsion (T)' : 'پیچش T', val: `τ = ${tauT.toFixed(1)} MPa`, show: step > 0.65 },
          ].map((c, idx) => (
            <g key={idx} opacity={c.show ? 1 : 0.25}>
              <rect x={c.x} y="56" width="124" height="72" rx="10" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
              <text x={c.x + 62} y="82" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
                {c.title}
              </text>
              <text x={c.x + 62} y="108" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
                {c.val}
              </text>
            </g>
          ))}
          <rect x="174" y="148" width="112" height="44" rx="8" className="fill-rose-500/15 stroke-rose-500" strokeWidth="2.2" />
          <text x="230" y="175" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text={`σ_K = ${(sAx + sBend).toFixed(1)} , τ_K = ${tauT.toFixed(1)}`} />
          </text>
          <text x="230" y="224" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text="σ₁,₂ = (σ_K / 2) ± √[(σ_K / 2)² + τ_K²]" />
          </text>
        </svg>
      );
    }

    const open = seg(t, 0.15, 0.65) * 28;
    const arrows = seg(t, 0.5, 1.0);
    const hoop = (p.p * p.r) / (p.t || 12);

    if (v === 'helical_weld') {
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          <rect x="96" y="72" width="268" height="96" rx="48" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
          <line x1="190" y1="72" x2="266" y2="168" className="stroke-rose-500" strokeWidth="3.5" strokeDasharray="6 3" />
          {arrows > 0.1 && (
            <>
              <line x1="228" y1="120" x2={228 + 38 * arrows} y2={120 - 26 * arrows} className="stroke-amber-600" strokeWidth="2.8" markerEnd={`url(#${arrAmber})`} />
              <line x1="228" y1="120" x2={228 + 26 * arrows} y2={120 + 34 * arrows} className="stroke-rose-500" strokeWidth="2.8" markerEnd={`url(#${arrRose})`} />
            </>
          )}
          <text x="230" y="218" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
            <SvgSymText text="Helical Weld Plane β: Transform (σ_hoop, σ_axial) → (σ_n, τ_weld)" />
          </text>
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <path d={`M 90,${118 - open} A 140,68 0 0 1 370,${118 - open} L 354,${118 - open} A 124,54 0 0 0 106,${118 - open} Z`} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
        {arrows > 0.1 && (
          <>
            <line x1="98" y1={118 - open} x2="98" y2={118 - open + 36 * arrows} className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
            <line x1="362" y1={118 - open} x2="362" y2={118 - open + 36 * arrows} className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
            <line x1="230" y1="144" x2="230" y2={144 - 40 * arrows} className="stroke-rose-500" strokeWidth="2.6" markerEnd={`url(#${arrRose})`} />
          </>
        )}
        <text x="230" y="218" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text={v === 'spherical_vessel' ? `Spherical Cap Cut: σ = p·r/(2t) = ${(hoop / 2).toFixed(1)} MPa` : `2(σ_hoop · t · L) = p · (2r · L)  ⇒  σ_hoop = ${hoop.toFixed(1)} MPa`} />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 12. TENSILE TEST & HOOKE'S LAW LIVE STRESS-STRAIN CURVE TRACER (CH2 / CH3)
  // ---------------------------------------------------------------------------
  if (animScene === 'curve_trace') {
    const E = p.E || 200;
    const nu = p.nu || 0.3;
    const prog = seg(t, 0.04, 0.96);
    const neck = seg(t, 0.72, 1.0) * 6;
    const stretch = prog * 28;
    const latContract = Math.min(8, prog * nu * 14 + neck * 0.7);
    const stageLabel =
      prog < 0.35
        ? isEn
          ? 'Linear Elastic (Hooke’s Law)'
          : 'ناحیه الاستیک خطی (قانون هوک)'
        : prog < 0.55
        ? isEn
          ? 'Yielding Plateau'
          : 'پله تسلیم پلاستیک'
        : prog < 0.78
        ? isEn
          ? 'Strain Hardening'
          : 'سخت‌شدگی کرنشی'
        : isEn
        ? 'Necking → Fracture'
        : 'گلویی شدن و گسیختگی';

    const curvePts: [number, number][] = [
      [210, 184],
      [252, 86],
      [284, 88],
      [348, 52],
      [396, 84],
    ];
    const totalSegs = curvePts.length - 1;
    const scaled = prog * totalSegs;
    const segIdx = Math.min(totalSegs - 1, Math.floor(scaled));
    const localT = scaled - segIdx;
    const curX = curvePts[segIdx][0] + (curvePts[segIdx + 1][0] - curvePts[segIdx][0]) * localT;
    const curY = curvePts[segIdx][1] + (curvePts[segIdx + 1][1] - curvePts[segIdx][1]) * localT;
    const traceD =
      `M ${curvePts[0][0]},${curvePts[0][1]} ` +
      curvePts
        .slice(1, segIdx + 1)
        .map((pt) => `L ${pt[0]},${pt[1]}`)
        .join(' ') +
      ` L ${curX.toFixed(1)},${curY.toFixed(1)}`;

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <text x="104" y="32" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">
          {isEn ? 'Specimen Elongation' : 'تغییرشکل نمونه کشش'}
        </text>
        <rect x="34" y="96" width="22" height="58" rx="3" className="fill-slate-400/70 dark:fill-slate-600 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
        <rect x="56" y="106" width="76" height="38" fill="none" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1.4" />
        <path
          d={`M 56,${106 + latContract * 0.4} Q ${94 + stretch * 0.5},${106 + latContract + neck * 0.6} ${132 + stretch},${106 + latContract * 0.4} L ${132 + stretch},${144 - latContract * 0.4} Q ${94 + stretch * 0.5},${144 - latContract - neck * 0.6} 56,${144 - latContract * 0.4} Z`}
          className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400"
          strokeWidth="2.2"
        />
        <rect x={132 + stretch} y="96" width="22" height="58" rx="3" className="fill-slate-400/70 dark:fill-slate-600 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
        <line x1={154 + stretch} y1="125" x2={182 + stretch * 0.6} y2="125" className="stroke-amber-600" strokeWidth="2.6" markerEnd={`url(#${arrAmber})`} />

        <line x1="210" y1="36" x2="210" y2="184" className="stroke-slate-500 dark:stroke-slate-300" strokeWidth="1.8" />
        <line x1="210" y1="184" x2="424" y2="184" className="stroke-slate-500 dark:stroke-slate-300" strokeWidth="1.8" />
        <text x="200" y="42" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[11px] font-bold">
          σ
        </text>
        <text x="424" y="199" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[11px] font-bold">
          ε
        </text>
        <path d="M 210,184 L 252,86 L 284,88 L 348,52 L 396,84" fill="none" strokeDasharray="3 3" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.6" />
        <path d={traceD} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {prog >= 0.25 && <circle cx="252" cy="86" r="4" className="fill-amber-500" />}
        {prog >= 0.72 && <circle cx="348" cy="52" r="4" className="fill-rose-500" />}
        <circle cx={curX} cy={curY} r="5.5" className="fill-amber-500 stroke-white dark:stroke-slate-900" strokeWidth="1.8" />

        <text x="315" y="34" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[12px] font-bold">
          {stageLabel}
        </text>
        <text x="230" y="224" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text={`E = ${E} GPa · ν = ${nu} · σ = E·ε , ε_lat = -ν·ε_long`} />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 13. ELASTIC DEFLECTION CURVE, BOUNDARY TANGENTS & SUPERPOSITION (CH10 / CH11)
  // ---------------------------------------------------------------------------
  if (animScene === 'elastic_super') {
    const isIndet = diagram === 'indeterminate_beam';
    const isOverhang = v === 'overhang_deflection';
    const L = p.L || 5;
    const deflect = seg(t, 0.08, 0.65);
    const propLift = isIndet ? seg(t, 0.62, 1.0) : 0;
    const maxDip = 48 * deflect * (1 - propLift * 0.58);
    const tangentSlide = seg(t, 0.3, 0.95);
    const tx = 86 + tangentSlide * 260;
    const ty = isIndet ? 116 + maxDip * Math.sin(((tx - 86) / 288) * Math.PI) * 0.7 : 116 + maxDip * ((tx - 86) / 288) ** 2;

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        {!isOverhang ? (
          <rect x="70" y="72" width="16" height="90" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
        ) : (
          <>
            <polygon points="86,118 76,134 96,134" className="fill-teal-700" />
            <circle cx="282" cy="125" r="7" className="fill-teal-700" />
          </>
        )}
        <line x1="86" y1="116" x2="374" y2="116" strokeDasharray="5 4" className="stroke-slate-400" strokeWidth="2" />

        {isIndet ? (
          <path d={`M 86,116 C 180,116 250,${116 + maxDip * 1.4} 374,${116 + (1 - propLift) * 44}`} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="4" strokeLinecap="round" />
        ) : isOverhang ? (
          <path d={`M 86,116 Q 184,${116 + maxDip * 1.4} 282,116 T 374,${116 - maxDip * 0.65}`} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="4" strokeLinecap="round" />
        ) : (
          <path d={`M 86,116 Q 220,116 374,${116 + maxDip}`} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="4" strokeLinecap="round" />
        )}

        {isIndet && (
          <g>
            <circle cx="374" cy="126" r="8" className="fill-amber-400/80 stroke-amber-700 dark:stroke-amber-300" strokeWidth="2" />
            {propLift > 0.05 && (
              <line x1="374" y1="168" x2="374" y2={168 - 30 * propLift} className="stroke-rose-500" strokeWidth="2.8" markerEnd={`url(#${arrRose})`} />
            )}
            <text x="394" y="156" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-bold">
              <SvgSymText text="R_B" />
            </text>
          </g>
        )}

        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={116 + i * 58} y1="68" x2={116 + i * 58} y2="108" className="stroke-amber-600" strokeWidth="2.2" markerEnd={`url(#${arrAmber})`} />
        ))}

        {!isOverhang && (
          <>
            <circle cx={tx} cy={ty} r="4.5" className="fill-rose-500" />
            <line x1={tx - 26} y1={ty - 8} x2={tx + 26} y2={ty + 8} className="stroke-rose-500" strokeWidth="2" />
          </>
        )}

        <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">
          {isIndet
            ? isEn
              ? 'Superposition: Downward Load Deflection + Upward Redundant Support R_B = 0'
              : 'برهم‌نهی در تیر نامعین: خیز بار گسترده + خیز رو به بالای عکس‌العمل R_B = ۰'
            : isOverhang
            ? isEn
              ? `Overhanging Beam Elastic Curve · Continuous Slope Across Interior Support`
              : `خط الاستیک تیر بالکنی · پیوستگی شیب در تکیه‌گاه میانی`
            : isEn
            ? `Elastic Deflection Curve v(x) · Fixed Boundary: v(0)=0, v′(0)=0 (L = ${L} m)`
            : `منحنی خیز الاستیک تیر v(x) · شرط مرزی گیردار: v(0)=0 و شیب v′(0)=0`}
        </text>
        <text x="230" y="220" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text={isIndet ? 'v_B = v_load + v_RB = 0  ⇒  R_B = (3/8)·w·L' : 'EI·(d²v/dx²) = M(x)  ·  v_max = wL⁴/(8EI)'} />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 14. FREE-BODY DIAGRAM & EQUILIBRIUM ISOLATION ('fbd_forces')
  // ---------------------------------------------------------------------------
  if (animScene === 'fbd_forces') {
    const rev = seg(t, 0.08, 0.78);
    const eqPulse = 0.55 + 0.45 * Math.sin(t * Math.PI * 2);
    const isBeamFamily =
      diagram === 'beam_diagrams' ||
      diagram === 'beam_deflection' ||
      diagram === 'indeterminate_beam' ||
      diagram === 'transverse_shear' ||
      diagram === 'fastener_shear_flow';
    const isTorsionFamily =
      diagram === 'torsion_shaft' || diagram === 'gear_train' || diagram === 'coaxial_torsion';
    const isMohrFamily =
      diagram === 'stress_element' ||
      diagram === 'mohr_circle' ||
      diagram === 'strain_rosette' ||
      diagram === 'inertia_mohr';
    const isVesselFamily = diagram === 'pressure_vessel' || diagram === 'combined_3d';
    const isStrainFamily =
      diagram === 'strain_bars' ||
      diagram === 'strain_linkage' ||
      diagram === 'shear_strain_plate' ||
      diagram === 'tension_test' ||
      diagram === 'hooke_poisson';

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <text x="230" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">
          {isEn
            ? `FBD & Equilibrium Cut · ${topicMeta.shortTitleEn}`
            : `نمودار جسم آزاد (FBD) · ${topicMeta.shortTitleFa}`}
        </text>

        {isBeamFamily ? (
          <g>
            {/* Isolated beam segment with cut internal (V, M) */}
            <rect x="64" y="96" width="218" height="22" rx="3" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <line x1="282" y1="68" x2="282" y2="146" strokeDasharray="5 3" className="stroke-rose-500" strokeWidth="2.2" />
            {/* Support reaction R_A up */}
            <line x1="72" y1="164" x2="72" y2={164 - 42 * rev} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3.2" markerEnd={`url(#${arrTeal})`} />
            <text x="72" y="182" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-bold">
              R_A
            </text>
            {/* Applied load P or w down */}
            <line x1="164" y1="48" x2="164" y2={48 + 44 * rev} className="stroke-amber-600" strokeWidth="3.2" markerEnd={`url(#${arrAmber})`} />
            <text x="164" y="42" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
              P = {p.P} kN
            </text>
            {/* Internal Shear V(x) & Bending Moment M(x) on cut face */}
            <line x1="296" y1="88" x2="296" y2={88 + 42 * rev} className="stroke-rose-500" strokeWidth="2.8" markerEnd={`url(#${arrRose})`} />
            <text x="328" y="114" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-bold">
              V(x)
            </text>
            <path d="M 304,132 A 22,22 0 0 0 326,88" fill="none" className="stroke-rose-500" strokeWidth="2.6" markerEnd={`url(#${arrRose})`} opacity={rev} />
            <text x="358" y="92" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-bold">
              M(x)
            </text>
          </g>
        ) : isTorsionFamily ? (
          <g>
            {/* Shaft cut showing external T vs internal resisting torque T_int */}
            <rect x="74" y="88" width="180" height="68" rx="6" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <ellipse cx="254" cy="122" rx="18" ry="34" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.4" />
            <path d="M 118,62 A 28,44 0 0 0 118,182" fill="none" className="stroke-amber-600" strokeWidth="3.2" markerEnd={`url(#${arrAmber})`} opacity={rev} />
            <text x="96" y="54" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
              T_ext = {p.T} N·m
            </text>
            <path d="M 278,176 A 26,42 0 0 0 278,68" fill="none" className="stroke-rose-500" strokeWidth="3.2" markerEnd={`url(#${arrRose})`} opacity={rev} />
            <text x="336" y="126" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-bold">
              T_int = ΣT = 0
            </text>
          </g>
        ) : isMohrFamily ? (
          <g>
            {/* Rotated wedge cut equilibrium */}
            <polygon points="108,68 232,174 108,174" fill={`url(#${hatchId})`} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <line x1="56" y1="126" x2={56 + 46 * rev} y2="126" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
            <line x1="162" y1="212" x2="162" y2={212 - 34 * rev} className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
            <line x1="176" y1="124" x2={176 + 52 * rev} y2={124 - 44 * rev} className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrRose})`} />
            <line x1="176" y1="124" x2={176 + 44 * rev} y2={124 + 38 * rev} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3" markerEnd={`url(#${arrTeal})`} />
            <text x="275" y="108" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-bold">
              <SvgSymText text="σ_x′ · ΔA" />
            </text>
            <text x="268" y="156" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-bold">
              <SvgSymText text="τ_x′y′ · ΔA" />
            </text>
          </g>
        ) : isVesselFamily ? (
          <g>
            {/* Half-cylinder fluid pressure balance */}
            <path d="M 106,158 A 124,78 0 0 1 354,158 Z" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.4" />
            {[-72, -36, 0, 36, 72].map((dx, i) => (
              <line key={i} x1={230 + dx} y1="158" x2={230 + dx} y2={158 - 44 * rev} className="stroke-amber-600" strokeWidth="2.4" markerEnd={`url(#${arrAmber})`} />
            ))}
            <line x1="106" y1="158" x2="106" y2={158 + 38 * rev} className="stroke-rose-500" strokeWidth="3.2" markerEnd={`url(#${arrRose})`} />
            <line x1="354" y1="158" x2="354" y2={158 + 38 * rev} className="stroke-rose-500" strokeWidth="3.2" markerEnd={`url(#${arrRose})`} />
            <text x="230" y="66" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
              p = {p.p} MPa (Fluid Force = p · 2rL)
            </text>
          </g>
        ) : isStrainFamily ? (
          <g>
            {/* Axial tensile bar + displacement triangle */}
            <rect x="64" y="96" width="210" height="44" rx="4" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <rect x={274} y="96" width={48 * rev} height="44" fill={`url(#${hatchId})`} className="stroke-amber-600" strokeWidth="2" />
            <line x1="274" y1="118" x2={342 + 34 * rev} y2="118" className="stroke-amber-600" strokeWidth="3.2" markerEnd={`url(#${arrAmber})`} />
            <line x1="64" y1="118" x2="24" y2="118" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3.2" markerEnd={`url(#${arrTeal})`} />
            <text x="298" y="84" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
              ΔL
            </text>
          </g>
        ) : (
          <g>
            {/* Generic axial / cut section equilibrium */}
            <rect x="86" y="90" width="160" height="62" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <polygon points="246,90 266,78 266,140 246,152" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.2" />
            <line x1="86" y1="121" x2="36" y2="121" className="stroke-amber-600" strokeWidth="3.2" markerEnd={`url(#${arrAmber})`} />
            <line x1="256" y1="121" x2={256 + 64 * rev} y2="121" className="stroke-rose-500" strokeWidth="3.2" markerEnd={`url(#${arrRose})`} />
            <text x="342" y="125" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-bold">
              N_int = {p.P} kN
            </text>
          </g>
        )}

        <rect x="34" y="200" width="392" height="32" rx="8" className="fill-teal-700/10 dark:fill-teal-400/10 stroke-teal-700/40" strokeWidth="1.2" opacity={eqPulse} />
        <text x="230" y="220" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 font-mono-tabular text-[11px] font-bold">
          <SvgSymText text={topicMeta.fbdFooter} />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 15. CROSS-SECTIONAL STRESS / STRAIN PROFILE & DERIVATION ('stress_profile')
  // ---------------------------------------------------------------------------
  if (animScene === 'stress_profile') {
    const grow = seg(t, 0.08, 0.85);
    const isTorsionFamily =
      diagram === 'torsion_shaft' || diagram === 'gear_train' || diagram === 'coaxial_torsion';
    const isShearFamily = diagram === 'transverse_shear' || diagram === 'fastener_shear_flow';
    const isFlexureFamily =
      diagram === 'beam_diagrams' ||
      diagram === 'beam_flexure' ||
      diagram === 'centroid_t_u' ||
      diagram === 'composite_beam' ||
      diagram === 'eccentric_c_clamp' ||
      diagram === 'beam_deflection' ||
      diagram === 'indeterminate_beam';
    const isMohrOrVessel =
      diagram === 'stress_element' ||
      diagram === 'mohr_circle' ||
      diagram === 'strain_rosette' ||
      diagram === 'inertia_mohr' ||
      diagram === 'pressure_vessel' ||
      diagram === 'combined_3d';

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <text x="230" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">
          {isEn
            ? 'Internal Stress / Strain Distribution Across Cross-Section'
            : 'توزیع تنش و کرنش در ضخامت مقطع عرضی و استخراج روابط'}
        </text>

        {isTorsionFamily ? (
          <g>
            {/* Circular cross section + linear radial triangle tau(rho) */}
            <circle cx="136" cy="122" r="56" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <circle cx="136" cy="122" r="4" className="fill-slate-600" />
            <line x1="286" y1="62" x2="286" y2="182" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
            <line x1="230" y1="122" x2="368" y2="122" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1.2" />
            <polygon
              points={`286,62 ${286 + 68 * grow},62 286,122 ${286 - 68 * grow},182 286,182`}
              className="fill-rose-500/25 stroke-rose-500"
              strokeWidth="2.4"
            />
            <text x="230" y="220" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
              <SvgSymText text="τ(ρ) = (T · ρ) / J   (Zero at Center, Peak τ_max at Outer Surface)" />
            </text>
          </g>
        ) : isShearFamily ? (
          <g>
            {/* Rectangular/I section + parabolic Jourawski distribution */}
            <rect x="92" y="58" width="76" height="128" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <line x1="72" y1="122" x2="388" y2="122" strokeDasharray="5 3" className="stroke-amber-500" strokeWidth="1.6" />
            <line x1="252" y1="58" x2="252" y2="186" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
            <path
              d={`M 252,58 Q ${252 + 128 * grow},122 252,186 Z`}
              className="fill-rose-500/25 stroke-rose-500"
              strokeWidth="2.4"
            />
            <text x="230" y="220" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
              <SvgSymText text="τ(y) = V·Q(y) / (I·t)   (Zero at Free Edges, Peak at Neutral Axis)" />
            </text>
          </g>
        ) : isFlexureFamily ? (
          <g>
            {/* Beam cross-section + linear bowtie compression/tension */}
            <rect x="92" y="58" width="72" height="128" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <line x1="72" y1="122" x2="394" y2="122" strokeDasharray="5 3" className="stroke-amber-500" strokeWidth="1.8" />
            <line x1="290" y1="58" x2="290" y2="186" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
            <polygon
              points={`290,58 ${290 - 72 * grow},58 290,122 ${290 + 72 * grow},186 290,186`}
              className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400"
              strokeWidth="2.4"
            />
            <text x="250" y="48" className="fill-sky-600 dark:fill-sky-400 font-mono-tabular text-[10px] font-bold">
              −σ (Comp)
            </text>
            <text x="330" y="198" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
              +σ (Tens)
            </text>
            <text x="230" y="224" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-bold">
              <SvgSymText text="σ(y) = -(M · y) / I_x   ·   ε(y) = -y / ρ" />
            </text>
          </g>
        ) : isMohrOrVessel ? (
          <g>
            {/* Principal / Combined stress block */}
            <g transform={`translate(144, 122) rotate(${-18 * grow})`}>
              <rect x="-34" y="-34" width="68" height="68" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.4" />
              <line x1="34" y1="0" x2={34 + 44 * grow} y2="0" className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrRose})`} />
              <line x1="-34" y1="0" x2={-34 - 44 * grow} y2="0" className="stroke-rose-500" strokeWidth="3" markerEnd={`url(#${arrRose})`} />
              <line x1="0" y1="-34" x2="0" y2={-34 - 32 * grow} className="stroke-amber-600" strokeWidth="2.6" markerEnd={`url(#${arrAmber})`} />
              <line x1="0" y1="34" x2="0" y2={34 + 32 * grow} className="stroke-amber-600" strokeWidth="2.6" markerEnd={`url(#${arrAmber})`} />
            </g>
            <text x="328" y="102" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
              <SvgSymText text="σ₁, σ₂ = C ± R" />
            </text>
            <text x="328" y="132" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
              <SvgSymText text="τ_max,abs = max(|σ₁−σ₂|,|σ₁|,|σ₂|)/2" />
            </text>
            <text x="230" y="220" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-bold">
              <SvgSymText text="Principal Axes Orientation (τ_x′y′ = 0) & von Mises Envelope" />
            </text>
          </g>
        ) : (
          <g>
            {/* Uniform axial stress block across rectangular cut */}
            <rect x="86" y="64" width="68" height="116" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <line x1="256" y1="64" x2="256" y2="180" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
            <rect x="256" y="64" width={88 * grow} height="116" className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
            {[78, 102, 126, 150, 170].map((yy, idx) => (
              <line key={idx} x1="256" y1={yy} x2={256 + 86 * grow} y2={yy} className="stroke-amber-600" strokeWidth="2" markerEnd={`url(#${arrAmber})`} />
            ))}
            <text x="230" y="220" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
              <SvgSymText text={topicMeta.stressFooter} />
            </text>
          </g>
        )}
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // 16. ELASTIC UNLOADING RECOVERY, PERMANENT SET & TOUGHNESS ('elastic_unload')
  // ---------------------------------------------------------------------------
  if (animScene === 'elastic_unload') {
    const loadProg = seg(t, 0.0, 0.45);
    const unloadProg = seg(t, 0.48, 0.92);
    const ox = 74;
    const oy = 188;
    // Key curve coordinates in SVG space: yield (118, 92), peak plastic unload point (238, 66), fracture (372, 98)
    // Elastic recovery slope E parallels origin->yield: dx/dy = (118-74)/(188-92) = 44/96 ≈ 0.4583
    // So from (238, 66) down to oy=188 (dy=122), permanent set x = 238 - 122*(44/96) = 182.1
    const permX = 182;
    const ux = 238 - (238 - permX) * unloadProg;
    const uy = 66 + (oy - 66) * unloadProg;

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <text x="230" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">
          {isEn
            ? 'Elastic Recovery Parallel to E, Permanent Set ε_p, u_r & u_T'
            : 'باربرداری الاستیک موازی شیب E، کرنش ماندگار ε_p و چقرمگی'}
        </text>

        {/* Axes */}
        <line x1={ox} y1={oy} x2="404" y2={oy} className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" markerEnd={`url(#${arrTeal})`} />
        <line x1={ox} y1={oy} x2={ox} y2="42" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" markerEnd={`url(#${arrTeal})`} />
        <text x="412" y={oy + 4} className="fill-slate-700 dark:fill-slate-300 font-mono-tabular text-[11px] font-bold">ε</text>
        <text x={ox - 12} y="46" className="fill-slate-700 dark:fill-slate-300 font-mono-tabular text-[11px] font-bold">σ</text>

        {/* Modulus of Resilience u_r shaded triangle under linear elastic region */}
        <polygon
          points={`${ox},${oy} 118,92 118,${oy}`}
          className="fill-teal-600/20 dark:fill-teal-400/20"
          opacity={0.35 + 0.55 * loadProg}
        />
        <text x="104" y="168" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[10px] font-bold">
          <SvgSymText text="u_r" />
        </text>

        {/* Full Engineering Stress-Strain Curve ghost */}
        <path
          d={`M ${ox},${oy} L 118,92 Q 165,78 238,66 Q 312,56 372,96`}
          fill="none"
          className="stroke-slate-400/50 dark:stroke-slate-600"
          strokeWidth="2.2"
          strokeDasharray="5 3"
        />

        {/* Active loading path up to P */}
        <path
          d={`M ${ox},${oy} L 118,92 Q 165,78 238,66`}
          fill="none"
          className="stroke-amber-600 dark:stroke-amber-400"
          strokeWidth="3"
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={100 * (1 - loadProg)}
        />

        {/* Unloading line parallel to initial elastic slope E */}
        {unloadProg > 0.02 && (
          <line
            x1="238"
            y1="66"
            x2={ux}
            y2={uy}
            className="stroke-rose-500"
            strokeWidth="3"
          />
        )}

        {/* Recovered elastic strain & permanent plastic strain brackets */}
        {unloadProg > 0.7 && (
          <>
            <line x1="238" y1="66" x2="238" y2={oy} strokeDasharray="3 3" className="stroke-slate-400" strokeWidth="1.2" />
            <line x1={ox} y1={oy + 14} x2={permX} y2={oy + 14} className="stroke-rose-500" strokeWidth="2.2" />
            <text x={(ox + permX) / 2} y={oy + 28} textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
              <SvgSymText text="ε_p (Permanent)" />
            </text>
            <line x1={permX} y1={oy + 14} x2="238" y2={oy + 14} className="stroke-teal-600" strokeWidth="2.2" />
            <text x={(permX + 238) / 2} y={oy + 28} textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[10px] font-bold">
              <SvgSymText text="ε_e = σ/E" />
            </text>
          </>
        )}

        {/* Moving state dot */}
        <circle cx={unloadProg > 0.02 ? ux : ox + (238 - ox) * loadProg} cy={unloadProg > 0.02 ? uy : oy - (oy - 66) * loadProg} r="5.5" className="fill-rose-500 stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
      </svg>
    );
  }

  return <EngineeringDiagram diagram={diagram} modKey={modKey} params={params} animPhase={t} mode="stage" langMode={langMode} />;
};

// =============================================================================
// LIVE DIAGNOSTIC LAB VIEWPORT (Left: Live Diagram | Right: Live Physics Curve)
// =============================================================================
function renderLiveLabSplit({
  v,
  diagram,
  modKey,
  p,
  t,
  isEn,
  langMode,
  topicMeta,
  gridId,
  hatchId,
  arrTeal,
  arrAmber,
  arrRose,
  arrBlue,
}: {
  v: DiagramSubVariant;
  diagram: DiagramType;
  modKey?: string;
  p: Record<string, number>;
  t: number;
  isEn: boolean;
  langMode: LangMode;
  topicMeta: TopicCanvasMeta;
  gridId: string;
  hatchId: string;
  arrTeal: string;
  arrAmber: string;
  arrRose: string;
  arrBlue: string;
}) {
  // Build right-panel physics plot tailored to current module
  const renderRightPlot = () => {
    const px = 278;
    const py = 46;
    const pw = 166;
    const ph = 150;

    // 1. Inclined plane σ_θ & τ_θ curves over 0°..90°
    if (diagram === 'inclined_plane') {
      const th = p.theta || 30;
      const curX = px + (th / 90) * pw;
      const rad = (th * Math.PI) / 180;
      const sigRatio = Math.cos(rad) ** 2;
      const tauRatio = Math.sin(rad) * Math.cos(rad);
      const ptsSig = Array.from({ length: 19 }, (_, i) => {
        const a = (i * 5 * Math.PI) / 180;
        return `${px + ((i * 5) / 90) * pw},${py + ph - Math.cos(a) ** 2 * (ph - 16)}`;
      }).join(' ');
      const ptsTau = Array.from({ length: 19 }, (_, i) => {
        const a = (i * 5 * Math.PI) / 180;
        return `${px + ((i * 5) / 90) * pw},${py + ph - Math.sin(a) * Math.cos(a) * 2 * (ph - 16)}`;
      }).join(' ');
      return (
        <g>
          <text x={px + pw / 2} y="38" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
            <SvgSymText text="σ_θ & τ_θ vs θ (0°→90°)" />
          </text>
          <line x1={px} y1={py + ph} x2={px + pw} y2={py + ph} className="stroke-slate-400" strokeWidth="1.4" />
          <line x1={px} y1={py} x2={px} y2={py + ph} className="stroke-slate-400" strokeWidth="1.4" />
          <polyline points={ptsSig} fill="none" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.2" />
          <polyline points={ptsTau} fill="none" className="stroke-rose-500" strokeWidth="2.2" />
          <line x1={curX} y1={py} x2={curX} y2={py + ph} strokeDasharray="3 2" className="stroke-amber-500" strokeWidth="1.5" />
          <circle cx={curX} cy={py + ph - sigRatio * (ph - 16)} r="4" className="fill-teal-600" />
          <circle cx={curX} cy={py + ph - tauRatio * 2 * (ph - 16)} r="4" className="fill-rose-500" />
          <text x={px + pw / 2} y="218" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[10px] font-bold">
            θ = {th}° (Peak τ at 45°)
          </text>
        </g>
      );
    }

    // 2. Torsion Radial Shear Profile τ(ρ) — strictly bounded inside [px, px + pw]
    if (diagram === 'torsion_shaft' || diagram === 'gear_train' || diagram === 'coaxial_torsion') {
      const tauMax = (2 * p.T * 1000) / (Math.PI * Math.max(10, p.c) ** 3);
      const halfSpan = Math.min(58, Math.max(18, (tauMax / 180) * 58));
      const cx = px + pw * 0.5;
      const midY = py + ph * 0.5;
      const topY = py + 14;
      const botY = py + ph - 10;
      const isPipe = v === 'pipe_torsion';
      const innerGap = 20;
      const pulseScale = 0.92 + 0.08 * Math.sin(t * Math.PI * 2);
      const lobe = halfSpan * pulseScale;
      return (
        <g>
          <text x={px + pw / 2} y="38" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
            <SvgSymText text="Radial Shear Profile τ(ρ)" />
          </text>
          <line x1={cx} y1={topY - 4} x2={cx} y2={botY + 4} className="stroke-slate-500" strokeWidth="1.6" />
          <line x1={px + 10} y1={midY} x2={px + pw - 10} y2={midY} strokeDasharray="3 2" className="stroke-slate-400" strokeWidth="1" />
          {isPipe ? (
            <>
              <polygon
                points={`${cx},${topY} ${cx + lobe},${topY} ${cx + lobe * 0.55},${midY - innerGap} ${cx},${midY - innerGap}`}
                className="fill-rose-500/25 stroke-rose-500"
                strokeWidth="2"
              />
              <polygon
                points={`${cx},${midY + innerGap} ${cx - lobe * 0.55},${midY + innerGap} ${cx - lobe},${botY} ${cx},${botY}`}
                className="fill-rose-500/25 stroke-rose-500"
                strokeWidth="2"
              />
            </>
          ) : (
            <polygon
              points={`${cx},${topY} ${cx + lobe},${topY} ${cx},${midY} ${cx - lobe},${botY} ${cx},${botY}`}
              className="fill-rose-500/25 stroke-rose-500"
              strokeWidth="2"
            />
          )}
          <text x={px + pw / 2} y="218" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
            <SvgSymText text={`τ_max = ${tauMax.toFixed(1)} MPa`} />
          </text>
        </g>
      );
    }

    // 3. Beam Moment/Deflection Envelope
    if (diagram === 'beam_diagrams' || diagram === 'beam_deflection' || diagram === 'indeterminate_beam') {
      const L = p.L || 6;
      const a = Math.min(p.a || 2, L - 0.5);
      const peakX = px + 14 + (a / L) * (pw - 28);
      const peakH = Math.min(ph - 36, Math.max(24, ((p.P * a * (L - a)) / L / 140) * (ph - 36)));
      const scanX = px + 14 + t * (pw - 28);
      return (
        <g>
          <text x={px + pw / 2} y="38" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
            <SvgSymText text="Live M(x) & Elastic v(x)" />
          </text>
          <line x1={px + 14} y1={py + 76} x2={px + pw - 14} y2={py + 76} className="stroke-slate-400" strokeWidth="1.4" />
          <polygon points={`${px + 14},${py + 76} ${peakX},${py + 76 - peakH * 0.65} ${px + pw - 14},${py + 76}`} className="fill-amber-500/25 stroke-amber-600" strokeWidth="2" />
          <path d={`M ${px + 14},${py + 110} Q ${px + pw / 2},${py + 110 + peakH * 0.6} ${px + pw - 14},${py + 110}`} fill="none" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.4" />
          <line x1={scanX} y1={py + 14} x2={scanX} y2={py + ph - 8} strokeDasharray="3 2" className="stroke-rose-500/75" strokeWidth="1.4" />
          <text x={px + pw / 2} y="218" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[10px] font-bold">
            <SvgSymText text={`M_max = ${(((p.P * (L - a)) / L) * a).toFixed(1)} kN·m`} />
          </text>
        </g>
      );
    }

    // 4. 3D Mohr's Circle for Pressure Vessels & Combined 3D
    if (diagram === 'pressure_vessel' || diagram === 'combined_3d') {
      const s1 = diagram === 'pressure_vessel' ? (p.p * p.r) / (p.t || 12) : (p.P * 1000) / 1200 + (p.M * 1e6) / 1e5;
      const r3d = Math.min(54, Math.max(20, (s1 / 140) * 54));
      const cx = px + 26 + r3d;
      const cy = py + ph / 2;
      return (
        <g>
          <text x={px + pw / 2} y="38" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
            3D Mohr Circles (σ₃ = 0)
          </text>
          <line x1={px + 10} y1={cy} x2={px + pw - 10} y2={cy} className="stroke-slate-400" strokeWidth="1.4" />
          <line x1={px + 26} y1={py + 14} x2={px + 26} y2={py + ph - 14} className="stroke-slate-400" strokeWidth="1.4" />
          <circle cx={cx} cy={cy} r={r3d} className="fill-rose-500/10 stroke-rose-500" strokeWidth="2" />
          <circle cx={cx - r3d * 0.5} cy={cy} r={r3d * 0.5} className="fill-none stroke-teal-600" strokeWidth="1.6" />
          <circle cx={cx + r3d * 0.5} cy={cy} r={r3d * 0.5} className="fill-none stroke-amber-500" strokeWidth="1.6" />
          <text x={px + pw / 2} y="218" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
            <SvgSymText text={`τ_max,abs = σ₁/2 = ${(s1 / 2).toFixed(1)} MPa`} />
          </text>
        </g>
      );
    }

    // 5. Mohr's Circle & Strain Rosette & Inertia Principal Axes Live Plot
    if (diagram === 'stress_element' || diagram === 'mohr_circle' || diagram === 'strain_rosette' || diagram === 'inertia_mohr') {
      const a = diagram === 'inertia_mohr' ? p.Ix : diagram === 'strain_rosette' ? p.ex : p.sx;
      const b = diagram === 'inertia_mohr' ? p.Iy : diagram === 'strain_rosette' ? p.ey : p.sy;
      const cVal = diagram === 'inertia_mohr' ? p.Ixy : diagram === 'strain_rosette' ? p.gxy / 2 : p.txy;
      const C = (a + b) / 2;
      const R = Math.sqrt(((a - b) / 2) ** 2 + cVal ** 2);
      const cx = px + pw * 0.5;
      const cy = py + ph * 0.5;
      const radPx = Math.min(50, Math.max(18, (R / Math.max(60, Math.abs(C) + R)) * 46));
      const ang = t * Math.PI * 2;
      const dx = radPx * Math.cos(ang);
      const dy = radPx * Math.sin(ang);
      return (
        <g>
          <text x={px + pw / 2} y="38" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
            {diagram === 'inertia_mohr' ? 'Mohr Circle of Inertia' : diagram === 'strain_rosette' ? 'Strain Mohr Circle' : 'Live Stress Mohr Circle'}
          </text>
          <line x1={px + 10} y1={cy} x2={px + pw - 10} y2={cy} className="stroke-slate-400" strokeWidth="1.4" />
          <line x1={cx} y1={py + 12} x2={cx} y2={py + ph - 12} className="stroke-slate-400" strokeWidth="1.4" />
          <circle cx={cx} cy={cy} r={radPx} className="fill-teal-600/10 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
          <line x1={cx - dx} y1={cy - dy} x2={cx + dx} y2={cy + dy} className="stroke-amber-500" strokeWidth="2" />
          <circle cx={cx + dx} cy={cy + dy} r="4.5" className="fill-amber-500" />
          <circle cx={cx - dx} cy={cy - dy} r="4.5" className="fill-rose-500" />
          <text x={px + pw / 2} y="218" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
            <SvgSymText text={`C=${C.toFixed(1)} · R=${R.toFixed(1)} · Max=${(C + R).toFixed(1)}`} />
          </text>
        </g>
      );
    }

    // 6. Cross-Section Flexure & Transverse Shear Depth Profile σ(y) / τ(y)
    if (diagram === 'centroid_t_u' || diagram === 'beam_flexure' || diagram === 'composite_beam' || diagram === 'eccentric_c_clamp' || diagram === 'transverse_shear' || diagram === 'fastener_shear_flow') {
      const isShear = diagram === 'transverse_shear' || diagram === 'fastener_shear_flow';
      const cx = px + pw * 0.45;
      const topY = py + 16;
      const botY = py + ph - 12;
      const midY = (topY + botY) / 2;
      const mag = isShear
        ? Math.min(54, Math.max(18, (p.V / 120) * 54))
        : Math.min(54, Math.max(18, (p.M / 60) * 54));
      const animMag = mag * (0.85 + 0.15 * Math.sin(t * Math.PI * 2));
      return (
        <g>
          <text x={px + pw / 2} y="38" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
            <SvgSymText text={isShear ? 'Parabolic Shear τ(y)' : 'Bending Profile σ(y)'} />
          </text>
          <line x1={cx} y1={topY} x2={cx} y2={botY} className="stroke-slate-500" strokeWidth="1.6" />
          <line x1={px + 10} y1={midY} x2={px + pw - 10} y2={midY} strokeDasharray="3 2" className="stroke-amber-500" strokeWidth="1.2" />
          {isShear ? (
            <path d={`M ${cx},${topY} Q ${cx + animMag * 1.4},${midY} ${cx},${botY} Z`} className="fill-rose-500/25 stroke-rose-500" strokeWidth="2.2" />
          ) : (
            <polygon points={`${cx},${topY} ${cx - animMag},${topY} ${cx},${midY} ${cx + animMag},${botY} ${cx},${botY}`} className="fill-amber-500/25 stroke-amber-600" strokeWidth="2.2" />
          )}
          <text x={px + pw / 2} y="218" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[10px] font-bold">
            <SvgSymText text={isShear ? `V = ${p.V} kN · Peak at N.A.` : `M = ${p.M} kN·m · Max at Fiber`} />
          </text>
        </g>
      );
    }

    // 7. Live Real Physics Gauge for Axial / Pin / Punch / Strain / Thermal Modules
    const primVal =
      diagram === 'thermal_axial'
        ? Math.abs((p.E || 200) * 1000 * 12e-6 * (p.dT || 60))
        : diagram === 'tension_test' || diagram === 'hooke_poisson'
        ? p.sigma || 140
        : diagram === 'strain_bars' || diagram === 'strain_linkage' || diagram === 'shear_strain_plate'
        ? ((p.delta || p.dx || 1.5) / Math.max(0.5, p.L || 2)) * 1000
        : (p.P * 1000) / Math.max(40, diagram === 'pin_clevis' || diagram === 'double_shear' ? p.b * p.t : p.A || p.b * p.t || 500);

    const secVal =
      diagram === 'pin_clevis' || diagram === 'double_shear'
        ? (p.P * 1000) / ((diagram === 'double_shear' ? 2 : 1) * ((Math.PI * p.d * p.d) / 4))
        : diagram === 'punch_shear'
        ? (p.P * 1000) / Math.max(40, Math.PI * p.d * p.t)
        : primVal * 0.58;

    const scaleMax = Math.max(150, primVal * 1.25, secVal * 1.25);
    const trackW = pw - 24;
    const normBar = Math.min(trackW, Math.max(16, (primVal / scaleMax) * trackW));
    const secBar = Math.min(trackW, Math.max(14, (secVal / scaleMax) * trackW));
    const pulsePct = 0.5 + 0.5 * Math.sin(t * Math.PI * 2);

    return (
      <g>
        <text x={px + pw / 2} y="38" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
          {isEn ? 'Live Stress Sensitivity Gauge' : 'گیج زنده مقایسه و حساسیت تنش'}
        </text>

        <text x={px + 12} y={py + 18} className="fill-slate-600 dark:fill-slate-300 text-[9px] font-bold">
          {isEn ? `Normal / Primary (${primVal.toFixed(1)})` : `پاسخ / تنش اصلی (${primVal.toFixed(1)})`}
        </text>
        <rect x={px + 12} y={py + 24} width={trackW} height="16" rx="4" className="fill-slate-200 dark:fill-slate-800" />
        <rect x={px + 12} y={py + 24} width={normBar} height="16" rx="4" className="fill-teal-600 dark:fill-teal-400" />

        <text x={px + 12} y={py + 62} className="fill-slate-600 dark:fill-slate-300 text-[9px] font-bold">
          {isEn ? `Shear / Secondary (${secVal.toFixed(1)})` : `برش / تنش ثانویه (${secVal.toFixed(1)})`}
        </text>
        <rect x={px + 12} y={py + 68} width={trackW} height="16" rx="4" className="fill-slate-200 dark:fill-slate-800" />
        <rect x={px + 12} y={py + 68} width={secBar} height="16" rx="4" className="fill-amber-500" />

        {/* Live animated load cycle indicator */}
        <line x1={px + 12} y1={py + 114} x2={px + pw - 12} y2={py + 114} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="2.5" strokeLinecap="round" />
        <line x1={px + 12} y1={py + 114} x2={px + 12 + normBar * (0.4 + 0.6 * pulsePct)} y2={py + 114} className="stroke-rose-500" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx={px + 12 + normBar * (0.4 + 0.6 * pulsePct)} cy={py + 114} r="4.5" className="fill-rose-500" />

        <text x={px + pw / 2} y="218" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[10px] font-bold">
          <SvgSymText text={topicMeta.labGaugeFooter} />
        </text>
      </g>
    );
  };

  return (
    <svg viewBox="0 0 460 250" className="w-full h-full select-none">
      {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
      <text x="230" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-bold">
        {isEn ? `Live Lab · ${topicMeta.shortTitleEn}` : `آزمایشگاه زنده · ${topicMeta.shortTitleFa}`}
      </text>

      {/* Left Framed Model Viewport (exact 380:220 ratio box at 248x144 so zero distortion) */}
      <rect x="8" y="28" width="256" height="208" rx="8" className="fill-white/60 dark:fill-slate-900/40 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
      <EngineeringDiagram
        diagram={diagram}
        modKey={modKey}
        params={p}
        animPhase={t}
        mode="stage"
        langMode={langMode}
        nestedBox={{ x: 12, y: 40, width: 248, height: 144 }}
      />
      <text x="136" y="218" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[10px] font-bold">
        <SvgSymText text={topicMeta.labModelCaption} />
      </text>

      {/* Right Framed Physics Response Viewport */}
      <rect x="272" y="28" width="180" height="208" rx="8" className="fill-white/80 dark:fill-slate-900/60 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
      {renderRightPlot()}
    </svg>
  );
}

function renderDefs(
  gridId: string,
  hatchId: string,
  arrTeal: string,
  arrAmber: string,
  arrRose: string,
  arrBlue: string
) {
  return (
    <>
      <defs>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
        </pattern>
        <pattern id={hatchId} width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.6" />
        </pattern>
        <marker id={arrTeal} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-teal-700 dark:fill-teal-400" />
        </marker>
        <marker id={arrAmber} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-amber-600 dark:fill-amber-400" />
        </marker>
        <marker id={arrRose} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-rose-500" />
        </marker>
        <marker id={arrBlue} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-sky-600 dark:fill-sky-400" />
        </marker>
      </defs>
      <rect width="460" height="250" className="me-paper fill-slate-50 dark:fill-[#0C161A]" />
      <rect width="460" height="250" fill={`url(#${gridId})`} className="text-slate-700 dark:text-slate-300" />
    </>
  );
}
