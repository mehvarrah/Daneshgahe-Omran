import React from 'react';
import {
  type KonkoorVisualSceneId,
  project3D,
  computeDotProjectionState,
  computeCrossAreaState,
  computeTripleVolumeState,
  computePlaneDistanceState,
  computeSecantTangentState,
  computeExtremaDualState,
  computeRiemannFtcState,
  computeTaylorSeriesState,
  computeGradientDirectionalState,
  computeLagrangeState,
  computeJacobianPolarState,
  computeGreenGaussState,
  computeOdeSlopeState,
  computeOdeDampingState,
  computeComplexEulerState,
  computeFourierPdeState,
} from '../../lib/math/konkoor_visual_engine';

export interface LiveMetricRow {
  label: string;
  value: string;
  color: string;
}

export interface RenderedSceneOutput {
  svgBody: React.ReactNode;
  metrics: LiveMetricRow[];
  statusBadgeFa?: string;
  statusBadgeEn?: string;
}

function fmt(n: number, digits = 2): string {
  const clean = Math.abs(n) < 1e-6 ? 0 : n;
  return clean.toFixed(digits);
}

/**
 * Pure deterministic SVG renderers for all 16 Manim-style Konkoor Math scenes.
 * ViewBox coordinate system: 680 x 340 (16:8 cinema widescreen).
 */
export function renderKonkoorVisualScene(
  sceneId: KonkoorVisualSceneId,
  p1: number,
  p2: number,
  phase: number,
  isFa: boolean
): RenderedSceneOutput {
  switch (sceneId) {
    // ------------------------------------------------------------------
    // 01. DOT PRODUCT & ORTHOGONAL PROJECTION
    // ------------------------------------------------------------------
    case 'vec_dot_projection': {
      const st = computeDotProjectionState(p1, p2);
      const ox = 280;
      const oy = 228;
      const scale = 54;
      const ax = ox + st.magA * scale;
      const ay = oy;
      const bx = ox + st.bx * scale;
      const by = oy - st.by * scale;
      const projX = ox + st.projScalar * scale;
      const shadowColor =
        st.signState === 'zero' ? '#FBBF24' : st.signState === 'positive' ? '#34D399' : '#FB7185';
      const arcR = 44;
      const rad = (st.thetaDeg * Math.PI) / 180;
      const arcEndX = ox + arcR * Math.cos(rad);
      const arcEndY = oy - arcR * Math.sin(rad);
      const largeArc = st.thetaDeg > 180 ? 1 : 0;

      return {
        statusBadgeFa:
          st.signState === 'zero'
            ? 'تعامد کامل: a ⊥ b ⇔ a·b = 0'
            : st.signState === 'positive'
              ? 'زاویه تند: ضرب داخلی مثبت'
              : 'زاویه باز: ضرب داخلی منفی',
        statusBadgeEn:
          st.signState === 'zero'
            ? 'Perpendicular: a ⊥ b ⇔ a·b = 0'
            : st.signState === 'positive'
              ? 'Acute angle: positive dot product'
              : 'Obtuse angle: negative dot product',
        metrics: [
          { label: 'θ', value: `${Math.round(st.thetaDeg)}°`, color: '#FBBF24' },
          { label: 'a · b', value: fmt(st.dot, 2), color: shadowColor },
          { label: 'proj_a(b)', value: fmt(st.projScalar, 2), color: '#38BDF8' },
          { label: '|a|, |b|', value: `${fmt(st.magA, 1)}, ${fmt(st.magB, 1)}`, color: '#CBD5E1' },
        ],
        svgBody: (
          <>
            {/* Axes */}
            <line x1="65" y1={oy} x2="615" y2={oy} stroke="#334155" strokeWidth="1.4" markerEnd="url(#kmvArrAxis)" />
            <line x1={ox} y1="295" x2={ox} y2="38" stroke="#334155" strokeWidth="1.4" markerEnd="url(#kmvArrAxis)" />

            {/* Perpendicular drop line from tip of b to x-axis */}
            <line
              x1={bx}
              y1={by}
              x2={projX}
              y2={oy}
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="5 5"
            />
            {/* Right-angle marker at foot of perpendicular */}
            {Math.abs(by - oy) > 16 && (
              <rect
                x={projX >= ox ? projX - 9 : projX}
                y={oy - 9}
                width="9"
                height="9"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
            )}

            {/* Vector a (cyan) */}
            <line
              x1={ox}
              y1={oy}
              x2={ax}
              y2={ay}
              stroke="#38BDF8"
              strokeWidth="3.5"
              markerEnd="url(#kmvArrCyan)"
              filter="url(#kmvGlow)"
            />
            <text x={ax - 12} y={oy + 24} fill="#38BDF8" fontSize="14" fontWeight="700" fontFamily="monospace">
              a
            </text>

            {/* Glowing signed shadow projection on a */}
            <line
              x1={ox}
              y1={oy}
              x2={projX}
              y2={oy}
              stroke={shadowColor}
              strokeWidth="6.5"
              strokeLinecap="round"
              opacity="0.88"
              filter="url(#kmvGlow)"
            />
            <text
              x={(ox + projX) / 2}
              y={oy + 26}
              textAnchor="middle"
              fill={shadowColor}
              fontSize="12.5"
              fontWeight="700"
              fontFamily="monospace"
            >
              {Math.abs(st.projScalar) > 0.35 ? `proj = ${fmt(st.projScalar, 2)}` : 'proj ≈ 0'}
            </text>

            {/* Angle arc */}
            {st.thetaDeg > 2 && (
              <path
                d={`M ${ox + arcR} ${oy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcEndX} ${arcEndY}`}
                fill="none"
                stroke="#FBBF24"
                strokeWidth="2"
              />
            )}
            <text
              x={ox + (arcR + 18) * Math.cos(rad / 2)}
              y={oy - (arcR + 18) * Math.sin(rad / 2) + 4}
              textAnchor="middle"
              fill="#FBBF24"
              fontSize="13"
              fontWeight="700"
              fontFamily="monospace"
            >
              θ={Math.round(st.thetaDeg)}°
            </text>

            {/* Vector b (pink) */}
            <line
              x1={ox}
              y1={oy}
              x2={bx}
              y2={by}
              stroke="#F472B6"
              strokeWidth="3.5"
              markerEnd="url(#kmvArrPink)"
              filter="url(#kmvGlow)"
            />
            <text x={bx + (st.bx >= 0 ? 10 : -20)} y={by - 8} fill="#F472B6" fontSize="14" fontWeight="700" fontFamily="monospace">
              b
            </text>

            {/* Origin node */}
            <circle cx={ox} cy={oy} r="4.5" fill="#F8FAFC" />
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 02. 3D CROSS PRODUCT = PARALLELOGRAM AREA & NORMAL
    // ------------------------------------------------------------------
    case 'vec_cross_area': {
      const st = computeCrossAreaState(p1);
      const ox = 310;
      const oy = 232;
      const scale = 52;
      const yaw = p2;
      const O = project3D({ x: 0, y: 0, z: 0 }, ox, oy, scale, yaw);
      const A = project3D(st.a, ox, oy, scale, yaw);
      const B = project3D(st.b, ox, oy, scale, yaw);
      const AB = project3D({ x: st.a.x + st.b.x, y: st.a.y + st.b.y, z: 0 }, ox, oy, scale, yaw);
      // Scale cross vector visually so it fits cleanly
      const crossTip = project3D({ x: 0, y: 0, z: st.area * 0.42 }, ox, oy, scale, yaw);
      const xAxis = project3D({ x: 3.7, y: 0, z: 0 }, ox, oy, scale, yaw);
      const yAxis = project3D({ x: 0, y: 3.1, z: 0 }, ox, oy, scale, yaw);
      const zAxis = project3D({ x: 0, y: 0, z: 3.3 }, ox, oy, scale, yaw);

      return {
        statusBadgeFa:
          Math.abs(p1 - 90) <= 3
            ? 'حداکثر مساحت در زاویهٔ ۹۰° (sin 90° = 1)'
            : `مساحت متوازی‌الاضلاع = ${fmt(st.area, 2)} · مثلث = ${fmt(st.triangleArea, 2)}`,
        statusBadgeEn:
          Math.abs(p1 - 90) <= 3
            ? 'Maximum area at 90° (sin 90° = 1)'
            : `Parallelogram = ${fmt(st.area, 2)} · Triangle = ${fmt(st.triangleArea, 2)}`,
        metrics: [
          { label: '|a × b| (Area)', value: fmt(st.area, 2), color: '#FBBF24' },
          { label: 'Δ Triangle', value: fmt(st.triangleArea, 2), color: '#A78BFA' },
          { label: 'θ', value: `${Math.round(p1)}°`, color: '#38BDF8' },
          { label: '|a×b|²+(a·b)²', value: fmt(st.lagrangeLhs, 1), color: '#34D399' },
        ],
        svgBody: (
          <>
            {/* 3D coordinate axes */}
            <line x1={O.x} y1={O.y} x2={xAxis.x} y2={xAxis.y} stroke="#334155" strokeWidth="1.2" strokeDasharray="4 4" />
            <line x1={O.x} y1={O.y} x2={yAxis.x} y2={yAxis.y} stroke="#334155" strokeWidth="1.2" strokeDasharray="4 4" />
            <line x1={O.x} y1={O.y} x2={zAxis.x} y2={zAxis.y} stroke="#334155" strokeWidth="1.2" strokeDasharray="4 4" />
            <text x={zAxis.x + 8} y={zAxis.y + 4} fill="#64748B" fontSize="11" fontFamily="monospace">z</text>

            {/* Glowing Parallelogram (a, b) */}
            <polygon
              points={`${O.x},${O.y} ${A.x},${A.y} ${AB.x},${AB.y} ${B.x},${B.y}`}
              fill="#A78BFA"
              fillOpacity="0.24"
              stroke="#A78BFA"
              strokeWidth="1.8"
            />
            {/* Diagonal splitting into two equal triangles */}
            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="#E879F9" strokeWidth="1.3" strokeDasharray="4 4" opacity="0.7" />

            {/* Right-angle indicator at origin */}
            <circle cx={O.x} cy={O.y} r="4.5" fill="#F8FAFC" />

            {/* Vector a (cyan) & b (emerald) */}
            <line x1={O.x} y1={O.y} x2={A.x} y2={A.y} stroke="#38BDF8" strokeWidth="3.2" markerEnd="url(#kmvArrCyan)" filter="url(#kmvGlow)" />
            <line x1={O.x} y1={O.y} x2={B.x} y2={B.y} stroke="#34D399" strokeWidth="3.2" markerEnd="url(#kmvArrGreen)" filter="url(#kmvGlow)" />

            {/* Cross product normal vector (amber gold, standing vertically) */}
            <line
              x1={O.x}
              y1={O.y}
              x2={crossTip.x}
              y2={crossTip.y}
              stroke="#FBBF24"
              strokeWidth="4.2"
              markerEnd="url(#kmvArrGold)"
              filter="url(#kmvGlow)"
            />

            {/* Labels */}
            <text x={A.x + 8} y={A.y + 14} fill="#38BDF8" fontSize="13.5" fontWeight="700" fontFamily="monospace">a</text>
            <text x={B.x - 16} y={B.y + 12} fill="#34D399" fontSize="13.5" fontWeight="700" fontFamily="monospace">b</text>
            <text x={crossTip.x + 12} y={crossTip.y + 6} fill="#FBBF24" fontSize="14" fontWeight="800" fontFamily="monospace">
              a × b ({fmt(st.area, 2)})
            </text>
            <text
              x={(O.x + AB.x) / 2}
              y={(O.y + AB.y) / 2 + 4}
              textAnchor="middle"
              fill="#E9D5FF"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="monospace"
            >
              Area = {fmt(st.area, 2)}
            </text>
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 03. SCALAR TRIPLE PRODUCT: PARALLELEPIPED VOLUME & COPLANARITY
    // ------------------------------------------------------------------
    case 'vec_triple_box': {
      const st = computeTripleVolumeState(p1);
      const ox = 310;
      const oy = 250;
      const scale = 52;
      const yaw = p2;
      const add = (u: { x: number; y: number; z: number }, v: { x: number; y: number; z: number }) => ({
        x: u.x + v.x,
        y: u.y + v.y,
        z: u.z + v.z,
      });

      const P0 = project3D({ x: 0, y: 0, z: 0 }, ox, oy, scale, yaw);
      const Pa = project3D(st.a, ox, oy, scale, yaw);
      const Pb = project3D(st.b, ox, oy, scale, yaw);
      const Pab = project3D(add(st.a, st.b), ox, oy, scale, yaw);
      const Pc = project3D(st.c, ox, oy, scale, yaw);
      const Pac = project3D(add(st.a, st.c), ox, oy, scale, yaw);
      const Pbc = project3D(add(st.b, st.c), ox, oy, scale, yaw);
      const Pabc = project3D(add(add(st.a, st.b), st.c), ox, oy, scale, yaw);
      const Cfoot = project3D({ x: st.c.x, y: st.c.y, z: 0 }, ox, oy, scale, yaw);

      const boxColor = st.isCoplanar ? '#FB7185' : '#FBBF24';

      return {
        statusBadgeFa: st.isCoplanar
          ? 'حجم صفر شد! هر سه بردار هم‌صفحه (Coplanar) هستند'
          : `حجم متوازی‌السطوح V = ${fmt(st.volume, 2)} · چهاروجهی = ${fmt(st.tetraVolume, 2)}`,
        statusBadgeEn: st.isCoplanar
          ? 'Zero volume! All 3 vectors lie in one plane (Coplanar)'
          : `Box V = ${fmt(st.volume, 2)} · Tetrahedron = ${fmt(st.tetraVolume, 2)}`,
        metrics: [
          { label: 'h', value: fmt(st.heightH, 2), color: '#F472B6' },
          { label: 'V = |[a b c]|', value: fmt(st.volume, 2), color: boxColor },
          { label: 'V_tetra (1/6)', value: fmt(st.tetraVolume, 2), color: '#38BDF8' },
          { label: 'Base |a×b|', value: fmt(st.baseArea, 2), color: '#34D399' },
        ],
        svgBody: (
          <>
            {/* Base plane grid hint */}
            <polygon
              points={`${P0.x},${P0.y} ${Pa.x},${Pa.y} ${Pab.x},${Pab.y} ${Pb.x},${Pb.y}`}
              fill="#38BDF8"
              fillOpacity="0.16"
              stroke="#38BDF8"
              strokeWidth="1.5"
            />
            {/* Side & top faces of parallelepiped */}
            <polygon
              points={`${Pa.x},${Pa.y} ${Pab.x},${Pab.y} ${Pabc.x},${Pabc.y} ${Pac.x},${Pac.y}`}
              fill={boxColor}
              fillOpacity="0.12"
              stroke={boxColor}
              strokeWidth="1.2"
              strokeOpacity="0.7"
            />
            <polygon
              points={`${Pb.x},${Pb.y} ${Pab.x},${Pab.y} ${Pabc.x},${Pabc.y} ${Pbc.x},${Pbc.y}`}
              fill={boxColor}
              fillOpacity="0.10"
              stroke={boxColor}
              strokeWidth="1.2"
              strokeOpacity="0.65"
            />
            <polygon
              points={`${Pc.x},${Pc.y} ${Pac.x},${Pac.y} ${Pabc.x},${Pabc.y} ${Pbc.x},${Pbc.y}`}
              fill={boxColor}
              fillOpacity="0.18"
              stroke={boxColor}
              strokeWidth="1.6"
            />
            {/* Back edges */}
            <line x1={Pa.x} y1={Pa.y} x2={Pac.x} y2={Pac.y} stroke={boxColor} strokeWidth="1.2" strokeDasharray="4 4" opacity="0.7" />
            <line x1={Pb.x} y1={Pb.y} x2={Pbc.x} y2={Pbc.y} stroke={boxColor} strokeWidth="1.2" strokeDasharray="4 4" opacity="0.7" />

            {/* Height drop line h */}
            {st.heightH > 0.15 && (
              <>
                <line x1={Pc.x} y1={Pc.y} x2={Cfoot.x} y2={Cfoot.y} stroke="#E2E8F0" strokeWidth="1.8" strokeDasharray="4 4" />
                <text x={(Pc.x + Cfoot.x) / 2 - 26} y={(Pc.y + Cfoot.y) / 2} fill="#E2E8F0" fontSize="12" fontWeight="700" fontFamily="monospace">
                  h={fmt(st.heightH, 2)}
                </text>
              </>
            )}

            {/* Primary 3 vectors a, b, c */}
            <line x1={P0.x} y1={P0.y} x2={Pa.x} y2={Pa.y} stroke="#38BDF8" strokeWidth="3.2" markerEnd="url(#kmvArrCyan)" filter="url(#kmvGlow)" />
            <line x1={P0.x} y1={P0.y} x2={Pb.x} y2={Pb.y} stroke="#34D399" strokeWidth="3.2" markerEnd="url(#kmvArrGreen)" filter="url(#kmvGlow)" />
            <line x1={P0.x} y1={P0.y} x2={Pc.x} y2={Pc.y} stroke="#F472B6" strokeWidth="3.4" markerEnd="url(#kmvArrPink)" filter="url(#kmvGlow)" />

            <text x={Pa.x + 8} y={Pa.y + 14} fill="#38BDF8" fontSize="13.5" fontWeight="700" fontFamily="monospace">a</text>
            <text x={Pb.x - 16} y={Pb.y + 12} fill="#34D399" fontSize="13.5" fontWeight="700" fontFamily="monospace">b</text>
            <text x={Pc.x - 14} y={Pc.y - 8} fill="#F472B6" fontSize="13.5" fontWeight="700" fontFamily="monospace">c</text>
            <circle cx={P0.x} cy={P0.y} r="4.5" fill="#F8FAFC" />
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 04. PLANE EQUATION & POINT-TO-PLANE PERPENDICULAR DISTANCE
    // ------------------------------------------------------------------
    case 'vec_plane_distance': {
      const st = computePlaneDistanceState(p1);
      const ox = 290;
      const oy = 248;
      const scale = 46;
      const yaw = p2;
      const O = project3D({ x: 0, y: 0, z: 0 }, ox, oy, scale, yaw);
      const X3 = project3D({ x: 3, y: 0, z: 0 }, ox, oy, scale, yaw);
      const Y3 = project3D({ x: 0, y: 3, z: 0 }, ox, oy, scale, yaw);
      const Z3 = project3D({ x: 0, y: 0, z: 3 }, ox, oy, scale, yaw);
      const Xax = project3D({ x: 4.1, y: 0, z: 0 }, ox, oy, scale, yaw);
      const Yax = project3D({ x: 0, y: 3.9, z: 0 }, ox, oy, scale, yaw);
      const Zax = project3D({ x: 0, y: 0, z: 4.0 }, ox, oy, scale, yaw);
      const Foot = project3D(st.foot, ox, oy, scale, yaw);
      const Pt = project3D(st.point, ox, oy, scale, yaw);
      const NormTip = project3D(
        { x: st.foot.x + 0.85, y: st.foot.y + 0.85, z: st.foot.z + 0.85 },
        ox,
        oy,
        scale,
        yaw
      );

      return {
        statusBadgeFa: `صفحه x + y + z = 3 · فاصلهٔ عمودی D = ${fmt(st.exactD, 2)}`,
        statusBadgeEn: `Plane x + y + z = 3 · Perpendicular distance D = ${fmt(st.exactD, 2)}`,
        metrics: [
          { label: 'Plane', value: 'x + y + z = 3', color: '#F472B6' },
          { label: 'n = (1,1,1)', value: '|n| = √3', color: '#FBBF24' },
          { label: 'P(x,y,z)', value: `(${fmt(st.point.x, 1)}, ${fmt(st.point.y, 1)}, ${fmt(st.point.z, 1)})`, color: '#38BDF8' },
          { label: 'Distance D', value: fmt(st.exactD, 2), color: '#34D399' },
        ],
        svgBody: (
          <>
            {/* Coordinate axes */}
            <line x1={O.x} y1={O.y} x2={Xax.x} y2={Xax.y} stroke="#475569" strokeWidth="1.4" markerEnd="url(#kmvArrAxis)" />
            <line x1={O.x} y1={O.y} x2={Yax.x} y2={Yax.y} stroke="#475569" strokeWidth="1.4" markerEnd="url(#kmvArrAxis)" />
            <line x1={O.x} y1={O.y} x2={Zax.x} y2={Zax.y} stroke="#475569" strokeWidth="1.4" markerEnd="url(#kmvArrAxis)" />
            <text x={Xax.x + 8} y={Xax.y + 4} fill="#94A3B8" fontSize="11.5" fontFamily="monospace">x</text>
            <text x={Yax.x - 14} y={Yax.y + 4} fill="#94A3B8" fontSize="11.5" fontFamily="monospace">y</text>
            <text x={Zax.x + 8} y={Zax.y + 4} fill="#94A3B8" fontSize="11.5" fontFamily="monospace">z</text>

            {/* Triangular intercept slice of plane x + y + z = 3 */}
            <polygon
              points={`${X3.x},${X3.y} ${Y3.x},${Y3.y} ${Z3.x},${Z3.y}`}
              fill="#F472B6"
              fillOpacity="0.22"
              stroke="#F472B6"
              strokeWidth="2.2"
            />
            <text x={X3.x + 6} y={X3.y + 14} fill="#FDA4AF" fontSize="11" fontFamily="monospace">(3,0,0)</text>
            <text x={Y3.x - 42} y={Y3.y + 12} fill="#FDA4AF" fontSize="11" fontFamily="monospace">(0,3,0)</text>
            <text x={Z3.x - 42} y={Z3.y} fill="#FDA4AF" fontSize="11" fontFamily="monospace">(0,0,3)</text>

            {/* Normal vector n̂ */}
            <line x1={Foot.x} y1={Foot.y} x2={NormTip.x} y2={NormTip.y} stroke="#FBBF24" strokeWidth="3.2" markerEnd="url(#kmvArrGold)" />

            {/* Perpendicular drop line from P to plane foot */}
            <line x1={Foot.x} y1={Foot.y} x2={Pt.x} y2={Pt.y} stroke="#38BDF8" strokeWidth="3" strokeDasharray="6 4" filter="url(#kmvGlow)" />

            <circle cx={Foot.x} cy={Foot.y} r="4.5" fill="#FBBF24" />
            <circle cx={Pt.x} cy={Pt.y} r="6.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" filter="url(#kmvGlow)" />
            <text x={Pt.x + 10} y={Pt.y - 6} fill="#38BDF8" fontSize="13" fontWeight="800" fontFamily="monospace">
              P · D = {fmt(st.exactD, 2)}
            </text>
            <text x={NormTip.x + 8} y={NormTip.y + 14} fill="#FBBF24" fontSize="12" fontWeight="700" fontFamily="monospace">
              n̂
            </text>
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 05. CALCULUS I: SECANT-TO-TANGENT CONVERGENCE
    // ------------------------------------------------------------------
    case 'calc1_limit_tangent': {
      const st = computeSecantTangentState(p2, p1);
      const mapX = (x: number) => 270 + x * 92;
      const mapY = (y: number) => 272 - y * 48;

      const curvePts: string[] = [];
      for (let x = -2.3; x <= 2.9; x += 0.08) {
        curvePts.push(`${mapX(x).toFixed(1)},${mapY(st.f(x)).toFixed(1)}`);
      }
      // Tangent line segment around x0
      const tanX1 = st.x0 - 1.3;
      const tanX2 = st.x0 + 1.5;
      const tanY1 = st.y0 + st.tangentSlope * (tanX1 - st.x0);
      const tanY2 = st.y0 + st.tangentSlope * (tanX2 - st.x0);

      // Secant line extended slightly
      const secX1 = st.x0 - 0.5;
      const secX2 = st.x1 + 0.55;
      const secY1 = st.y0 + st.secantSlope * (secX1 - st.x0);
      const secY2 = st.y0 + st.secantSlope * (secX2 - st.x0);

      const Px = mapX(st.x0);
      const Py = mapY(st.y0);
      const Qx = mapX(st.x1);
      const Qy = mapY(st.y1);

      return {
        statusBadgeFa:
          st.dx < 0.16
            ? 'Δx → 0 · قاطع دقیقاً روی خط مماس قفل شد!'
            : `خطای تقریب شیب: ${fmt(st.error, 3)}`,
        statusBadgeEn:
          st.dx < 0.16
            ? 'Δx → 0 · Secant locked onto exact tangent!'
            : `Slope gap: ${fmt(st.error, 3)}`,
        metrics: [
          { label: 'Δx', value: fmt(st.dx, 2), color: '#FBBF24' },
          { label: 'Secant Δy/Δx', value: fmt(st.secantSlope, 3), color: '#F472B6' },
          { label: "Tangent f'(x₀)", value: fmt(st.tangentSlope, 3), color: '#34D399' },
          { label: 'Error', value: fmt(st.error, 3), color: '#38BDF8' },
        ],
        svgBody: (
          <>
            {/* Axes */}
            <line x1="50" y1="272" x2="620" y2="272" stroke="#334155" strokeWidth="1.4" markerEnd="url(#kmvArrAxis)" />
            <line x1="270" y1="305" x2="270" y2="32" stroke="#334155" strokeWidth="1.4" markerEnd="url(#kmvArrAxis)" />

            {/* Curve f(x) */}
            <polyline points={curvePts.join(' ')} fill="none" stroke="#38BDF8" strokeWidth="3.2" filter="url(#kmvGlow)" />

            {/* Right triangle (Δx, Δy) */}
            <polygon
              points={`${Px},${Py} ${Qx},${Py} ${Qx},${Qy}`}
              fill="#FBBF24"
              fillOpacity="0.14"
              stroke="#FBBF24"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />

            {/* Exact Tangent Line (emerald) */}
            <line
              x1={mapX(tanX1)}
              y1={mapY(tanY1)}
              x2={mapX(tanX2)}
              y2={mapY(tanY2)}
              stroke="#34D399"
              strokeWidth="2.8"
              filter="url(#kmvGlow)"
            />

            {/* Moving Secant Line (coral pink) */}
            <line
              x1={mapX(secX1)}
              y1={mapY(secY1)}
              x2={mapX(secX2)}
              y2={mapY(secY2)}
              stroke="#F472B6"
              strokeWidth="2.4"
              strokeDasharray="7 4"
            />

            {/* Points P and Q */}
            <circle cx={Px} cy={Py} r="6" fill="#34D399" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx={Qx} cy={Qy} r="6" fill="#F472B6" stroke="#FFFFFF" strokeWidth="2" />
            <text x={Px - 16} y={Py - 12} fill="#34D399" fontSize="12.5" fontWeight="700" fontFamily="monospace">P</text>
            <text x={Qx + 10} y={Qy - 10} fill="#F472B6" fontSize="12.5" fontWeight="700" fontFamily="monospace">Q</text>
            {Math.abs(Qx - Px) > 28 && (
              <text x={(Px + Qx) / 2} y={Py + 18} textAnchor="middle" fill="#FBBF24" fontSize="11.5" fontWeight="700" fontFamily="monospace">
                Δx = {fmt(st.dx, 2)}
              </text>
            )}
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 06. CALCULUS I: SYNCHRONIZED f(x), f'(x) & INFLECTION CURSOR
    // ------------------------------------------------------------------
    case 'calc1_extrema_inflection': {
      const st = computeExtremaDualState(p1, p2);
      const mapX = (x: number) => 340 + x * 108;
      const mapTopY = (y: number) => 112 - y * 44;
      const mapBotY = (y: number) => 255 - y * 24;

      const fPts: string[] = [];
      const dfPts: string[] = [];
      for (let x = -2.3; x <= 2.3; x += 0.06) {
        fPts.push(`${mapX(x).toFixed(1)},${mapTopY(st.f(x)).toFixed(1)}`);
        dfPts.push(`${mapX(x).toFixed(1)},${mapBotY(st.df(x)).toFixed(1)}`);
      }
      const cx = mapX(st.x);
      const cyTop = mapTopY(st.y);
      const cyBot = mapBotY(st.slope);

      const regimeLabelFa: Record<typeof st.regime, string> = {
        max: 'ماکسیمم نسبی: f′(−1)=0 و f″<0',
        min: 'مینیمم نسبی: f′(+1)=0 و f″>0',
        inflection: 'نقطهٔ عطف: f″(0)=0 (تغییر تقعر)',
        increasing: 'بازهٔ اکیداً صعودی (f′ > 0)',
        decreasing: 'بازهٔ اکیداً نزولی (f′ < 0)',
      };
      const regimeLabelEn: Record<typeof st.regime, string> = {
        max: 'Local Maximum: f′(−1)=0, f″<0',
        min: 'Local Minimum: f′(+1)=0, f″>0',
        inflection: 'Inflection Point: f″(0)=0',
        increasing: 'Strictly Increasing (f′ > 0)',
        decreasing: 'Strictly Decreasing (f′ < 0)',
      };
      const accent =
        st.regime === 'max' || st.regime === 'min'
          ? '#FBBF24'
          : st.regime === 'inflection'
            ? '#A78BFA'
            : st.slope >= 0
              ? '#34D399'
              : '#FB7185';

      // Tangent bar on top graph
      const tdx = 0.45;
      const tdy = st.slope * tdx;

      return {
        statusBadgeFa: regimeLabelFa[st.regime],
        statusBadgeEn: regimeLabelEn[st.regime],
        metrics: [
          { label: 'x', value: fmt(st.x, 2), color: '#E2E8F0' },
          { label: 'f(x)', value: fmt(st.y, 2), color: '#38BDF8' },
          { label: "f'(x)", value: fmt(st.slope, 2), color: accent },
          { label: "f''(x)", value: fmt(st.concavity, 2), color: '#A78BFA' },
        ],
        svgBody: (
          <>
            {/* Top Axis: f(x) */}
            <line x1="70" y1="112" x2="610" y2="112" stroke="#334155" strokeWidth="1.2" />
            <text x="82" y="48" fill="#38BDF8" fontSize="12" fontWeight="700" fontFamily="monospace">f(x) = a(x³/3 − x)</text>
            <polyline points={fPts.join(' ')} fill="none" stroke="#38BDF8" strokeWidth="3" filter="url(#kmvGlow)" />

            {/* Bottom Axis: f'(x) */}
            <line x1="70" y1="255" x2="610" y2="255" stroke="#334155" strokeWidth="1.2" />
            <text x="82" y="205" fill="#F472B6" fontSize="12" fontWeight="700" fontFamily="monospace">f′(x) = a(x² − 1)</text>
            <polyline points={dfPts.join(' ')} fill="none" stroke="#F472B6" strokeWidth="2.8" filter="url(#kmvGlow)" />

            {/* Critical landmarks at x = -1, 0, +1 */}
            {[-1, 0, 1].map((lx) => (
              <line
                key={lx}
                x1={mapX(lx)}
                y1="38"
                x2={mapX(lx)}
                y2="310"
                stroke="#475569"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
            ))}

            {/* Synchronized laser cursor */}
            <line x1={cx} y1="30" x2={cx} y2="315" stroke={accent} strokeWidth="2" strokeDasharray="5 3" />

            {/* Local tangent segment on f(x) */}
            <line
              x1={mapX(st.x - tdx)}
              y1={mapTopY(st.y - tdy)}
              x2={mapX(st.x + tdx)}
              y2={mapTopY(st.y + tdy)}
              stroke={accent}
              strokeWidth="2.8"
            />

            <circle cx={cx} cy={cyTop} r="6" fill={accent} stroke="#FFFFFF" strokeWidth="2" />
            <circle cx={cx} cy={cyBot} r="6" fill="#F472B6" stroke="#FFFFFF" strokeWidth="2" />

            <text x={mapX(-1)} y="328" textAnchor="middle" fill="#FBBF24" fontSize="11" fontFamily="monospace">x=-1 (Max)</text>
            <text x={mapX(0)} y="328" textAnchor="middle" fill="#A78BFA" fontSize="11" fontFamily="monospace">x=0 (Inflect)</text>
            <text x={mapX(1)} y="328" textAnchor="middle" fill="#FBBF24" fontSize="11" fontFamily="monospace">x=+1 (Min)</text>
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 07. CALCULUS I: RIEMANN SUM CONVERGING TO EXACT INTEGRAL
    // ------------------------------------------------------------------
    case 'calc1_riemann_ftc': {
      const st = computeRiemannFtcState(p1, p2);
      const ox = 84;
      const oy = 278;
      const sx = 152;
      const sy = 62;
      const mapX = (x: number) => ox + x * sx;
      const mapY = (y: number) => oy - y * sy;

      const curvePts: string[] = [];
      for (let x = 0; x <= 3.3; x += 0.05) {
        curvePts.push(`${mapX(x).toFixed(1)},${mapY(st.f(x)).toFixed(1)}`);
      }

      return {
        statusBadgeFa:
          st.relErrorPct < 0.25
            ? `همگرایی عالی با n=${st.count} · خطا فقط ${fmt(st.relErrorPct, 2)}٪`
            : `جمع ریمان میانی با ${st.count} مستطیل`,
        statusBadgeEn:
          st.relErrorPct < 0.25
            ? `Converged at n=${st.count} · Error ${fmt(st.relErrorPct, 2)}%`
            : `Midpoint Riemann sum (${st.count} bars)`,
        metrics: [
          { label: 'n', value: `${st.count}`, color: '#FBBF24' },
          { label: 'Σ f(xᵢ)Δx', value: fmt(st.approx, 4), color: '#34D399' },
          { label: 'Exact ∫f dx', value: fmt(st.exact, 4), color: '#38BDF8' },
          { label: 'Error %', value: `${fmt(st.relErrorPct, 2)}%`, color: '#F472B6' },
        ],
        svgBody: (
          <>
            <line x1="60" y1={oy} x2="625" y2={oy} stroke="#334155" strokeWidth="1.4" markerEnd="url(#kmvArrAxis)" />
            <line x1={ox} y1="305" x2={ox} y2="32" stroke="#334155" strokeWidth="1.4" markerEnd="url(#kmvArrAxis)" />

            {/* Riemann Rectangles */}
            {st.rects.map((r, idx) => {
              const rx = mapX(r.x);
              const rw = Math.max(2, r.width * sx - 1);
              const rh = r.height * sy;
              return (
                <rect
                  key={idx}
                  x={rx}
                  y={oy - rh}
                  width={rw}
                  height={rh}
                  fill="#34D399"
                  fillOpacity="0.24"
                  stroke="#34D399"
                  strokeWidth={st.count > 20 ? '0.8' : '1.4'}
                />
              );
            })}

            {/* Exact curve */}
            <polyline points={curvePts.join(' ')} fill="none" stroke="#38BDF8" strokeWidth="3.2" filter="url(#kmvGlow)" />

            {/* Moving upper limit b marker */}
            <line x1={mapX(st.b)} y1={oy} x2={mapX(st.b)} y2={mapY(st.f(st.b))} stroke="#FBBF24" strokeWidth="2.4" />
            <circle cx={mapX(st.b)} cy={mapY(st.f(st.b))} r="5.5" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="1.8" />
            <text x={mapX(st.b)} y={oy + 20} textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="700" fontFamily="monospace">
              b = {fmt(st.b, 2)}
            </text>
            <text x={ox} y={oy + 20} textAnchor="middle" fill="#94A3B8" fontSize="11.5" fontFamily="monospace">a = 0</text>
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 08. CALCULUS I: TAYLOR / MACLAURIN POLYNOMIAL HUGGING SIN(X)
    // ------------------------------------------------------------------
    case 'calc1_taylor_series': {
      const st = computeTaylorSeriesState(p1, p2);
      const ox = 340;
      const oy = 175;
      const sx = 64;
      const sy = 88;
      const mapX = (x: number) => ox + x * sx;
      const mapY = (y: number) => oy - y * sy;

      const sinPts: string[] = [];
      const taylorPts: string[] = [];
      for (let x = -4.2; x <= 4.2; x += 0.08) {
        sinPts.push(`${mapX(x).toFixed(1)},${mapY(Math.sin(x)).toFixed(1)}`);
        const tv = Math.max(-1.65, Math.min(1.65, st.evalTaylorSin(x)));
        taylorPts.push(`${mapX(x).toFixed(1)},${mapY(tv).toFixed(1)}`);
      }

      const px = mapX(st.probeX);
      const pyExact = mapY(st.exactVal);
      const pyApprox = mapY(Math.max(-1.65, Math.min(1.65, st.approxVal)));

      return {
        statusBadgeFa: `چندجمله‌ای تیلور درجهٔ ${st.highestDegree} · خطا در x=${fmt(st.probeX, 1)}: ${fmt(st.absError, 4)}`,
        statusBadgeEn: `Degree-${st.highestDegree} Maclaurin polynomial · Error at x=${fmt(st.probeX, 1)}: ${fmt(st.absError, 4)}`,
        metrics: [
          { label: 'Degree', value: `P_${st.highestDegree}(x)`, color: '#F472B6' },
          { label: 'sin(x)', value: fmt(st.exactVal, 4), color: '#38BDF8' },
          { label: 'Taylor P(x)', value: fmt(st.approxVal, 4), color: '#FBBF24' },
          { label: '|Error|', value: fmt(st.absError, 4), color: '#34D399' },
        ],
        svgBody: (
          <>
            <line x1="45" y1={oy} x2="635" y2={oy} stroke="#334155" strokeWidth="1.3" markerEnd="url(#kmvArrAxis)" />
            <line x1={ox} y1="315" x2={ox} y2="25" stroke="#334155" strokeWidth="1.3" markerEnd="url(#kmvArrAxis)" />

            {/* Exact sin(x) */}
            <polyline points={sinPts.join(' ')} fill="none" stroke="#38BDF8" strokeWidth="3.2" opacity="0.9" filter="url(#kmvGlow)" />

            {/* Taylor approximation */}
            <polyline points={taylorPts.join(' ')} fill="none" stroke="#F472B6" strokeWidth="3" strokeDasharray="7 4" filter="url(#kmvGlow)" />

            {/* Error vertical segment at probeX */}
            <line x1={px} y1={pyExact} x2={px} y2={pyApprox} stroke="#FBBF24" strokeWidth="2.4" />
            <circle cx={px} cy={pyExact} r="5.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.8" />
            <circle cx={px} cy={pyApprox} r="5.5" fill="#F472B6" stroke="#FFFFFF" strokeWidth="1.8" />

            <text x="80" y="54" fill="#38BDF8" fontSize="12.5" fontWeight="700" fontFamily="monospace">— sin(x)</text>
            <text x="80" y="76" fill="#F472B6" fontSize="12.5" fontWeight="700" fontFamily="monospace">--- P_{st.highestDegree}(x)</text>
            <text x={px} y={oy + 22} textAnchor="middle" fill="#FBBF24" fontSize="11.5" fontWeight="700" fontFamily="monospace">
              x = {fmt(st.probeX, 1)}
            </text>
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 09. CALCULUS II: GRADIENT ORTHOGONALITY & DIRECTIONAL DERIVATIVE
    // ------------------------------------------------------------------
    case 'calc2_gradient_directional': {
      const st = computeGradientDirectionalState(p1, p2);
      const cx = 310;
      const cy = 178;
      const scale = 72;
      const px = cx + st.px * scale;
      const py = cy - st.py * scale;
      const gradScale = 52;
      const gxEnd = px + (st.gx / (st.gradNorm || 1)) * gradScale * 1.15;
      const gyEnd = py - (st.gy / (st.gradNorm || 1)) * gradScale * 1.15;
      const uxEnd = px + st.ux * gradScale;
      const uyEnd = py - st.uy * gradScale;

      const slopeColor = st.isTangent ? '#FBBF24' : st.dirDeriv > 0 ? '#34D399' : '#FB7185';

      return {
        statusBadgeFa: st.isTangent
          ? 'حرکت مماس بر خط تراز (φ=90°) ⇒ مشتق جهتی صفر!'
          : st.dirDeriv > 0
            ? `صعود به سمت قله · D_u f = +${fmt(st.dirDeriv, 2)}`
            : `نزول به سمت دره · D_u f = ${fmt(st.dirDeriv, 2)}`,
        statusBadgeEn: st.isTangent
          ? 'Moving along level contour (φ=90°) ⇒ zero directional rate!'
          : `Directional derivative D_u f = ${fmt(st.dirDeriv, 2)}`,
        metrics: [
          { label: '|∇f| (Max)', value: fmt(st.gradNorm, 2), color: '#FBBF24' },
          { label: 'φ', value: `${Math.round(st.phiDeg)}°`, color: '#38BDF8' },
          { label: 'D_u f', value: fmt(st.dirDeriv, 2), color: slopeColor },
          { label: 'cos φ', value: fmt(Math.cos((st.phiDeg * Math.PI) / 180), 2), color: '#CBD5E1' },
        ],
        svgBody: (
          <>
            {/* Topographic level contours */}
            {[0.5, 0.9, 1.3, 1.7, 2.1].map((r, idx) => (
              <ellipse
                key={r}
                cx={cx}
                cy={cy}
                rx={r * scale}
                ry={(r / Math.sqrt(1.4)) * scale}
                fill="#38BDF8"
                fillOpacity={0.04 + (4 - idx) * 0.025}
                stroke="#38BDF8"
                strokeOpacity={0.35 + (4 - idx) * 0.1}
                strokeWidth="1.5"
              />
            ))}
            <circle cx={cx} cy={cy} r="4" fill="#38BDF8" />
            <text x={cx + 8} y={cy + 4} fill="#93C5FD" fontSize="11" fontFamily="monospace">Peak</text>

            {/* Fixed Gradient vector ∇f (amber gold, perpendicular to contour) */}
            <line x1={px} y1={py} x2={gxEnd} y2={gyEnd} stroke="#FBBF24" strokeWidth="3.6" markerEnd="url(#kmvArrGold)" filter="url(#kmvGlow)" />
            <text x={gxEnd - 22} y={gyEnd - 8} fill="#FBBF24" fontSize="13.5" fontWeight="800" fontFamily="monospace">∇f</text>

            {/* Rotating unit direction vector û */}
            <line x1={px} y1={py} x2={uxEnd} y2={uyEnd} stroke={slopeColor} strokeWidth="3.2" markerEnd="url(#kmvArrCyan)" filter="url(#kmvGlow)" />
            <text x={uxEnd + 8} y={uyEnd + 4} fill={slopeColor} fontSize="13" fontWeight="800" fontFamily="monospace">û</text>

            {/* Live side gauge for D_u f */}
            <rect x="556" y="62" width="18" height="216" rx="9" fill="#0F172A" stroke="#334155" strokeWidth="1.4" />
            <line x1="550" y1="170" x2="580" y2="170" stroke="#64748B" strokeWidth="1.3" />
            <rect
              x="559"
              y={st.dirDeriv >= 0 ? 170 - (Math.abs(st.dirDeriv) / (st.gradNorm || 1)) * 96 : 170}
              width="12"
              height={(Math.abs(st.dirDeriv) / (st.gradNorm || 1)) * 96}
              rx="6"
              fill={slopeColor}
            />
            <text x="565" y="48" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="monospace">+|∇f|</text>
            <text x="565" y="294" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="monospace">-|∇f|</text>

            <circle cx={px} cy={py} r="5.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 10. CALCULUS II: LAGRANGE MULTIPLIERS (∇f = λ∇g TANGENCY)
    // ------------------------------------------------------------------
    case 'calc2_lagrange_extrema': {
      const st = computeLagrangeState(p1, p2);
      const cx = 330;
      const cy = 175;
      const scale = 56;
      const px = cx + st.x * scale;
      const py = cy - st.y * scale;
      // Tangent objective line f(x,y) = fVal passing through (px, py)
      const dirX = -st.gradFy;
      const dirY = st.gradFx;
      const L = 165;

      const fxEnd = px + st.gradFx * 56;
      const fyEnd = py - st.gradFy * 56;
      const gNorm = Math.hypot(st.gradGx, st.gradGy) || 1;
      const gxEnd = px + (st.gradGx / gNorm) * 68;
      const gyEnd = py - (st.gradGy / gNorm) * 68;

      const lockedColor = st.isOptimal ? '#34D399' : st.isMinimum ? '#FB7185' : '#38BDF8';

      return {
        statusBadgeFa: st.isOptimal
          ? 'نقطهٔ بیشینه قفل شد! ∇f و ∇g دقیقاً هم‌راستا شدند (λ > 0)'
          : st.isMinimum
            ? 'نقطهٔ کمینه قفل شد! ∇f و ∇g هم‌خط و خلاف جهت (λ < 0)'
            : 'خط تراز هنوز دایرهٔ قید را قطع می‌کند — نقطه را بچرخان!',
        statusBadgeEn: st.isOptimal
          ? 'Maximum locked! ∇f and ∇g are collinear (λ > 0)'
          : st.isMinimum
            ? 'Minimum locked! ∇f and ∇g are antiparallel (λ < 0)'
            : 'Level line still crosses the constraint — slide α to tangency!',
        metrics: [
          { label: 'f(x, y)', value: fmt(st.fVal, 2), color: lockedColor },
          { label: 'Max f', value: fmt(st.maxVal, 2), color: '#34D399' },
          { label: '|∇f × ∇g|', value: fmt(st.collinearError, 2), color: st.collinearError < 0.08 ? '#34D399' : '#FBBF24' },
          { label: 'α', value: `${Math.round(p1)}°`, color: '#CBD5E1' },
        ],
        svgBody: (
          <>
            <line x1="80" y1={cy} x2="580" y2={cy} stroke="#334155" strokeWidth="1.2" />
            <line x1={cx} y1="320" x2={cx} y2="30" stroke="#334155" strokeWidth="1.2" />

            {/* Constraint circle g(x,y) = x^2 + y^2 = R^2 */}
            <circle cx={cx} cy={cy} r={st.R * scale} fill="#F472B6" fillOpacity="0.08" stroke="#F472B6" strokeWidth="2.8" />
            <text x={cx - st.R * scale - 16} y={cy - 10} textAnchor="end" fill="#F472B6" fontSize="11.5" fontFamily="monospace">
              g(x,y)=R²
            </text>

            {/* Current level line of f(x,y) */}
            <line
              x1={px - dirX * L}
              y1={py + dirY * L}
              x2={px + dirX * L}
              y2={py - dirY * L}
              stroke={lockedColor}
              strokeWidth="2.6"
              strokeDasharray={st.isOptimal || st.isMinimum ? undefined : '6 4'}
              filter="url(#kmvGlow)"
            />

            {/* Vector ∇g (pink) */}
            <line x1={px} y1={py} x2={gxEnd} y2={gyEnd} stroke="#F472B6" strokeWidth="3.2" markerEnd="url(#kmvArrPink)" />
            <text x={gxEnd + 8} y={gyEnd + 4} fill="#F472B6" fontSize="13" fontWeight="800" fontFamily="monospace">∇g</text>

            {/* Vector ∇f (cyan/emerald) */}
            <line x1={px} y1={py} x2={fxEnd} y2={fyEnd} stroke="#38BDF8" strokeWidth="3.2" markerEnd="url(#kmvArrCyan)" filter="url(#kmvGlow)" />
            <text x={fxEnd - 18} y={fyEnd - 8} fill="#38BDF8" fontSize="13" fontWeight="800" fontFamily="monospace">∇f</text>

            <circle cx={px} cy={py} r="6.5" fill={lockedColor} stroke="#FFFFFF" strokeWidth="2" />
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 11. CALCULUS II: JACOBIAN POLAR MORPH (dx dy = r dr dθ)
    // ------------------------------------------------------------------
    case 'calc2_jacobian_polar': {
      const st = computeJacobianPolarState(p1, p2);
      const stepsR = 4;
      const stepsT = 5;
      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

      const mapPoint = (r: number, theta: number) => {
        // Rectangular (r, theta) on left -> Polar (r cos θ, r sin θ) on right as t: 0 -> 1
        const rx = 165 + (r - 0.6) * 72;
        const ry = 258 - (theta - 0.25) * 145;
        const px = 310 + r * Math.cos(theta) * 95;
        const py = 278 - r * Math.sin(theta) * 95;
        return { x: lerp(rx, px, st.t), y: lerp(ry, py, st.t) };
      };

      const cellPolys: React.ReactNode[] = [];
      for (let i = 0; i < stepsR; i++) {
        const ra = st.r0 + (i / stepsR) * (st.r1 - st.r0);
        const rb = st.r0 + ((i + 1) / stepsR) * (st.r1 - st.r0);
        for (let j = 0; j < stepsT; j++) {
          const ta = st.theta0 + (j / stepsT) * (st.theta1 - st.theta0);
          const tb = st.theta0 + ((j + 1) / stepsT) * (st.theta1 - st.theta0);
          const p00 = mapPoint(ra, ta);
          const p10 = mapPoint(rb, ta);
          const p11 = mapPoint(rb, tb);
          const p01 = mapPoint(ra, tb);
          const isOuter = i === stepsR - 1;
          cellPolys.push(
            <polygon
              key={`${i}-${j}`}
              points={`${p00.x.toFixed(1)},${p00.y.toFixed(1)} ${p10.x.toFixed(1)},${p10.y.toFixed(1)} ${p11.x.toFixed(1)},${p11.y.toFixed(1)} ${p01.x.toFixed(1)},${p01.y.toFixed(1)}`}
              fill={isOuter ? '#FBBF24' : '#38BDF8'}
              fillOpacity={0.14 + (i / stepsR) * 0.22}
              stroke={isOuter ? '#FBBF24' : '#38BDF8'}
              strokeWidth="1.4"
            />
          );
        }
      }

      return {
        statusBadgeFa:
          st.t > 0.75
            ? `کمان بیرونی کشیده‌تر شد! مساحت دقیقاً r̄=${fmt(st.jacobianAtMid, 2)} برابر شد`
            : 'در حال نگاشت مستطیل (r, θ) به قطاع قطبی (x, y)…',
        statusBadgeEn:
          st.t > 0.75
            ? `Outer arcs stretch! Area scales by |det J| = r̄ = ${fmt(st.jacobianAtMid, 2)}`
            : 'Morphing rectangular (r, θ) grid into polar (x, y) sector…',
        metrics: [
          { label: 'dr·dθ (Rect)', value: fmt(st.rectArea, 2), color: '#94A3B8' },
          { label: '|det J| = r̄', value: fmt(st.jacobianAtMid, 2), color: '#FBBF24' },
          { label: '∬ r dr dθ', value: fmt(st.polarArea, 2), color: '#38BDF8' },
          { label: 'Morph t', value: `${Math.round(st.t * 100)}%`, color: '#34D399' },
        ],
        svgBody: (
          <>
            <line x1="80" y1="278" x2="620" y2="278" stroke="#334155" strokeWidth="1.3" markerEnd="url(#kmvArrAxis)" />
            <line x1="310" y1="305" x2="310" y2="34" stroke="#334155" strokeWidth="1.3" markerEnd="url(#kmvArrAxis)" />
            {cellPolys}
            <circle cx="310" cy="278" r="4.5" fill="#F8FAFC" />
            <text x="115" y="54" fill="#94A3B8" fontSize="11.5" fontFamily="monospace">
              {st.t < 0.5 ? '(r, θ) space · dA = dr dθ' : '(x, y) space · dA = r dr dθ'}
            </text>
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 12. CALCULUS II: GREEN'S THEOREM (INTERIOR CURL = BOUNDARY LOOP)
    // ------------------------------------------------------------------
    case 'calc2_green_gauss': {
      const st = computeGreenGaussState(p1, p2);
      const left = 215;
      const top = 66;
      const size = 216;
      const cell = size / st.cells;
      const dir = st.omega >= 0 ? 1 : -1;
      const spinAngle = (phase * 140 * dir) % 360;
      const loopColor = st.omega === 0 ? '#94A3B8' : st.omega > 0 ? '#34D399' : '#FB7185';

      return {
        statusBadgeFa:
          Math.abs(st.omega) < 0.05
            ? 'کرل صفر (میدان پایستار) ⇒ انتگرال روی کل مرز بسته = ۰'
            : `جمع ${st.cells * st.cells} چرخش درونی = گردش مرزی ${fmt(st.circulation, 1)}`,
        statusBadgeEn:
          Math.abs(st.omega) < 0.05
            ? 'Zero curl (conservative field) ⇒ closed boundary integral = 0'
            : `Sum of ${st.cells * st.cells} interior curls = boundary circulation ${fmt(st.circulation, 1)}`,
        metrics: [
          { label: 'Curl (Qₓ−Pᵧ)', value: fmt(st.curl, 2), color: loopColor },
          { label: 'Area(D)', value: fmt(st.area, 1), color: '#38BDF8' },
          { label: '∮ F · dr', value: fmt(st.circulation, 2), color: '#FBBF24' },
          { label: 'Cells', value: `${st.cells}×${st.cells}`, color: '#CBD5E1' },
        ],
        svgBody: (
          <>
            {/* Domain D interior micro-vortices */}
            {Array.from({ length: st.cells }).map((_, ix) =>
              Array.from({ length: st.cells }).map((__, iy) => {
                const x = left + ix * cell;
                const y = top + iy * cell;
                const mx = x + cell / 2;
                const my = y + cell / 2;
                const r = cell * 0.28;
                return (
                  <g key={`${ix}-${iy}`}>
                    <rect
                      x={x}
                      y={y}
                      width={cell}
                      height={cell}
                      fill={loopColor}
                      fillOpacity="0.08"
                      stroke="#334155"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                    {Math.abs(st.omega) >= 0.05 && (
                      <g transform={`translate(${mx},${my}) rotate(${spinAngle})`}>
                        <path
                          d={`M ${r} 0 A ${r} ${r} 0 1 ${dir > 0 ? 0 : 1} ${-r * 0.6} ${dir > 0 ? -r * 0.8 : r * 0.8}`}
                          fill="none"
                          stroke={loopColor}
                          strokeWidth="2"
                          opacity="0.85"
                        />
                        <circle cx={r} cy="0" r="2.6" fill={loopColor} />
                      </g>
                    )}
                  </g>
                );
              })
            )}

            {/* Outer boundary C (surviving circulation) */}
            <rect
              x={left}
              y={top}
              width={size}
              height={size}
              fill="none"
              stroke="#FBBF24"
              strokeWidth="3.5"
              filter="url(#kmvGlow)"
            />

            {/* Boundary direction arrows */}
            {Math.abs(st.omega) >= 0.05 && (
              <>
                <line
                  x1={left + size * 0.35}
                  y1={top + size}
                  x2={left + size * (dir > 0 ? 0.65 : 0.05)}
                  y2={top + size}
                  stroke="#FBBF24"
                  strokeWidth="3.6"
                  markerEnd="url(#kmvArrGold)"
                />
                <line
                  x1={left + size}
                  y1={top + size * 0.65}
                  x2={left + size}
                  y2={top + size * (dir > 0 ? 0.35 : 0.95)}
                  stroke="#FBBF24"
                  strokeWidth="3.6"
                  markerEnd="url(#kmvArrGold)"
                />
                <line
                  x1={left + size * 0.65}
                  y1={top}
                  x2={left + size * (dir > 0 ? 0.35 : 0.95)}
                  y2={top}
                  stroke="#FBBF24"
                  strokeWidth="3.6"
                  markerEnd="url(#kmvArrGold)"
                />
              </>
            )}

            <text x={left + size + 16} y={top + 28} fill="#FBBF24" fontSize="13" fontWeight="800" fontFamily="monospace">
              ∂D (C)
            </text>
            <text x={left - 16} y={top + size / 2} textAnchor="end" fill={loopColor} fontSize="11.5" fontWeight="700">
              {isFa ? 'مرزهای داخلی خنثی می‌شوند' : 'Interior edges cancel'}
            </text>
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 13. ODE: 1ST-ORDER SLOPE FIELD & EQUILIBRIUM TRAJECTORY
    // ------------------------------------------------------------------
    case 'ode_slope_field': {
      const st = computeOdeSlopeState(p1, p2);
      const mapX = (x: number) => 85 + x * 108;
      const mapY = (y: number) => 250 - y * 42;

      const ticks: React.ReactNode[] = [];
      for (let gx = 0.2; gx <= 4.6; gx += 0.45) {
        for (let gy = -1.2; gy <= 4.4; gy += 0.7) {
          const slope = st.evalSlope(gy);
          const ang = Math.atan(slope * (42 / 108));
          const len = 11;
          const x = mapX(gx);
          const y = mapY(gy);
          ticks.push(
            <line
              key={`${gx.toFixed(1)}-${gy.toFixed(1)}`}
              x1={x - len * Math.cos(ang)}
              y1={y + len * Math.sin(ang)}
              x2={x + len * Math.cos(ang)}
              y2={y - len * Math.sin(ang)}
              stroke="#475569"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          );
        }
      }

      const curvePts: string[] = [];
      for (let x = 0; x <= 4.6; x += 0.08) {
        curvePts.push(`${mapX(x).toFixed(1)},${mapY(st.evalY(x)).toFixed(1)}`);
      }
      const probeX = (phase * 4.5) % 4.5;
      const probeY = st.evalY(probeX);

      return {
        statusBadgeFa: `تعادل ماندگار y∞ = 1.60 · همگرایی نمایی با e^(−${fmt(st.k, 1)}x)`,
        statusBadgeEn: `Steady equilibrium y∞ = 1.60 · decays as exp(−${fmt(st.k, 1)}x)`,
        metrics: [
          { label: 'y(0)', value: fmt(st.y0, 2), color: '#F472B6' },
          { label: 'y∞ = q/k', value: fmt(st.yInf, 2), color: '#FBBF24' },
          { label: 'k', value: fmt(st.k, 2), color: '#38BDF8' },
          { label: 'y(4.5)', value: fmt(st.yAtEnd, 2), color: '#34D399' },
        ],
        svgBody: (
          <>
            <line x1="65" y1={mapY(0)} x2="620" y2={mapY(0)} stroke="#334155" strokeWidth="1.3" markerEnd="url(#kmvArrAxis)" />
            <line x1={mapX(0)} y1="312" x2={mapX(0)} y2="30" stroke="#334155" strokeWidth="1.3" markerEnd="url(#kmvArrAxis)" />
            {ticks}

            {/* Equilibrium horizontal asymptote */}
            <line x1={mapX(0)} y1={mapY(st.yInf)} x2="615" y2={mapY(st.yInf)} stroke="#FBBF24" strokeWidth="2" strokeDasharray="7 5" />
            <text x="610" y={mapY(st.yInf) - 8} textAnchor="end" fill="#FBBF24" fontSize="11.5" fontWeight="700" fontFamily="monospace">
              y∞ = 1.60
            </text>

            {/* Exact solution curve */}
            <polyline points={curvePts.join(' ')} fill="none" stroke="#38BDF8" strokeWidth="3.4" filter="url(#kmvGlow)" />
            <circle cx={mapX(0)} cy={mapY(st.y0)} r="6" fill="#F472B6" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx={mapX(probeX)} cy={mapY(probeY)} r="5.5" fill="#34D399" stroke="#FFFFFF" strokeWidth="1.8" filter="url(#kmvGlow)" />
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 14. ODE: 2ND-ORDER DAMPING REGIMES + COMPLEX s-PLANE ROOTS
    // ------------------------------------------------------------------
    case 'ode_damping_modes': {
      const st = computeOdeDampingState(p1, p2);
      // Left panel: Complex s-plane (cx=175, cy=175)
      const sCx = 195;
      const sCy = 176;
      const sScale = 30;

      // Right panel: Time response u(t) for t in [0, 6]
      const tOx = 278;
      const tCy = 176;
      const tSx = 58;
      const tSy = 102;

      const uPts: string[] = [];
      const envTop: string[] = [];
      const envBot: string[] = [];
      for (let t = 0; t <= 6.0; t += 0.06) {
        const x = tOx + t * tSx;
        uPts.push(`${x.toFixed(1)},${(tCy - st.evalU(t) * tSy).toFixed(1)}`);
        const e = st.envelope(t) * tSy;
        envTop.push(`${x.toFixed(1)},${(tCy - e).toFixed(1)}`);
        envBot.push(`${x.toFixed(1)},${(tCy + e).toFixed(1)}`);
      }

      const regimeColor =
        st.regime === 'underdamped' ? '#38BDF8' : st.regime === 'critical' ? '#34D399' : '#F472B6';
      const regimeFa =
        st.regime === 'underdamped'
          ? 'میرایی زیربحرانی (ζ < 1): دو ریشهٔ مختلط مزدوج ← نوسان میرا'
          : st.regime === 'critical'
            ? 'میرایی بحرانی (ζ = 1): ریشهٔ مضاعف حقیقی ← سریع‌ترین بازگشت بدون نوسان'
            : 'میرایی فوق‌بحرانی (ζ > 1): دو ریشهٔ حقیقی متمایز ← بازگشت کند بدون نوسان';
      const regimeEn =
        st.regime === 'underdamped'
          ? 'Underdamped (ζ < 1): complex conjugate roots → decaying oscillation'
          : st.regime === 'critical'
            ? 'Critically Damped (ζ = 1): repeated real root → fastest non-oscillating return'
            : 'Overdamped (ζ > 1): two distinct real roots → sluggish decay';

      return {
        statusBadgeFa: regimeFa,
        statusBadgeEn: regimeEn,
        metrics: [
          { label: 'ζ', value: fmt(st.zeta, 2), color: regimeColor },
          { label: 'ωₙ', value: `${fmt(st.omegaN, 1)} rad/s`, color: '#FBBF24' },
          {
            label: 'Roots r₁,₂',
            value:
              st.regime === 'underdamped'
                ? `${fmt(st.roots[0].re, 2)} ± ${fmt(Math.abs(st.roots[0].im), 2)}i`
                : `${fmt(st.roots[0].re, 2)}, ${fmt(st.roots[1].re, 2)}`,
            color: '#F472B6',
          },
          { label: 'Regime', value: st.regime, color: regimeColor },
        ],
        svgBody: (
          <>
            {/* Left panel: Complex s-plane */}
            <rect x="24" y="42" width="212" height="264" rx="14" fill="#0B1626" stroke="#1E293B" strokeWidth="1.4" />
            <text x="130" y="64" textAnchor="middle" fill="#94A3B8" fontSize="11.5" fontWeight="700" fontFamily="monospace">
              Complex s-Plane
            </text>
            <line x1="38" y1={sCy} x2="224" y2={sCy} stroke="#334155" strokeWidth="1.3" />
            <line x1={sCx} y1="74" x2={sCx} y2="292" stroke="#334155" strokeWidth="1.3" />
            <circle cx={sCx} cy={sCy} r={st.omegaN * sScale} fill="none" stroke="#334155" strokeDasharray="4 4" strokeWidth="1.2" />

            {st.roots.map((rt, idx) => {
              const rx = Math.max(40, Math.min(218, sCx + rt.re * sScale));
              const ry = Math.max(80, Math.min(286, sCy - rt.im * sScale));
              return (
                <g key={idx}>
                  <line x1={rx - 6} y1={ry - 6} x2={rx + 6} y2={ry + 6} stroke={regimeColor} strokeWidth="2.8" />
                  <line x1={rx - 6} y1={ry + 6} x2={rx + 6} y2={ry - 6} stroke={regimeColor} strokeWidth="2.8" />
                </g>
              );
            })}

            {/* Right panel: Time response u(t) */}
            <line x1={tOx} y1={tCy} x2="646" y2={tCy} stroke="#334155" strokeWidth="1.3" markerEnd="url(#kmvArrAxis)" />
            <line x1={tOx} y1="296" x2={tOx} y2="48" stroke="#334155" strokeWidth="1.3" markerEnd="url(#kmvArrAxis)" />
            {st.regime === 'underdamped' && (
              <>
                <polyline points={envTop.join(' ')} fill="none" stroke="#FBBF24" strokeWidth="1.4" strokeDasharray="5 4" opacity="0.7" />
                <polyline points={envBot.join(' ')} fill="none" stroke="#FBBF24" strokeWidth="1.4" strokeDasharray="5 4" opacity="0.7" />
              </>
            )}
            <polyline points={uPts.join(' ')} fill="none" stroke={regimeColor} strokeWidth="3.2" filter="url(#kmvGlow)" />
            <text x="642" y={tCy + 20} textAnchor="end" fill="#94A3B8" fontSize="11.5" fontFamily="monospace">t (s)</text>
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 15. ENGINEERING MATH: EULER PHASOR & CAUCHY RESIDUE CONTOUR TRAP
    // ------------------------------------------------------------------
    case 'eng_complex_euler': {
      const st = computeComplexEulerState(p1, p2);
      const cx = 290;
      const cy = 180;
      const scale = 68;
      const rad = (st.thetaDeg * Math.PI) / 180;
      const zx = cx + st.contourR * Math.cos(rad) * scale;
      const zy = cy - st.contourR * Math.sin(rad) * scale;

      const p1x = cx + st.pole1.x * scale;
      const p2x = cx + st.pole2.x * scale;
      const contourColor = st.sumRes !== 0 ? '#34D399' : '#38BDF8';

      return {
        statusBadgeFa:
          !st.pole1.inside
            ? 'هیچ قطبی داخل مسیر C نیست ⇒ انتگرال دقیقاً ۰ (قضیه کوشی)'
            : st.pole1.inside && !st.pole2.inside
              ? 'قطب z₁=1.1 وارد مسیر شد! ⇒ انتگرال = 2πi·(−1) = −2πi'
              : 'هر دو قطب داخل مسیرند! مجموع مانده‌ها −1+1 = 0 ⇒ انتگرال = 0!',
        statusBadgeEn:
          !st.pole1.inside
            ? 'No pole inside C ⇒ integral is 0 (Cauchy’s Theorem)'
            : st.pole1.inside && !st.pole2.inside
              ? 'Pole z₁=1.1 enclosed! ⇒ integral jumps to −2πi'
              : 'Both poles enclosed! Residues cancel (−1 + 1 = 0) ⇒ integral = 0!',
        metrics: [
          { label: 'Radius R', value: fmt(st.contourR, 2), color: contourColor },
          { label: 'Σ Res inside', value: fmt(st.sumRes, 1), color: '#FBBF24' },
          { label: '∮ f(z) dz', value: st.sumRes === 0 ? '0' : `${fmt(st.imagCoeff, 2)} i`, color: '#34D399' },
          { label: 'e^(iθ)', value: `${fmt(st.re, 2)} + ${fmt(st.im, 2)}i`, color: '#F472B6' },
        ],
        svgBody: (
          <>
            <line x1="65" y1={cy} x2="620" y2={cy} stroke="#334155" strokeWidth="1.3" markerEnd="url(#kmvArrAxis)" />
            <line x1={cx} y1="312" x2={cx} y2="30" stroke="#334155" strokeWidth="1.3" markerEnd="url(#kmvArrAxis)" />
            <text x="612" y={cy - 10} textAnchor="end" fill="#94A3B8" fontSize="11.5" fontFamily="monospace">Re(z)</text>
            <text x={cx + 10} y="44" fill="#94A3B8" fontSize="11.5" fontFamily="monospace">Im(z)</text>

            {/* Integration Contour Circle |z| = R */}
            <circle
              cx={cx}
              cy={cy}
              r={st.contourR * scale}
              fill={contourColor}
              fillOpacity="0.11"
              stroke={contourColor}
              strokeWidth="2.8"
              filter="url(#kmvGlow)"
            />

            {/* Rotating Euler Phasor */}
            <line x1={cx} y1={cy} x2={zx} y2={zy} stroke="#F472B6" strokeWidth="2.6" markerEnd="url(#kmvArrPink)" />
            <line x1={zx} y1={zy} x2={zx} y2={cy} stroke="#F472B6" strokeWidth="1.3" strokeDasharray="4 4" opacity="0.7" />
            <circle cx={zx} cy={zy} r="5.5" fill="#F472B6" stroke="#FFFFFF" strokeWidth="1.8" />

            {/* Pole 1 at z = 1.1 */}
            <g transform={`translate(${p1x}, ${cy})`}>
              <circle r="11" fill={st.pole1.inside ? '#FBBF24' : '#475569'} fillOpacity="0.22" />
              <line x1="-6" y1="-6" x2="6" y2="6" stroke={st.pole1.inside ? '#FBBF24' : '#94A3B8'} strokeWidth="2.8" />
              <line x1="-6" y1="6" x2="6" y2="-6" stroke={st.pole1.inside ? '#FBBF24' : '#94A3B8'} strokeWidth="2.8" />
              <text y="24" textAnchor="middle" fill={st.pole1.inside ? '#FBBF24' : '#94A3B8'} fontSize="11" fontWeight="700" fontFamily="monospace">
                z₁=1.1 (Res=-1)
              </text>
            </g>

            {/* Pole 2 at z = 2.1 */}
            <g transform={`translate(${p2x}, ${cy})`}>
              <circle r="11" fill={st.pole2.inside ? '#FBBF24' : '#475569'} fillOpacity="0.22" />
              <line x1="-6" y1="-6" x2="6" y2="6" stroke={st.pole2.inside ? '#FBBF24' : '#94A3B8'} strokeWidth="2.8" />
              <line x1="-6" y1="6" x2="6" y2="-6" stroke={st.pole2.inside ? '#FBBF24' : '#94A3B8'} strokeWidth="2.8" />
              <text y="-16" textAnchor="middle" fill={st.pole2.inside ? '#FBBF24' : '#94A3B8'} fontSize="11" fontWeight="700" fontFamily="monospace">
                z₂=2.1 (Res=+1)
              </text>
            </g>
          </>
        ),
      };
    }

    // ------------------------------------------------------------------
    // 16. ENGINEERING MATH: FOURIER HARMONICS & HEAT PDE DECAY
    // ------------------------------------------------------------------
    case 'eng_fourier_pde': {
      const st = computeFourierPdeState(p1, p2);
      // Left: wave u(x, t) for x in [0, 2*pi]
      const ox = 48;
      const cy = 175;
      const wW = 400;
      const sy = 96;

      const wavePts: string[] = [];
      const idealPts: string[] = [];
      for (let i = 0; i <= 140; i++) {
        const x = (i / 140) * Math.PI * 2;
        const sx = ox + (i / 140) * wW;
        wavePts.push(`${sx.toFixed(1)},${(cy - st.evalWave(x) * sy).toFixed(1)}`);
        const sq = x < Math.PI ? 1 : -1;
        idealPts.push(`${sx.toFixed(1)},${(cy - sq * sy).toFixed(1)}`);
      }

      // Right: Live harmonic spectrum bars
      const specLeft = 482;
      const specBase = 278;

      return {
        statusBadgeFa:
          st.alphaT > 0.01
            ? `معادلهٔ گرما (αt=${fmt(st.alphaT, 2)}): هارمونیک‌های بالا با e^(−n²αt) سریعاً میرا شدند`
            : `جمع ${st.N} هارمونیک فرد فوریه · پدیدهٔ گیبس ≈ ${fmt(st.gibbsPeak, 2)}`,
        statusBadgeEn:
          st.alphaT > 0.01
            ? `Heat PDE (αt=${fmt(st.alphaT, 2)}): high modes damp rapidly as exp(−n²αt)`
            : `Sum of ${st.N} odd Fourier harmonics · Gibbs peak ≈ ${fmt(st.gibbsPeak, 2)}`,
        metrics: [
          { label: 'Harmonics N', value: `${st.N}`, color: '#38BDF8' },
          { label: 'Heat αt', value: fmt(st.alphaT, 2), color: '#F472B6' },
          { label: '1st Mode b₁', value: fmt(st.harmonics[0]?.decayedAmp ?? 0, 2), color: '#34D399' },
          { label: 'Peak u', value: fmt(st.gibbsPeak, 2), color: '#FBBF24' },
        ],
        svgBody: (
          <>
            {/* Wave axis */}
            <line x1={ox} y1={cy} x2={ox + wW + 14} y2={cy} stroke="#334155" strokeWidth="1.3" />
            <line x1={ox} y1="292" x2={ox} y2="52" stroke="#334155" strokeWidth="1.3" />

            {/* Ideal target square wave */}
            <polyline points={idealPts.join(' ')} fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="5 5" />

            {/* Fourier / Heat PDE wave */}
            <polyline points={wavePts.join(' ')} fill="none" stroke="#38BDF8" strokeWidth="3.2" filter="url(#kmvGlow)" />

            {/* Dirichlet midpoint dot at x = pi */}
            <circle cx={ox + wW / 2} cy={cy} r="5" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="1.6" />
            <text x={ox + wW / 2} y={cy + 22} textAnchor="middle" fill="#FBBF24" fontSize="11" fontFamily="monospace">
              π (Dirichlet=0)
            </text>

            {/* Right panel: Harmonic Spectrum Bars */}
            <rect x={specLeft - 14} y="44" width="194" height="258" rx="14" fill="#0B1626" stroke="#1E293B" strokeWidth="1.4" />
            <text x={specLeft + 83} y="66" textAnchor="middle" fill="#94A3B8" fontSize="11.5" fontWeight="700" fontFamily="monospace">
              Spectrum |bₙ|
            </text>
            <line x1={specLeft} y1={specBase} x2={specLeft + 166} y2={specBase} stroke="#334155" strokeWidth="1.2" />
            {st.harmonics.slice(0, 7).map((h, idx) => {
              const bx = specLeft + 8 + idx * 22;
              const fullH = Math.min(180, h.amp * 138);
              const curH = Math.min(180, h.decayedAmp * 138);
              return (
                <g key={h.freq}>
                  <rect x={bx} y={specBase - fullH} width="14" height={fullH} rx="3" fill="#334155" opacity="0.45" />
                  <rect x={bx} y={specBase - curH} width="14" height={curH} rx="3" fill={idx === 0 ? '#34D399' : '#F472B6'} />
                  <text x={bx + 7} y={specBase + 15} textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                    {h.freq}
                  </text>
                </g>
              );
            })}
          </>
        ),
      };
    }
  }
}
