import * as THREE from 'three';
import { disposeThreeTree } from '../../platform/webgl/webgl_lifecycle';

/**
 * Shared Three.js building helpers for Mechanics3DViewer, extracted without
 * behaviour change (same module-scope reusable math objects).
 */
export interface PartMeta {
  id: string;
  fa: string;
  en: string;
  faDesc: string;
  enDesc: string;
}

export interface BuiltAssembly {
  disposeFns: Array<() => void>;
  update: (ctx: {
    dt: number;
    lesson?: {phase:number;scene?: import('../../data/lesson_storyboards').AnimSceneKind};
    simClock: number;
    wave: number;
    params: Record<string, number>;
    showStress: boolean;
    showWire: boolean;
    explode: number;
    isAnimating: boolean;
  }) => void;
  inspectables: THREE.Object3D[];
}

// Module-scope reusable math helpers (zero per-frame GC allocations)
export const _tmpColor = new THREE.Color();
export const _tmpVec = new THREE.Vector3();
export const _tmpTarget = new THREE.Vector3(0, 0.25, 0);
export const _vA = new THREE.Vector3();
export const _vB = new THREE.Vector3();
export const _vDir = new THREE.Vector3();
export const _vUp = new THREE.Vector3(0, 1, 0);
export const _quat = new THREE.Quaternion();

export const GROUND_Y = -1.24;
export const TARGET_CENTER = new THREE.Vector3(0, 0.25, 0);

export function stressColorInto(normSigned: number, out: THREE.Color): THREE.Color {
  // normSigned in [-1..+1]: -1 = compression cobalt, 0 = neutral emerald/teal, +1 = tension crimson
  const clamped = Math.max(-1, Math.min(1, normSigned));
  if (clamped >= 0) {
    out.setRGB(
      0.06 + 0.87 * clamped,
      0.58 - 0.36 * clamped,
      0.53 - 0.28 * clamped
    );
  } else {
    const a = -clamped;
    out.setRGB(
      0.06 + 0.10 * a,
      0.58 - 0.19 * a,
      0.53 + 0.40 * a
    );
  }
  return out;
}

export function disposeObjectTree(root: THREE.Object3D, includeShared = false) {
  disposeThreeTree(root, { includeShared });
}

export function prepStressGeometry(geo: THREE.BufferGeometry): Float32Array {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const origPos = new Float32Array(pos.array);
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    colors[i * 3] = 0.06;
    colors[i * 3 + 1] = 0.58;
    colors[i * 3 + 2] = 0.53;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return origPos;
}

export function makeInspectable(mesh: THREE.Mesh, meta: PartMeta, inspectables: THREE.Object3D[]) {
  if (mesh.material && !Array.isArray(mesh.material)) {
    const cloned = mesh.material.clone();
    cloned.userData = {
      shared: false,
      baseEmissive: cloned instanceof THREE.MeshStandardMaterial ? cloned.emissive.getHex() : 0x000000,
      baseEmissiveIntensity: cloned instanceof THREE.MeshStandardMaterial ? cloned.emissiveIntensity : 0,
    };
    mesh.material = cloned;
  }
  mesh.userData.partMeta = meta;
  inspectables.push(mesh);
}

export function createForceArrow(mat: THREE.Material, shaftLen = 0.85): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, shaftLen, 14), mat);
  shaft.position.y = shaftLen * 0.5 + 0.25;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 14), mat);
  tip.rotation.x = Math.PI;
  tip.position.y = 0.14;
  g.add(shaft, tip);
  return g;
}

export function createGroundedPedestal(
  x: number,
  z: number,
  topY: number,
  width: number,
  depth: number,
  mat: THREE.Material
): THREE.Mesh {
  const h = Math.max(0.12, topY - GROUND_Y);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, h, depth), mat);
  mesh.position.set(x, GROUND_Y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createWallColumn(
  x: number,
  topY: number,
  depth: number,
  mat: THREE.Material,
  boltMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const h = Math.max(0.5, topY - GROUND_Y);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.32, h, depth), mat);
  wall.position.set(x, GROUND_Y + h / 2, 0);
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, depth + 0.3), mat);
  foot.position.set(x, GROUND_Y + 0.06, 0);
  foot.receiveShadow = true;
  g.add(foot);

  if (boltMat) {
    const boltGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.38, 6);
    boltGeo.rotateZ(Math.PI / 2);
    [
      [topY - 0.3, depth * 0.34],
      [topY - 0.3, -depth * 0.34],
      [GROUND_Y + 0.55, depth * 0.34],
      [GROUND_Y + 0.55, -depth * 0.34],
    ].forEach(([by, bz]) => {
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      bolt.position.set(x + 0.02, by, bz);
      g.add(bolt);
    });
  }
  return g;
}

export function traceSubdividedPolygon(shape: THREE.Shape, pts: Array<[number, number]>, segSubdiv = 4) {
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    for (let s = 1; s <= segSubdiv; s++) {
      const f = s / segSubdiv;
      shape.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
    }
  }
}

export function createExtrudedProfileBeam(
  profile: 't_section' | 'w_flange' | 'u_channel' | 'rect_tube',
  length: number,
  steps: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  if (profile === 't_section') {
    traceSubdividedPolygon(shape, [
      [-0.48, 0.34],
      [0.48, 0.34],
      [0.48, 0.18],
      [0.12, 0.18],
      [0.12, -0.34],
      [-0.12, -0.34],
      [-0.12, 0.18],
      [-0.48, 0.18],
    ], 4);
  } else if (profile === 'w_flange') {
    traceSubdividedPolygon(shape, [
      [-0.44, 0.36],
      [0.44, 0.36],
      [0.44, 0.22],
      [0.10, 0.22],
      [0.10, -0.22],
      [0.44, -0.22],
      [0.44, -0.36],
      [-0.44, -0.36],
      [-0.44, -0.22],
      [-0.10, -0.22],
      [-0.10, 0.22],
      [-0.44, 0.22],
    ], 3);
  } else if (profile === 'u_channel') {
    traceSubdividedPolygon(shape, [
      [-0.42, 0.34],
      [-0.24, 0.34],
      [-0.24, -0.18],
      [0.24, -0.18],
      [0.24, 0.34],
      [0.42, 0.34],
      [0.42, -0.34],
      [-0.42, -0.34],
    ], 4);
  } else {
    // rect_tube
    traceSubdividedPolygon(shape, [
      [-0.42, 0.34],
      [0.42, 0.34],
      [0.42, -0.34],
      [-0.42, -0.34],
    ], 5);
    const hole = new THREE.Path();
    hole.moveTo(-0.24, -0.18);
    hole.lineTo(0.24, -0.18);
    hole.lineTo(0.24, 0.18);
    hole.lineTo(-0.24, 0.18);
    hole.lineTo(-0.24, -0.18);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    steps,
    bevelEnabled: false,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-length / 2, 0, 0);
  return geo;
}

export function createSpurGearGeometry(
  pitchR: number,
  teeth: number,
  thickness: number,
  boreR: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const toothH = Math.min(0.16, (pitchR * 2 * Math.PI) / (teeth * 3.1));
  const outerR = pitchR + toothH * 0.58;
  const rootR = pitchR - toothH * 0.48;
  const stepAngle = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * stepAngle;
    const a1 = a0 + stepAngle * 0.18;
    const a2 = a0 + stepAngle * 0.32;
    const a3 = a0 + stepAngle * 0.54;
    const a4 = a0 + stepAngle * 0.68;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

export function createHollowTubeGeometry(
  outerR: number,
  innerR: number,
  length: number,
  radialSegs: number,
  lengthSteps: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    steps: lengthSteps,
    curveSegments: radialSegs,
    bevelEnabled: false,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-length / 2, 0, 0);
  return geo;
}

export function alignRodBetween(rod: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  _vDir.subVectors(b, a);
  const rawLen = _vDir.length();
  const len = Math.max(0.001, rawLen);
  rod.position.copy(a).addScaledVector(_vDir, 0.5);
  if (rawLen < 1e-6) {
    _vDir.set(0, 1, 0);
  } else {
    _vDir.divideScalar(rawLen);
  }
  _quat.setFromUnitVectors(_vUp, _vDir);
  rod.quaternion.copy(_quat);
  rod.scale.set(1, len, 1);
}

