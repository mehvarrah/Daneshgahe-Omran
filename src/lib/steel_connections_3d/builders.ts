import * as THREE from 'three';
import { applyDrift } from './pose';
import type {
  BoltFinish,
  EndPlateVariant,
  BoltMeta,
  BuiltPartEntry,
  RegisterPartConfig,
} from './types';
export type { BoltMeta, BuiltPartEntry, RegisterPartConfig } from './types';

export const CLR = 0.0025; // Anti-Z-fighting physical clearance
export const UP_VEC = new THREE.Vector3(0, 1, 0);

export const COLOR_CODED_MAP: Record<string, number> = {
  column: 0x64748b,
  beam: 0x475569,
  plate: 0x2563eb,
  stiffener: 0x0d9488,
  bolt: 0x94a3b8,
  weld: 0xd97706,
  concrete: 0x9ca3af,
};

export const CAD_SHADED_LIGHT: Record<string, number> = {
  column: 0xe6edf5,
  beam: 0xdbe5f0,
  plate: 0xc8d7e8,
  stiffener: 0xd3e3ee,
  weld: 0xd97706,
  concrete: 0xe2e8f0,
  hole: 0x334155,
};

export const CAD_SHADED_DARK: Record<string, number> = {
  column: 0x223b54,
  beam: 0x294766,
  plate: 0x32567c,
  stiffener: 0x2c5c70,
  weld: 0xf59e0b,
  concrete: 0x1c2d3e,
  hole: 0x0a1420,
};

export interface SharedPbrTextures {
  steelBump: THREE.CanvasTexture;
  plateBump: THREE.CanvasTexture;
  weldRipple: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
}

export interface BuildConnectionResult {
  parts: BuiltPartEntry[];
  forceArrowsGroup: THREE.Group | null;
  forceArrowsRevGroup: THREE.Group | null;
  defaultTarget: THREE.Vector3;
  defaultCamPos: THREE.Vector3;
}

let activeGeoCache: Map<string, THREE.BufferGeometry> | null = null;
let activeArrowMatCache: Map<number, THREE.MeshStandardMaterial> | null = null;

function getOrCreateCachedGeo(key: string, create: () => THREE.BufferGeometry): THREE.BufferGeometry {
  if (!activeGeoCache) return create();
  let geo = activeGeoCache.get(key);
  if (!geo) {
    geo = create();
    activeGeoCache.set(key, geo);
  }
  return geo;
}

export function ensureCadEdgesBuilt(
  parts: BuiltPartEntry[],
  sharedEdgeMat: THREE.LineBasicMaterial
): void {
  const edgesByGeo = new Map<THREE.BufferGeometry, THREE.EdgesGeometry>();
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.cadEdgesBuilt) continue;
    p.cadEdgesBuilt = true;
    if (p.deformProfile && p.deformProfile !== 'brace') applyDrift(p, 0);
    if (p.category === 'weld' || p.category === 'hole') continue;
    for (let j = 0; j < p.meshes.length; j++) {
      const mesh = p.meshes[j];
      if ((mesh as THREE.InstancedMesh).isInstancedMesh) continue;
      let edgesGeo = edgesByGeo.get(mesh.geometry);
      if (!edgesGeo) {
        edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 28);
        edgesByGeo.set(mesh.geometry, edgesGeo);
      }
      const line = new THREE.LineSegments(edgesGeo, sharedEdgeMat);
      line.userData.ignoreRaycast = true;
      line.visible = true;
      mesh.add(line);
      p.edgeLines.push(line);
    }
  }
}

function createBrushedSteelTexture(baseLum: number, grain: number, anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = `rgb(${baseLum},${baseLum},${baseLum})`;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const y = ((i * 73) % 256) + (i % 3) * 0.4;
      const noise = Math.sin(i * 12.9898) * 43758.5453;
      const frac = noise - Math.floor(noise);
      const v = Math.max(0, Math.min(255, Math.round(baseLum + (frac - 0.5) * grain * 2)));
      ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
      ctx.fillRect(0, y % 256, 256, 1 + (i % 2) * 0.8);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = anisotropy;
  return tex;
}

function createWeldBeadTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#9a8e7f';
    ctx.fillRect(0, 0, 256, 64);
    for (let x = 0; x < 256; x += 12) {
      const grad = ctx.createRadialGradient(x + 6, 32, 2, x + 6, 32, 16);
      grad.addColorStop(0, '#ede5d8');
      grad.addColorStop(0.55, '#b8aa97');
      grad.addColorStop(1, '#7a6f62');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(x + 6, 32, 9, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = anisotropy;
  return tex;
}

function createConcreteTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgb(176,178,180)';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const s1 = Math.sin(i * 19.13) * 43758.5453;
      const s2 = Math.sin(i * 91.77) * 28411.123;
      const x = (s1 - Math.floor(s1)) * 256;
      const y = (s2 - Math.floor(s2)) * 256;
      const lum = 145 + (i % 55);
      ctx.fillStyle = `rgba(${lum},${lum},${lum},0.45)`;
      ctx.fillRect(x, y, 2 + (i % 3), 2 + (i % 3));
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createSharedPbrTextures(maxAnisotropy: number): SharedPbrTextures {
  const aniso = Math.min(4, Math.max(1, maxAnisotropy));
  return {
    steelBump: createBrushedSteelTexture(185, 22, aniso),
    plateBump: createBrushedSteelTexture(200, 14, aniso),
    weldRipple: createWeldBeadTexture(aniso),
    concreteBump: createConcreteTexture(aniso),
  };
}

export function disposeSharedPbrTextures(tex: SharedPbrTextures): void {
  tex.steelBump.dispose();
  tex.plateBump.dispose();
  tex.weldRipple.dispose();
  tex.concreteBump.dispose();
}

export function getBoltFinishPalette(boltFinish: BoltFinish) {
  const isOxide = boltFinish === 'oxide';
  return {
    headColor: isOxide ? 0x161c24 : 0xf0f6fc,
    headMetalness: isOxide ? 0.34 : 0.92,
    headRoughness: isOxide ? 0.62 : 0.16,
    headEnvIntensity: isOxide ? 0.42 : 1.35,
    shankColor: isOxide ? 0x202731 : 0xd5e0ec,
    shankMetalness: isOxide ? 0.38 : 0.88,
    shankRoughness: isOxide ? 0.56 : 0.22,
    shankEnvIntensity: isOxide ? 0.42 : 1.2,
    washerColor: isOxide ? 0x1f2630 : 0xd0dbe7,
    washerMetalness: isOxide ? 0.36 : 0.88,
    washerRoughness: isOxide ? 0.58 : 0.22,
    washerEnvIntensity: isOxide ? 0.42 : 1.25,
  };
}

interface TemplateMaterials {
  steel: THREE.MeshStandardMaterial;
  steelBeam: THREE.MeshStandardMaterial;
  plate: THREE.MeshStandardMaterial;
  stiffener: THREE.MeshStandardMaterial;
  boltHead: THREE.MeshStandardMaterial;
  boltShank: THREE.MeshStandardMaterial;
  washer: THREE.MeshStandardMaterial;
  weld: THREE.MeshStandardMaterial;
  hole: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  grout: THREE.MeshStandardMaterial;
}

function createTemplateMaterials(textures: SharedPbrTextures, boltFinish: BoltFinish): TemplateMaterials {
  const bf = getBoltFinishPalette(boltFinish);
  return {
    steel: new THREE.MeshStandardMaterial({
      color: 0x7d8b99,
      metalness: 0.62,
      roughness: 0.38,
      envMapIntensity: 0.9,
      bumpMap: textures.steelBump,
      bumpScale: 0.004,
    }),
    steelBeam: new THREE.MeshStandardMaterial({
      color: 0x738392,
      metalness: 0.62,
      roughness: 0.38,
      envMapIntensity: 0.9,
      bumpMap: textures.steelBump,
      bumpScale: 0.004,
    }),
    plate: new THREE.MeshStandardMaterial({
      color: 0x9aa8b6,
      metalness: 0.68,
      roughness: 0.32,
      envMapIntensity: 0.9,
      bumpMap: textures.plateBump,
      bumpScale: 0.0025,
    }),
    stiffener: new THREE.MeshStandardMaterial({
      color: 0xb2becb,
      metalness: 0.66,
      roughness: 0.34,
      envMapIntensity: 0.9,
      bumpMap: textures.plateBump,
      bumpScale: 0.0025,
    }),
    boltHead: new THREE.MeshStandardMaterial({
      color: bf.headColor,
      metalness: bf.headMetalness,
      roughness: bf.headRoughness,
      envMapIntensity: bf.headEnvIntensity,
    }),
    boltShank: new THREE.MeshStandardMaterial({
      color: bf.shankColor,
      metalness: bf.shankMetalness,
      roughness: bf.shankRoughness,
      envMapIntensity: bf.shankEnvIntensity,
    }),
    washer: new THREE.MeshStandardMaterial({
      color: bf.washerColor,
      metalness: bf.washerMetalness,
      roughness: bf.washerRoughness,
      envMapIntensity: bf.washerEnvIntensity,
    }),
    weld: new THREE.MeshStandardMaterial({
      color: 0xb5a795,
      metalness: 0.78,
      roughness: 0.32,
      envMapIntensity: 0.85,
      map: textures.weldRipple,
      bumpMap: textures.weldRipple,
      bumpScale: 0.015,
    }),
    hole: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.2,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0xb8bec6,
      metalness: 0.04,
      roughness: 0.88,
      envMapIntensity: 0.45,
      bumpMap: textures.concreteBump,
      bumpScale: 0.012,
    }),
    grout: new THREE.MeshStandardMaterial({
      color: 0x8f98a3,
      metalness: 0.06,
      roughness: 0.82,
      envMapIntensity: 0.45,
      bumpMap: textures.concreteBump,
      bumpScale: 0.006,
    }),
  };
}

function disposeTemplateMaterials(mats: TemplateMaterials): void {
  Object.values(mats).forEach((m) => m.dispose());
}

// =========================================================================
// PROCEDURAL GEOMETRY PRIMITIVES (ZERO mergeGeometries)
// =========================================================================

function createRoundedISection(
  length: number,
  depth: number,
  width: number,
  tf: number,
  tw: number,
  axis: 'x' | 'y' | 'z',
  material: THREE.Material
): THREE.Group {
  const hd = depth / 2;
  const hw = width / 2;
  const htw = tw / 2;
  const r = Math.min(tf * 0.55, (width - tw) * 0.18, 0.024);

  const s = new THREE.Shape();
  s.moveTo(-hw, hd);
  s.lineTo(hw, hd);
  s.lineTo(hw, hd - tf);
  s.lineTo(htw + r, hd - tf);
  s.quadraticCurveTo(htw, hd - tf, htw, hd - tf - r);
  s.lineTo(htw, -hd + tf + r);
  s.quadraticCurveTo(htw, -hd + tf, htw + r, -hd + tf);
  s.lineTo(hw, -hd + tf);
  s.lineTo(hw, -hd);
  s.lineTo(-hw, -hd);
  s.lineTo(-hw, -hd + tf);
  s.lineTo(-htw - r, -hd + tf);
  s.quadraticCurveTo(-htw, -hd + tf, -htw, -hd + tf + r);
  s.lineTo(-htw, hd - tf - r);
  s.quadraticCurveTo(-htw, hd - tf, -htw - r, hd - tf);
  s.lineTo(-hw, hd - tf);
  s.closePath();

  const geo = getOrCreateCachedGeo(`I:${length}:${depth}:${width}:${tf}:${tw}`, () => {
    const hl = length / 2;
    const g = new THREE.ExtrudeGeometry(s, { depth: length, steps: 18, bevelEnabled: false, curveSegments: 5 });
    g.translate(0, 0, -hl);
    return g;
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const group = new THREE.Group();
  if (axis === 'y') {
    mesh.rotation.x = Math.PI / 2;
    mesh.rotation.z = Math.PI / 2;
  } else if (axis === 'x') {
    mesh.rotation.y = Math.PI / 2;
  }
  group.add(mesh);
  return group;
}

/**
 * Procedural Reduced Beam Section (RBS "Dogbone") beam along +X axis
 * with genuine circular-arc flange cutouts on both top and bottom flanges.
 */
function createRbsDogboneBeam(
  length: number,
  depth: number,
  width: number,
  tf: number,
  tw: number,
  cutStartFromLeft: number,
  cutLen: number,
  cutDepthEachSide: number,
  material: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  // Longitudinal stations also let the web and flanges bend together.
  const flangeGeo = new THREE.BoxGeometry(length, tf, width, 64);
  const pos = flangeGeo.attributes.position;
  const halfCut = cutLen / 2;
  const radius = (halfCut ** 2 + cutDepthEachSide ** 2) / (2 * cutDepthEachSide);
  for (let i = 0; i < pos.count; i++) {
    const dx = pos.getX(i) + length / 2 - cutStartFromLeft - halfCut;
    if (Math.abs(dx) >= halfCut) continue;
    const cut = Math.sqrt(radius ** 2 - dx ** 2) - radius + cutDepthEachSide;
    pos.setZ(i, Math.sign(pos.getZ(i)) * (width / 2 - cut));
  }
  flangeGeo.computeVertexNormals();

  const topFlange = new THREE.Mesh(flangeGeo, material);
  topFlange.position.y = depth / 2 - tf / 2;
  topFlange.castShadow = true;
  topFlange.receiveShadow = true;

  const botFlange = new THREE.Mesh(flangeGeo, material);
  botFlange.position.y = -(depth / 2 - tf / 2);
  botFlange.castShadow = true;
  botFlange.receiveShadow = true;

  const webMesh = new THREE.Mesh(new THREE.BoxGeometry(length, depth - 2 * tf + 0.002, tw, 64), material);
  webMesh.castShadow = true;
  webMesh.receiveShadow = true;

  group.add(topFlange, botFlange, webMesh);
  return group;
}

function createClippedPlate(
  dx: number,
  dy: number,
  dz: number,
  clip: number,
  material: THREE.Material
): THREE.Mesh {
  const hx = dx / 2;
  const hy = dy / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hx + clip, -hy);
  shape.lineTo(hx - clip, -hy);
  shape.lineTo(hx, -hy + clip);
  shape.lineTo(hx, hy - clip);
  shape.lineTo(hx - clip, hy);
  shape.lineTo(-hx + clip, hy);
  shape.lineTo(-hx, hy - clip);
  shape.lineTo(-hx, -hy + clip);
  shape.closePath();
  const geo = getOrCreateCachedGeo(`CP:${dx}:${dy}:${dz}:${clip}`, () => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: dz, bevelEnabled: false });
    g.translate(0, 0, -dz / 2);
    return g;
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createAngleSection(
  length: number,
  leg1: number,
  leg2: number,
  t: number,
  axis: 'x' | 'y' | 'z',
  material: THREE.Material
): THREE.Group {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(leg1, 0);
  shape.lineTo(leg1, t);
  shape.lineTo(t, t);
  shape.lineTo(t, leg2);
  shape.lineTo(0, leg2);
  shape.closePath();
  const geo = getOrCreateCachedGeo(`ANG:${length}:${leg1}:${leg2}:${t}`, () => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
    g.translate(0, 0, -length / 2);
    return g;
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const group = new THREE.Group();
  if (axis === 'y') mesh.rotation.x = Math.PI / 2;
  else if (axis === 'x') mesh.rotation.y = Math.PI / 2;
  group.add(mesh);
  return group;
}

function createTriangularStiffener(
  lenX: number,
  lenY: number,
  thickness: number,
  material: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(lenX, 0);
  shape.lineTo(0, lenY);
  shape.closePath();
  const geo = getOrCreateCachedGeo(`TRI:${lenX}:${lenY}:${thickness}`, () => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
    g.translate(0, 0, -thickness / 2);
    return g;
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createFilletWeld(
  length: number,
  legSize: number,
  axis: 'x' | 'y' | 'z',
  x: number,
  y: number,
  z: number,
  rotZ: number,
  material: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(legSize, 0);
  shape.lineTo(0, legSize);
  shape.closePath();
  const geo = getOrCreateCachedGeo(`WELD:${length}:${legSize}`, () => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
    g.translate(0, 0, -length / 2);
    return g;
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z);
  if (axis === 'x') mesh.rotation.y = Math.PI / 2;
  else if (axis === 'y') mesh.rotation.x = Math.PI / 2;
  if (rotZ) mesh.rotation.z += rotZ;
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  return mesh;
}

// Extrude a ring so the bore remains open when viewing detached nuts and washers.
function fastenerRing(outer: number, inner: number, height: number, sides: number) {
  const shape = new THREE.Shape();
  for (let i = 0; i < sides; i++) {
    const angle = 2 * Math.PI * i / sides;
    const x = outer * Math.sin(angle), y = outer * Math.cos(angle);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const bore = new THREE.Path();
  bore.absarc(0, 0, inner, 0, Math.PI * 2, false);
  shape.holes.push(bore);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 8 });
  return geo.translate(0, 0, -height / 2).rotateX(-Math.PI / 2);
}

function createBoltGroup(
  positions: [number, number, number][],
  normalArr: [number, number, number],
  gripLen: number,
  radius: number,
  mats: TemplateMaterials
): THREE.Group {
  const group = new THREE.Group();
  const count = positions.length;
  if (count === 0) return group;

  const normal = new THREE.Vector3(...normalArr).normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(UP_VEC, normal);

  const headH = radius * 1.1;
  const capH = radius * 0.25;
  const shankLen = gripLen + radius * 2.4;
  const nutH = radius * 1.2;

  const headGeo = getOrCreateCachedGeo(`BH:${radius}`, () => new THREE.CylinderGeometry(radius * 1.75, radius * 1.75, headH, 6));
  const capGeo = getOrCreateCachedGeo(`BC:${radius}`, () => new THREE.CylinderGeometry(radius * 1.35, radius * 1.75, capH, 6));
  const shankGeo = getOrCreateCachedGeo(`BS:${radius}:${shankLen.toFixed(4)}`, () => new THREE.CylinderGeometry(radius, radius, shankLen, 10));
  const washerGeo = getOrCreateCachedGeo(`BW:${radius}`, () => fastenerRing(radius * 2.1, radius * 1.1, radius * 0.28, 24));
  const nutGeo = getOrCreateCachedGeo(`BN:${radius}`, () => fastenerRing(radius * 1.75, radius * 1.04, nutH, 6));
  const holeGeo = getOrCreateCachedGeo(`BHL:${radius}`, () => new THREE.CylinderGeometry(radius * 1.15, radius * 1.15, 0.004, 16));

  const headInst = new THREE.InstancedMesh(headGeo, mats.boltHead, count);
  const capInst = new THREE.InstancedMesh(capGeo, mats.boltHead, count);
  const shankInst = new THREE.InstancedMesh(shankGeo, mats.boltShank, count);
  const fwInst = new THREE.InstancedMesh(washerGeo, mats.washer, count);
  const rwInst = new THREE.InstancedMesh(washerGeo, mats.washer, count);
  const nutInst = new THREE.InstancedMesh(nutGeo, mats.boltHead, count);
  const holeFInst = new THREE.InstancedMesh(holeGeo, mats.hole, count);
  const holeRInst = new THREE.InstancedMesh(holeGeo, mats.hole, count);

  headInst.userData.boltMatRole = 'head';
  capInst.userData.boltMatRole = 'head';
  nutInst.userData.boltMatRole = 'head';
  shankInst.userData.boltMatRole = 'shank';
  fwInst.userData.boltMatRole = 'washer';
  rwInst.userData.boltMatRole = 'washer';
  holeFInst.userData.boltMatRole = 'hole';
  holeRInst.userData.boltMatRole = 'hole';

  [headInst, capInst, shankInst, fwInst, rwInst, nutInst, holeFInst, holeRInst].forEach((im) => {
    im.frustumCulled = false;
    if (im !== holeFInst && im !== holeRInst) {
      im.castShadow = true;
      im.receiveShadow = true;
    }
  });

  const headOff = gripLen / 2 + radius * 0.28 + headH / 2;
  const capOff = headOff + headH / 2 + capH / 2;
  const shankOff = -(radius * 0.92);
  const fwOff = gripLen / 2 + radius * 0.14;
  const rwOff = -(gripLen / 2 + radius * 0.14);
  const nutOff = -(gripLen / 2 + radius * 0.28 + nutH / 2);

  const dummy = new THREE.Object3D();
  const posVec = new THREE.Vector3();

  positions.forEach((p, i) => {
    dummy.quaternion.copy(quat);
    posVec.set(p[0], p[1], p[2]);

    dummy.position.copy(posVec).addScaledVector(normal, headOff);
    dummy.updateMatrix();
    headInst.setMatrixAt(i, dummy.matrix);

    dummy.position.copy(posVec).addScaledVector(normal, capOff);
    dummy.updateMatrix();
    capInst.setMatrixAt(i, dummy.matrix);

    dummy.position.copy(posVec).addScaledVector(normal, shankOff);
    dummy.updateMatrix();
    shankInst.setMatrixAt(i, dummy.matrix);

    dummy.position.copy(posVec).addScaledVector(normal, fwOff);
    dummy.updateMatrix();
    fwInst.setMatrixAt(i, dummy.matrix);

    dummy.position.copy(posVec).addScaledVector(normal, rwOff);
    dummy.updateMatrix();
    rwInst.setMatrixAt(i, dummy.matrix);

    dummy.position.copy(posVec).addScaledVector(normal, nutOff);
    dummy.updateMatrix();
    nutInst.setMatrixAt(i, dummy.matrix);

    dummy.position.copy(posVec).addScaledVector(normal, gripLen / 2 - 0.0015);
    dummy.updateMatrix();
    holeFInst.setMatrixAt(i, dummy.matrix);

    dummy.position.copy(posVec).addScaledVector(normal, -(gripLen / 2 - 0.0015));
    dummy.updateMatrix();
    holeRInst.setMatrixAt(i, dummy.matrix);
  });

  [headInst, capInst, shankInst, fwInst, rwInst, nutInst, holeFInst, holeRInst].forEach((im) => {
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
  });

  group.add(headInst, capInst, shankInst, fwInst, rwInst, nutInst, holeFInst, holeRInst);

  const boltMeta: BoltMeta = {
    positions: positions.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    normal: normal.clone(),
    quat: quat.clone(),
    gripLen,
    headOff,
    capOff,
    shankOff,
    fwOff,
    rwOff,
    nutOff,
    headInst,
    capInst,
    shankInst,
    fwInst,
    rwInst,
    nutInst,
    holeFInst,
    holeRInst,
  };
  group.userData.boltMeta = boltMeta;
  return group;
}

function createHoleMarkers(
  positions: [number, number, number][],
  normalArr: [number, number, number],
  radius: number,
  material: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  if (positions.length === 0) return group;
  const normal = new THREE.Vector3(...normalArr).normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(UP_VEC, normal);
  const geo = getOrCreateCachedGeo(`HM:${radius}`, () => new THREE.CylinderGeometry(radius * 1.15, radius * 1.15, 0.003, 16));
  const inst = new THREE.InstancedMesh(geo, material, positions.length);
  inst.frustumCulled = false;
  const dummy = new THREE.Object3D();
  positions.forEach((p, i) => {
    dummy.quaternion.copy(quat);
    dummy.position.set(p[0], p[1], p[2]);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  });
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  group.add(inst);
  return group;
}

function createForceArrow(
  origin: [number, number, number],
  dir: [number, number, number],
  length: number,
  colorHex: number
): THREE.Group {
  const group = new THREE.Group();
  let mat = activeArrowMatCache?.get(colorHex);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.28,
      roughness: 0.3,
    });
    activeArrowMatCache?.set(colorHex, mat);
  }
  const shaftLen = Math.max(0.1, length - 0.22);
  const shaftGeo = getOrCreateCachedGeo(`AS:${shaftLen.toFixed(3)}`, () => new THREE.CylinderGeometry(0.032, 0.032, shaftLen, 8));
  const headGeo = getOrCreateCachedGeo('AH:cone', () => new THREE.ConeGeometry(0.085, 0.22, 10));
  const shaft = new THREE.Mesh(shaftGeo, mat);
  shaft.position.y = shaftLen / 2;
  const head = new THREE.Mesh(headGeo, mat);
  head.position.y = shaftLen + 0.11;
  group.add(shaft, head);
  group.quaternion.setFromUnitVectors(UP_VEC, new THREE.Vector3(...dir).normalize());
  group.position.set(...origin);
  group.traverse((c) => {
    c.userData.ignoreRaycast = true;
  });
  return group;
}

// =========================================================================
// MAIN 19-CONNECTION PROCEDURAL BUILDER
// =========================================================================

export function buildConnectionIntoRoot(params: {
  connId: string;
  modelRoot: THREE.Group;
  textures: SharedPbrTextures;
  boltFinish: BoltFinish;
  endPlateVariant: EndPlateVariant;
  isCadMode: boolean;
  edgeLineMat?: THREE.LineBasicMaterial;
}): BuildConnectionResult {
  const { connId, modelRoot, textures, boltFinish, endPlateVariant, isCadMode, edgeLineMat } = params;
  const mats = createTemplateMaterials(textures, boltFinish);
  const parts: BuiltPartEntry[] = [];
  let forceArrowsGroup: THREE.Group | null = null;
  let forceArrowsRevGroup: THREE.Group | null = null;

  const colD = 0.65;
  const colW = 0.55;
  const colTf = 0.055;
  const colTw = 0.036;
  const colH = 3.3;
  const beamD = 0.72;
  const beamW = 0.42;
  const beamTf = 0.048;
  const beamTw = 0.032;
  const beamL = 2.05;
  const colFaceX = colD / 2;

  const defaultTarget = new THREE.Vector3(0.85, 0, 0);
  const defaultCamPos = new THREE.Vector3(4.5, 3.0, 5.0);

  activeGeoCache = new Map();
  activeArrowMatCache = new Map();

  try {
  function registerPart(cfg: RegisterPartConfig): BuiltPartEntry {
    const g = cfg.group;
    g.userData.partId = cfg.id;
    const partMatCache = new Map<THREE.Material, THREE.MeshStandardMaterial>();
    const meshes: THREE.Mesh[] = [];
    const materials: THREE.MeshStandardMaterial[] = [];
    const boltSets: BoltMeta[] = [];

    g.traverse((child) => {
      if (child.userData.boltMeta) boltSets.push(child.userData.boltMeta);
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.userData.partId = cfg.id;
        meshes.push(mesh);
        if (cfg.deformProfile === 'beam' || cfg.deformProfile === 'column') {
          mesh.updateMatrix();
          mesh.geometry = mesh.geometry.clone().applyMatrix4(mesh.matrix);
          mesh.position.set(0, 0, 0);
          mesh.rotation.set(0, 0, 0);
          mesh.updateMatrix();
          mesh.geometry.computeBoundingBox();
          const axis = cfg.deformProfile === 'column' ? 'y' : 'x';
          const bounds = mesh.geometry.boundingBox!;
          mesh.userData.memberLength = bounds.max[axis] - bounds.min[axis];
        }

        const baseMat = mesh.material as THREE.MeshStandardMaterial;
        let clonedMat = partMatCache.get(baseMat);
        if (!clonedMat) {
          clonedMat = baseMat.clone();
          clonedMat.transparent = false;
          clonedMat.depthWrite = true;
          clonedMat.opacity = 1;
          clonedMat.userData.origColor = clonedMat.color.getHex();
          clonedMat.userData.origMetalness = clonedMat.metalness;
          clonedMat.userData.origRoughness = clonedMat.roughness;
          clonedMat.userData.origEnvMapIntensity = clonedMat.envMapIntensity;
          clonedMat.userData.origEmissive = clonedMat.emissive.getHex();
          clonedMat.userData.origEmissiveIntensity = clonedMat.emissiveIntensity;
          if (mesh.userData.boltMatRole) {
            clonedMat.userData.boltMatRole = mesh.userData.boltMatRole;
          }
          partMatCache.set(baseMat, clonedMat);
          materials.push(clonedMat);
        } else if (mesh.userData.boltMatRole && !clonedMat.userData.boltMatRole) {
          clonedMat.userData.boltMatRole = mesh.userData.boltMatRole;
        }
        mesh.material = clonedMat;

        mesh.userData.origColor = clonedMat.userData.origColor;
        mesh.userData.origEmissive = clonedMat.userData.origEmissive;
        mesh.userData.origEmissiveIntensity = clonedMat.userData.origEmissiveIntensity;
      }
    });

    const entry: BuiltPartEntry = {
      ...cfg,
      basePos: g.position.clone(),
      baseRot: g.rotation.clone(),
      explodeVec: new THREE.Vector3(...(cfg.explode ?? [0, 0, 0])),
      startOffsetVec: new THREE.Vector3(...(cfg.startOffset ?? [0, 0, 0])),
      appearStep: cfg.appearStep ?? 0,
      assembleStep: cfg.assembleStep ?? cfg.appearStep ?? 0,
      sharesStep: false,
      boltSets,
      movingCovers: [],
      edgeLines: [],
      cadEdgesBuilt: false,
      meshes,
      materials,
      visibleUser: true,
    };
    if (cfg.splitAxis) {
      for (const mesh of meshes) {
        const axis = cfg.splitAxis === 'xz' ? (mesh.position.x !== 0 ? 'x' : 'z') : cfg.splitAxis;
        const offset = new THREE.Vector3();
        offset[axis] = Math.sign(mesh.position[axis]) * entry.explodeVec[axis];
        entry.movingCovers.push({ mesh, offset, rest: mesh.position.clone() });
      }
      if (cfg.splitAxis === 'xz') entry.explodeVec.set(0, 0, 0);
      else entry.explodeVec[cfg.splitAxis] = 0;
    }
    parts.push(entry);
    modelRoot.add(g);
    return entry;
  }

  function addMomentForceArrows(xBeam = 1.15) {
    forceArrowsGroup = new THREE.Group();
    forceArrowsRevGroup = new THREE.Group();
    // Keep the entire force couple visible in front of the flanges, including under drift.
    const z = beamW / 2 + 0.12;
    const y = beamD / 2 + 0.14;
    const left = xBeam - 0.51, right = xBeam + 0.64;
    forceArrowsGroup.add(
      createForceArrow([right, y, z], [-1, 0, 0], right - left, 0xe11d48),
      createForceArrow([left, -y, z], [1, 0, 0], right - left, 0x2563eb),
      createForceArrow([xBeam + 0.9, 0.4, z], [0, -1, 0], 0.8, 0xd97706),
      createForceArrow([xBeam - 0.67, 0.35, z], [0, -1, 0], 0.7, 0xd97706)
    );
    forceArrowsRevGroup.add(
      createForceArrow([left, y, z], [1, 0, 0], right - left, 0x2563eb),
      createForceArrow([right, -y, z], [-1, 0, 0], right - left, 0xe11d48),
      createForceArrow([xBeam + 0.9, -0.4, z], [0, 1, 0], 0.8, 0xd97706),
      createForceArrow([xBeam - 0.67, -0.35, z], [0, 1, 0], 0.7, 0xd97706)
    );
    forceArrowsGroup.visible = false;
    forceArrowsRevGroup.visible = false;
    modelRoot.add(forceArrowsGroup, forceArrowsRevGroup);
  }

  function addShearForceArrows() {
    forceArrowsGroup = new THREE.Group();
    forceArrowsRevGroup = new THREE.Group();
    forceArrowsGroup.add(
      createForceArrow([1.8, 0.55, 0.32], [0, -1, 0], 0.9, 0xd97706),
      createForceArrow([0.55, 0.35, 0.25], [0, -1, 0], 0.75, 0xd97706),
      createForceArrow([0.0, 0.25, 0.38], [0, -1, 0], 0.85, 0xd97706)
    );
    forceArrowsRevGroup.add(
      createForceArrow([1.8, -0.55, 0.32], [0, 1, 0], 0.9, 0xd97706),
      createForceArrow([0.55, -0.35, 0.25], [0, 1, 0], 0.75, 0xd97706)
    );
    forceArrowsGroup.visible = false;
    forceArrowsRevGroup.visible = false;
    modelRoot.add(forceArrowsGroup, forceArrowsRevGroup);
  }

  // =========================================================================
  // 1 & 2. EXTENDED END PLATE (4E & 8ES)
  // =========================================================================
  if (connId === 'extended-end-plate' || connId === 'extended-end-plate-4-8') {
    const variantModel = connId === 'extended-end-plate-4-8';
    const is8ES = variantModel && endPlateVariant === '8es';
    const erectionStep = variantModel ? 4 : 3;
    const epT = is8ES ? 0.06 : 0.055;
    const epH = is8ES ? beamD + 0.62 : beamD + 0.38;
    const epW = is8ES ? beamW + 0.1 : beamW + 0.08;

    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون فولادی (مقطع I نوردشده)',
      nameEn: 'Wide-Flange Steel Column (W-Shape)',
      std: 'ASTM A992 / ST52',
      roleFa: 'تحمل بارهای محوری، برشی و لنگر خمشی انتقالی از تیرها.',
      roleEn: 'Carries axial, shear, and transferred beam bending moment.',
      noteFa: 'دارای انحنای واقعی k-zone بین بال و جان. کنترل خمش موضعی بال ستون الزامی است.',
      noteEn: 'Includes realistic k-zone root fillets; check column flange local bending per J10.1.',
      group: createRoundedISection(colH, colD, is8ES ? colW + 0.06 : colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
      structuralRole: 'shear',
    });

    const beam = createRoundedISection(beamL, beamD, beamW, beamTf, beamTw, 'x', mats.steelBeam);
    beam.position.x = colFaceX + CLR + epT + CLR + beamL / 2;
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر فولادی (مقطع I)',
      nameEn: 'Wide-Flange Steel Beam (W-Shape)',
      std: 'ASTM A992',
      roleFa: 'انتقال بارهای ثقلی و لرزه‌ای به‌صورت لنگر خمشی و برش به اتصال.',
      roleEn: 'Transfers gravity and seismic bending moment and shear to the end plate.',
      noteFa: 'در قاب‌های SMF مفصل پلاستیک درون تیر و خارج از ورق انتهایی تشکیل می‌شود.',
      noteEn: 'In SMFs, plastic hinging forms inside the beam past the end-plate/stiffener zone.',
      group: beam,
      explode: [1.1, 0, 0],
      appearStep: 0,
      assembleStep: erectionStep,
      startOffset: [0.8, 0, 0],
      deformProfile: 'beam',
    });

    const epG = new THREE.Group();
    const epM = new THREE.Mesh(new THREE.BoxGeometry(epT, epH, epW), mats.plate);
    epM.castShadow = true;
    epM.receiveShadow = true;
    epG.add(epM);
    epG.position.x = colFaceX + CLR + epT / 2;
    registerPart({
      id: 'end-plate',
      category: 'plate',
      nameFa: is8ES ? 'ورق انتهایی گسترده ۸ پیچه' : 'ورق انتهایی گسترده ۴ پیچه',
      nameEn: is8ES ? '8-Bolt Extended End Plate' : '4-Bolt Extended End Plate',
      std: 'ASTM A572 Gr.50',
      roleFa: 'انتقال زوج نیروی کششی و فشاری بال‌های تیر به پیچ‌ها و بال ستون.',
      roleEn: 'Transfers beam flange tension/compression couple to bolts and column flange.',
      noteFa: 'ضخامت ورق برای جلوگیری از اثر اهرمی (Prying Action) بحرانی است.',
      noteEn: 'Plate thickness governs yield-line bending and bolt prying forces.',
      group: epG,
      explode: [0.45, 0, 0],
      appearStep: 1,
      assembleStep: erectionStep,
      startOffset: [0.8, 0, 0],
      structuralRole: 'tension',
    });

    if (is8ES) {
      const stiffG = new THREE.Group();
      const stTop = createTriangularStiffener(0.42, 0.28, 0.032, mats.stiffener);
      stTop.position.set(colFaceX + CLR + epT + CLR, beamD / 2 + CLR, 0);
      const stBot = createTriangularStiffener(0.42, 0.28, 0.032, mats.stiffener);
      stBot.scale.y = -1;
      stBot.position.set(colFaceX + CLR + epT + CLR, -(beamD / 2 + CLR), 0);
      stiffG.add(stTop, stBot);
      registerPart({
        id: 'stiffeners',
        splitAxis: 'y',
        category: 'stiffener',
        nameFa: 'سخت‌کننده‌های مثلثی بال',
        nameEn: 'End-Plate Triangular Stiffeners',
        std: 'ASTM A572 Gr.50',
        roleFa: 'کاهش خمش ورق انتهایی و توزیع یکنواخت نیرو بین دو ردیف پیچ بیرونی.',
        roleEn: 'Stiffens the extended plate projection and engages both outer bolt rows.',
        noteFa: 'در امتداد جان تیر جوش می‌شوند.',
        noteEn: 'Shop-welded directly in plane with the beam web.',
        group: stiffG,
        explode: [0.75, 0.25, 0],
        appearStep: 2,
        assembleStep: erectionStep,
        startOffset: [0.8, 0, 0],
        structuralRole: 'tension',
      });
    }

    const weldG = new THREE.Group();
    weldG.add(
      createFilletWeld(beamW, 0.036, 'z', colFaceX + CLR + epT + CLR, beamD / 2, 0, 0, mats.weld),
      createFilletWeld(beamW, 0.036, 'z', colFaceX + CLR + epT + CLR, -beamD / 2, 0, -Math.PI / 2, mats.weld),
      createFilletWeld(beamD - 2 * beamTf, 0.026, 'y', colFaceX + CLR + epT + CLR, 0, beamTw / 2, 0, mats.weld),
      createFilletWeld(beamD - 2 * beamTf, 0.026, 'y', colFaceX + CLR + epT + CLR, 0, -beamTw / 2, Math.PI / 2, mats.weld)
    );
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش‌های کارخانه‌ای ورق انتهایی',
      nameEn: 'Shop CJP Flange & Fillet Web Welds',
      std: 'AWS D1.1 / E70XX',
      roleFa: 'انتقال کامل ظرفیت کششی/فشاری بال‌های تیر و برش جان به ورق انتهایی.',
      roleEn: 'Develops full beam flange tension/compression and web shear into the end plate.',
      noteFa: 'جوش‌های بال از نوع CJP با بازرسی غیرمخرب UT اجرا می‌شوند.',
      noteEn: 'Shop CJP flange welds undergo 100% ultrasonic testing (UT).',
      group: weldG,
      explode: [0.75, 0, 0],
      appearStep: variantModel ? 3 : 2,
      assembleStep: erectionStep,
      startOffset: [0.8, 0, 0],
    });

    const boltYs = is8ES
      ? [
          beamD / 2 + 0.22,
          beamD / 2 + 0.09,
          beamD / 2 - 0.11,
          beamD / 2 - 0.22,
          -(beamD / 2 - 0.22),
          -(beamD / 2 - 0.11),
          -(beamD / 2 + 0.09),
          -(beamD / 2 + 0.22),
        ]
      : [beamD / 2 + 0.1, beamD / 2 - 0.13, -(beamD / 2 - 0.13), -(beamD / 2 + 0.1)];
    const bPos: [number, number, number][] = [];
    boltYs.forEach((y) => {
      [-0.145, 0.145].forEach((z) => bPos.push([colFaceX + (epT + CLR - colTf) / 2, y, z]));
    });

    registerPart({
      id: 'holes',
      category: 'hole',
      nameFa: 'سوراخ‌های هم‌راستای پیچ',
      nameEn: 'Aligned Bolt Holes',
      std: 'AISC 360 Table J3.3',
      roleFa: 'ایجاد مسیر دقیق و هم‌محور برای عبور پیچ‌های پرمقاومت.',
      roleEn: 'Concentric standard drilled bolt holes across end plate and column flange.',
      noteFa: 'سوراخ استاندارد ۲ میلی‌متر بزرگ‌تر از قطر اسمی پیچ است.',
      noteEn: 'Standard hole diameter is nominal bolt diameter + 2 mm (1/16 in).',
      group: createHoleMarkers(
        bPos.map((p) => [colFaceX + CLR + epT, p[1], p[2]] as [number, number, number]),
        [1, 0, 0],
        0.024,
        mats.hole
      ),
      explode: [0.45, 0, 0],
      appearStep: 4,
    });

    registerPart({
      id: 'bolts',
      category: 'bolt',
      nameFa: is8ES ? 'پیچ‌ها و مهره‌های پرمقاومت (۱۶ عدد)' : 'پیچ‌ها و مهره‌های پرمقاومت (۸ عدد)',
      nameEn: is8ES ? '16 High-Strength Pretensioned Bolts' : '8 High-Strength Pretensioned Bolts',
      std: 'ASTM F3125 A490 / A325',
      roleFa: 'انتقال کشش ناشی از لنگر خمشی و نیروی برشی بین ورق انتهایی و بال ستون.',
      roleEn: 'Transfers flange tension and vertical shear between end plate and column.',
      noteFa: 'پیچ‌های پرمقاومت با واشر سخت‌شده و مهره سنگین شش‌گوش.',
      noteEn: 'Includes hardened washers and heavy hex nuts with 720° exploded unscrewing.',
      group: createBoltGroup(bPos, [1, 0, 0], epT + colTf + CLR, is8ES ? 0.021 : 0.024, mats),
      explode: [0.05, 0, 0],
      appearStep: 5,
      assembleStep: 5,
      structuralRole: 'tension',
    });
    addMomentForceArrows();
  }

  // =========================================================================
  // 3. REDUCED BEAM SECTION (RBS / DOGBONE — AISC 358 Ch. 5)
  // =========================================================================
  else if (connId === 'rbs-dogbone') {
    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون قاب خمشی ویژه (SMF)',
      nameEn: 'SMF Wide-Flange Steel Column',
      std: 'ASTM A992',
      roleFa: 'تحمل لنگر و برش محدودشده توسط فیوز لرزه‌ای RBS.',
      roleEn: 'Resists capacity-protected moment capped by the RBS seismic fuse.',
      noteFa: 'نسبت ستون قوی به تیر ضعیف (SCWB) طبق AISC 341 کنترل می‌شود.',
      noteEn: 'Strong-Column/Weak-Beam (SCWB) ratio is checked per AISC 341.',
      group: createRoundedISection(colH, colD, colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
      structuralRole: 'shear',
    });

    const rbsBeam = createRbsDogboneBeam(beamL + 0.18, beamD, beamW, beamTf, beamTw, 0.28, 0.56, 0.095, mats.steelBeam);
    rbsBeam.position.x = colFaceX + 0.024 + (beamL + 0.18) / 2;
    registerPart({
      id: 'rbs-beam',
      category: 'beam',
      nameFa: 'تیر فولادی با برش قوسی RBS (Dogbone)',
      nameEn: 'Reduced Beam Section (RBS Dogbone) Beam',
      std: 'ASTM A992 / AISC 358 Ch. 5',
      roleFa: 'تشکیل مفصل پلاستیک کنترل‌شده در ناحیه کاهش‌یافته (فیوز لرزه‌ای) دور از جوش ستون.',
      roleEn: 'Forces ductile plastic hinge formation inside the radiused cutout away from column welds.',
      noteFa: 'ناحیه برش قوسی جزو ناحیه محافظت‌شده (Protected Zone) است؛ هرگونه جوش یا گل‌میخ در آن ممنوع است.',
      noteEn: 'Cutout zone is an AISC 341 Protected Zone—no attachments or welds allowed.',
      group: rbsBeam,
      explode: [1.05, 0, 0],
      appearStep: 0,
      assembleStep: 2,
      startOffset: [0.65, 0, 0],
      deformProfile: 'beam',
      structuralRole: 'tension',
    });

    const cpG = new THREE.Group();
    const cpW = (colW - colTw) / 2 - 0.012;
    const cpD = colD - 2 * colTf - 2 * CLR;
    [beamD / 2 - beamTf / 2, -(beamD / 2 - beamTf / 2)].forEach((y) => {
      [colTw / 2 + CLR + cpW / 2, -(colTw / 2 + CLR + cpW / 2)].forEach((z) => {
        const m = createClippedPlate(cpD, cpW, 0.04, 0.036, mats.stiffener);
        m.rotation.x = Math.PI / 2;
        m.position.set(0, y, z);
        cpG.add(m);
      });
    });
    const tabM = new THREE.Mesh(new THREE.BoxGeometry(0.24, beamD - 0.18, 0.028), mats.plate);
    tabM.position.set(colFaceX + CLR + 0.12, 0, beamTw / 2 + CLR + 0.014);
    tabM.castShadow = true;
    tabM.receiveShadow = true;
    cpG.add(tabM);
    registerPart({
      id: 'continuity-and-tab',
      category: 'plate',
      nameFa: 'ورق‌های پیوستگی ستون و ورق برشی جان',
      nameEn: 'Column Continuity Plates & Web Shear Tab',
      std: 'ASTM A572 Gr.50',
      roleFa: 'تقویت موضعی بال و جان ستون در تراز بال تیر و نگهداری تیر حین نصب.',
      roleEn: 'Reinforces column flanges at beam-flange levels and supports beam erection.',
      noteFa: 'ورق‌های پیوستگی دارای گوشه‌های پخ‌خورده برای پرهیز از ناحیه k-area هستند.',
      noteEn: 'Continuity plates have clipped corners to stay clear of the column k-area.',
      group: cpG,
      explode: [0.15, 0, 0.45],
      appearStep: 1,
    });

    const eBolts: [number, number, number][] = [
      [colFaceX + 0.14, 0.16, 0.014],
      [colFaceX + 0.14, 0, 0.014],
      [colFaceX + 0.14, -0.16, 0.014],
    ];
    registerPart({
      id: 'erection-bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های مونتاژ ورق برشی (۳ عدد)',
      nameEn: 'Shear Tab Erection Bolts',
      std: 'ASTM F3125 A325',
      roleFa: 'تثبیت و هم‌ترازی تیر RBS در کارگاه پیش از اجرای جوش‌های نفوذ کامل.',
      roleEn: 'Holds the RBS beam aligned in the field prior to CJP flange/web welding.',
      noteFa: 'انتقال برش نهایی توسط جوش جان تکمیل می‌شود.',
      noteEn: 'Final seismic web shear is carried by the CJP web weld.',
      group: createBoltGroup(eBolts, [0, 0, 1], beamTw + 0.028 + CLR, 0.018, mats),
      explode: [0.35, 0, 0.55],
      appearStep: 2,
    });

    const weldG = new THREE.Group();
    const cjpTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, beamTf + 0.008, beamW), mats.weld);
    cjpTop.position.set(colFaceX + 0.014, beamD / 2 - beamTf / 2, 0);
    const cjpBot = new THREE.Mesh(new THREE.BoxGeometry(0.036, beamTf + 0.008, beamW), mats.weld);
    cjpBot.position.set(colFaceX + 0.014, -(beamD / 2 - beamTf / 2), 0);
    const cjpWeb = new THREE.Mesh(new THREE.BoxGeometry(0.032, beamD - 2 * beamTf - 0.06, beamTw + 0.016), mats.weld);
    cjpWeb.position.set(colFaceX + 0.014, 0, 0);
    [cjpTop, cjpBot, cjpWeb].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      weldG.add(m);
    });
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش‌های نفوذ کامل CJP بال و جان (Demand-Critical)',
      nameEn: 'Demand-Critical CJP Flange & Web Welds',
      std: 'AWS D1.8 / E70TG-K2',
      roleFa: 'انتقال لنگر محدودشده توسط فیوز RBS بدون شکست ترد.',
      roleEn: 'Transfers capacity-limited moment safely without brittle weld fracture.',
      noteFa: 'الکترود با چقرمگی ضربه‌ای بالا و بازرسی ۱۰۰٪ UT الزامی است.',
      noteEn: 'Requires Charpy-tough filler metal and 100% ultrasonic inspection.',
      group: weldG,
      explode: [0.45, 0, 0],
      appearStep: 3,
      structuralRole: 'tension',
    });

    addMomentForceArrows(1.1);
  }

  // =========================================================================
  // 4. BOLTED FLANGE PLATE (BFP) — Fixed symmetric shear tab welds
  // =========================================================================
  else if (connId === 'flange-plate') {
    const fpL = 0.85;
    const fpT = 0.042;
    const fpW = beamW + 0.02;

    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون فولادی',
      nameEn: 'Steel Column',
      std: 'ASTM A992',
      roleFa: 'تکیه‌گاه اصلی و دریافت‌کننده لنگر و برش.',
      roleEn: 'Primary support receiving moment and shear from plates.',
      noteFa: 'ورق‌های بال در کارخانه به ستون جوش می‌شوند.',
      noteEn: 'Flange plates are shop-welded to the column flange.',
      group: createRoundedISection(colH, colD, colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
      structuralRole: 'shear',
    });

    const fpG = new THREE.Group();
    const fpTop = new THREE.Mesh(new THREE.BoxGeometry(fpL, fpT, fpW), mats.plate);
    fpTop.position.set(colFaceX + CLR + fpL / 2, beamD / 2 + CLR + fpT / 2, 0);
    const fpBot = new THREE.Mesh(new THREE.BoxGeometry(fpL, fpT, fpW), mats.plate);
    fpBot.position.set(colFaceX + CLR + fpL / 2, -(beamD / 2 + CLR + fpT / 2), 0);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.32, beamD - 0.18, 0.032), mats.stiffener);
    tab.position.set(colFaceX + CLR + 0.16, 0, beamTw / 2 + CLR + 0.016);
    [fpTop, fpBot, tab].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      fpG.add(m);
    });
    registerPart({
      id: 'flange-plates',
      splitAxis: 'y',
      category: 'plate',
      nameFa: 'ورق‌های بال و ورق برشی جان',
      nameEn: 'Top/Bottom Flange Plates & Shear Tab',
      std: 'ASTM A572 Gr.50',
      roleFa: 'ورق‌های بال لنگر خمشی و ورق جان نیروی برشی را به ستون منتقل می‌کنند.',
      roleEn: 'Flange plates transmit bending couple while the shear tab carries gravity shear.',
      noteFa: 'حذف کامل جوشکاری کارگاهی روی تیر.',
      noteEn: 'Eliminates all field welding on the beam.',
      group: fpG,
      explode: [0, 0.25, 0],
      appearStep: 1,
      structuralRole: 'tension',
    });

    const weldG = new THREE.Group();
    weldG.add(
      createFilletWeld(fpW, 0.035, 'z', colFaceX + CLR, beamD / 2 + CLR + fpT, 0, 0, mats.weld),
      createFilletWeld(fpW, 0.035, 'z', colFaceX + CLR, -(beamD / 2 + CLR + fpT), 0, -Math.PI / 2, mats.weld),
      createFilletWeld(beamD - 0.18, 0.024, 'y', colFaceX + CLR, 0, beamTw / 2 + CLR + 0.032, 0, mats.weld),
      createFilletWeld(beamD - 0.18, 0.024, 'y', colFaceX + CLR, 0, beamTw / 2 + CLR, Math.PI / 2, mats.weld)
    );
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش‌های CJP ورق‌های بال و جوش دوطرفه جان',
      nameEn: 'Shop CJP Flange & Double Shear-Tab Welds',
      std: 'AWS D1.1',
      roleFa: 'انتقال کامل نیروی محوری ورق‌های بال و برش ورق جان به بال ستون.',
      roleEn: 'Transfers full flange axial load and web shear into the column flange.',
      noteFa: 'اجرای کارخانه‌ای با تست UT.',
      noteEn: 'Shop-welded with UT inspection.',
      group: weldG,
      explode: [0.15, 0, 0],
      appearStep: 2,
    });

    const beam = createRoundedISection(beamL, beamD, beamW, beamTf, beamTw, 'x', mats.steelBeam);
    beam.position.x = colFaceX + 0.04 + beamL / 2;
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر فولادی',
      nameEn: 'Steel Beam',
      std: 'ASTM A992',
      roleFa: 'انتقال بارهای خمشی و برشی از طریق پیچ‌های بال و جان.',
      roleEn: 'Transfers bending and shear through high-strength flange and web bolts.',
      noteFa: 'فاصله خالی حدود ۲ تا ۴ سانتی‌متر تا بال ستون.',
      noteEn: 'Includes standard 20–40 mm erection setback from column face.',
      group: beam,
      explode: [1.1, 0, 0],
      appearStep: 3,
      assembleStep: 3,
      startOffset: [0.7, 0, 0],
      deformProfile: 'beam',
    });

    const fBolts: [number, number, number][] = [];
    [colFaceX + 0.22, colFaceX + 0.46, colFaceX + 0.7].forEach((x) => {
      [-0.13, 0.13].forEach((z) => {
        fBolts.push([x, beamD / 2 + fpT / 2 - beamTf / 2, z]);
        fBolts.push([x, -(beamD / 2 + fpT / 2 - beamTf / 2), z]);
      });
    });
    const allBolts = new THREE.Group();
    allBolts.add(
      createBoltGroup(fBolts, [0, 1, 0], fpT + beamTf + CLR, 0.022, mats),
      createBoltGroup(
        [
          [colFaceX + 0.18, 0.16, 0.014],
          [colFaceX + 0.18, 0, 0.014],
          [colFaceX + 0.18, -0.16, 0.014],
        ],
        [0, 0, 1],
        beamTw + 0.032 + CLR,
        0.02,
        mats
      )
    );
    registerPart({
      id: 'bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های برشی بال و جان (۱۵ عدد)',
      nameEn: 'Flange & Web High-Strength Bolts (15)',
      std: 'ASTM F3125 A490',
      roleFa: 'انتقال نیروی کششی/فشاری بال‌ها و برش جان از طریق برش پیچ‌ها.',
      roleEn: 'Carries flange couple and web vertical reaction in bolt shear.',
      noteFa: 'پیچ‌های پیش‌تنیده پرمقاومت.',
      noteEn: 'Pretensioned ASTM F3125 A490 fasteners.',
      group: allBolts,
      explode: [0.5, 0.3, 0],
      appearStep: 5,
      structuralRole: 'tension',
    });
    addMomentForceArrows();
  }

  // =========================================================================
  // 5. DIRECT WELDED (WUF-W) — Fixed missing shear tab erection bolts!
  // =========================================================================
  else if (connId === 'direct-welded') {
    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون فولادی',
      nameEn: 'Steel Column',
      std: 'ASTM A992',
      roleFa: 'دریافت مستقیم تنش‌های بال تیر از طریق جوش CJP.',
      roleEn: 'Directly receives beam flange stresses via full-penetration welds.',
      noteFa: 'نیاز به بررسی ورق پیوستگی در قاب لرزه‌ای.',
      noteEn: 'Check continuity plate requirements per AISC 360 J10.',
      group: createRoundedISection(colH, colD, colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
      structuralRole: 'shear',
    });

    const tabG = new THREE.Group();
    const tabM = new THREE.Mesh(new THREE.BoxGeometry(0.26, beamD - 0.18, 0.03), mats.plate);
    tabM.position.set(colFaceX + CLR + 0.13, 0, beamTw / 2 + CLR + 0.015);
    tabM.castShadow = true;
    tabM.receiveShadow = true;
    tabG.add(tabM);
    registerPart({
      id: 'shear-tab',
      category: 'plate',
      nameFa: 'ورق برشی جان (Shear Tab)',
      nameEn: 'Web Shear Tab',
      std: 'ASTM A36',
      roleFa: 'نگهداری موقت تیر هنگام نصب و مشارکت در انتقال برش جان.',
      roleEn: 'Supports beam erection and assists web shear transfer.',
      noteFa: 'در WUF-W جان تیر نیز جوش می‌شود.',
      noteEn: 'In WUF-W the beam web is also fully welded.',
      group: tabG,
      explode: [0.25, 0, 0.3],
      appearStep: 1,
    });

    const beam = createRoundedISection(beamL, beamD, beamW, beamTf, beamTw, 'x', mats.steelBeam);
    beam.position.x = colFaceX + 0.025 + beamL / 2;
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر فولادی با پخ بال',
      nameEn: 'Beveled Steel Beam',
      std: 'ASTM A992',
      roleFa: 'انتقال مستقیم لنگر و برش به ستون.',
      roleEn: 'Transfers moment and shear directly through CJP welds.',
      noteFa: 'دارای سوراخ دسترسی جوش در جان برای اجرای جوش CJP.',
      noteEn: 'Detailed with AISC 358 weld access holes.',
      group: beam,
      explode: [1.05, 0, 0],
      appearStep: 2,
      deformProfile: 'beam',
    });

    const eBolts: [number, number, number][] = [
      [colFaceX + 0.14, 0.16, 0.015],
      [colFaceX + 0.14, 0, 0.015],
      [colFaceX + 0.14, -0.16, 0.015],
    ];
    registerPart({
      id: 'erection-bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های مونتاژ جان (۳ عدد)',
      nameEn: 'Shear Tab Erection Bolts (3)',
      std: 'ASTM F3125 A325',
      roleFa: 'تثبیت و هم‌ترازی تیر روی ورق برشی پیش از اجرای جوشکاری کارگاهی.',
      roleEn: 'Pins the beam to the shear tab prior to field CJP welding.',
      noteFa: 'برای سرعت و ایمنی نصب کارگاهی الزامی است.',
      noteEn: 'Essential for safe crane release during field fit-up.',
      group: createBoltGroup(eBolts, [0, 0, 1], beamTw + 0.03 + CLR, 0.018, mats),
      explode: [0.35, 0, 0.55],
      appearStep: 2,
    });

    const backG = new THREE.Group();
    const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, beamW + 0.04), mats.stiffener);
    bTop.position.set(colFaceX + CLR + 0.035, beamD / 2 - beamTf - 0.012, 0);
    const bBot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, beamW + 0.04), mats.stiffener);
    bBot.position.set(colFaceX + CLR + 0.035, -beamD / 2 - 0.012, 0);
    [bTop, bBot].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      backG.add(m);
    });
    registerPart({
      id: 'backing',
      category: 'stiffener',
      nameFa: 'تسمه‌های پشت‌بند جوش (Backing Bars)',
      nameEn: 'Steel Backing Bars',
      std: 'ASTM A36',
      roleFa: 'پشتیبانی از حوضچه مذاب در اجرای جوش شیاری نفوذ کامل.',
      roleEn: 'Supports molten weld root during CJP groove welding.',
      noteFa: 'تسمه بال پایین پس از جوشکاری در SMF برداشته می‌شود.',
      noteEn: 'Bottom backing bar is removed and backgouged in SMF joints.',
      group: backG,
      explode: [0.3, -0.25, 0],
      appearStep: 3,
    });

    const weldG = new THREE.Group();
    const cjpTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, beamTf + 0.008, beamW), mats.weld);
    cjpTop.position.set(colFaceX + 0.015, beamD / 2 - beamTf / 2, 0);
    const cjpBot = new THREE.Mesh(new THREE.BoxGeometry(0.036, beamTf + 0.008, beamW), mats.weld);
    cjpBot.position.set(colFaceX + 0.015, -(beamD / 2 - beamTf / 2), 0);
    cjpTop.castShadow = true;
    cjpBot.castShadow = true;
    weldG.add(
      cjpTop,
      cjpBot,
      createFilletWeld(beamD - 0.18, 0.028, 'y', colFaceX + 0.26, 0, beamTw / 2 + 0.018, 0, mats.weld)
    );
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش‌های نفوذ کامل CJP بال و جوش جان',
      nameEn: 'CJP Flange Welds & Web Weld',
      std: 'AWS D1.8 / E70TG-K2',
      roleFa: 'انتقال مستقیم و کامل لنگر خمشی و نیروی برشی.',
      roleEn: 'Transfers 100% moment and web shear directly into column.',
      noteFa: 'الکترود با چقرمگی ضربه‌ای بالا الزامی است.',
      noteEn: 'Demand-critical notch-tough filler metal required.',
      group: weldG,
      explode: [0.5, 0, 0],
      appearStep: 4,
      structuralRole: 'tension',
    });
    addMomentForceArrows();
  }

  // =========================================================================
  // 6. CONTINUITY PLATE CONNECTION — Fixed symmetric top/bottom welds!
  // =========================================================================
  else if (connId === 'continuity-plate') {
    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون فولادی',
      nameEn: 'Steel Column',
      std: 'ASTM A992',
      roleFa: 'دریافت نیروهای متمرکز بال‌های تیر.',
      roleEn: 'Receives concentrated flange tension and compression.',
      noteFa: 'در صورت نازک بودن بال ستون، ورق پیوستگی الزامی است.',
      noteEn: 'Continuity plates prevent flange bending and web crippling.',
      group: createRoundedISection(colH, colD, colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
      structuralRole: 'shear',
    });

    const cpG = new THREE.Group();
    const cpW = (colW - colTw) / 2 - 0.012;
    const cpD = colD - 2 * colTf - 2 * CLR;
    [beamD / 2 - beamTf / 2, -(beamD / 2 - beamTf / 2)].forEach((y) => {
      [colTw / 2 + CLR + cpW / 2, -(colTw / 2 + CLR + cpW / 2)].forEach((z) => {
        const m = createClippedPlate(cpD, cpW, 0.044, 0.04, mats.plate);
        m.rotation.x = Math.PI / 2;
        m.position.set(0, y, z);
        cpG.add(m);
      });
    });
    registerPart({
      id: 'continuity-plates',
      category: 'plate',
      nameFa: 'ورق‌های پیوستگی جان ستون (پخ‌خورده)',
      nameEn: 'Clipped Column Continuity Plates',
      std: 'ASTM A572 Gr.50',
      roleFa: 'جلوگیری از خمش موضعی بال ستون، تسلیم و لهیدگی جان ستون.',
      roleEn: 'Prevents column flange local bending, web yielding, and crippling.',
      noteFa: 'گوشه‌های داخلی برای عبور از k-area پخ زده شده‌اند.',
      noteEn: 'Clipped inner corners avoid welding in the brittle k-area.',
      group: cpG,
      explode: [0, 0, 0.55],
      appearStep: 1,
      structuralRole: 'tension',
    });

    const weldG = new THREE.Group();
    [beamD / 2 - beamTf / 2, -(beamD / 2 - beamTf / 2)].forEach((y) => {
      // Top & bottom symmetric welds at both inner column flanges + web
      weldG.add(
        createFilletWeld(colW - 0.08, 0.024, 'z', colFaceX - colTf - CLR, y + 0.022, 0, Math.PI / 2, mats.weld),
        createFilletWeld(colW - 0.08, 0.024, 'z', colFaceX - colTf - CLR, y - 0.022, 0, Math.PI, mats.weld),
        createFilletWeld(cpD - 0.08, 0.02, 'x', 0, y + 0.022, colTw / 2 + CLR, 0, mats.weld),
        createFilletWeld(cpD - 0.08, 0.02, 'x', 0, y + 0.022, -(colTw / 2 + CLR), Math.PI / 2, mats.weld)
      );
    });
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش‌های ورق پیوستگی به بال و جان ستون',
      nameEn: 'Continuity Plate Flange & Web Welds',
      std: 'AWS D1.1',
      roleFa: 'انتقال نیروی متمرکز بال ستون به ورق پیوستگی و جان.',
      roleEn: 'Transfers concentrated flange loads into continuity plates and web.',
      noteFa: 'اتصال به بال ستون با جوش CJP و به جان با جوش گوشه دوطرفه.',
      noteEn: 'CJP welds to column flanges and double fillet welds to web.',
      group: weldG,
      explode: [0, 0, 0.35],
      appearStep: 2,
    });

    const beam = createRoundedISection(beamL, beamD, beamW, beamTf, beamTw, 'x', mats.steelBeam);
    beam.position.x = colFaceX + CLR + beamL / 2;
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر فولادی (اتصال خمشی)',
      nameEn: 'Moment-Connected Beam',
      std: 'ASTM A992',
      roleFa: 'اعمال زوج نیروی کششی و فشاری در تراز ورق‌های پیوستگی.',
      roleEn: 'Applies flange couple directly in line with continuity plates.',
      noteFa: 'هم‌ترازی دقیق بال تیر و ورق پیوستگی.',
      noteEn: 'Exact alignment with continuity plates is mandatory.',
      group: beam,
      explode: [1.0, 0, 0],
      appearStep: 3,
      deformProfile: 'beam',
    });
    addMomentForceArrows();
  }

  // =========================================================================
  // 7. DOUBLER PLATE CONNECTION — Fixed full 4-edge perimeter welds!
  // =========================================================================
  else if (connId === 'doubler-plate') {
    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون فولادی (چشمه اتصال)',
      nameEn: 'Steel Column (Panel Zone)',
      std: 'ASTM A992',
      roleFa: 'تحمل برش بزرگ چشمه اتصال ناشی از لنگرهای متضاد تیر.',
      roleEn: 'Resists intense panel-zone shear from opposing beam flanges.',
      noteFa: 'ناحیه بین دو ورق پیوستگی.',
      noteEn: 'Panel zone bounded by continuity plates.',
      group: createRoundedISection(colH, colD, colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
      structuralRole: 'shear',
    });

    const cpG = new THREE.Group();
    const cpW = (colW - colTw) / 2 - 0.012;
    const cpD = colD - 2 * colTf - 2 * CLR;
    [beamD / 2 - beamTf / 2, -(beamD / 2 - beamTf / 2)].forEach((y) => {
      [colTw / 2 + CLR + cpW / 2, -(colTw / 2 + CLR + cpW / 2)].forEach((z) => {
        const m = createClippedPlate(cpD, cpW, 0.042, 0.035, mats.stiffener);
        m.rotation.x = Math.PI / 2;
        m.position.set(0, y, z);
        cpG.add(m);
      });
    });
    registerPart({
      id: 'continuity-plates',
      category: 'stiffener',
      nameFa: 'ورق‌های پیوستگی بالا و پایین',
      nameEn: 'Top & Bottom Continuity Plates',
      std: 'ASTM A572 Gr.50',
      roleFa: 'محصور کردن چشمه اتصال.',
      roleEn: 'Frames top and bottom boundaries of the panel zone.',
      noteFa: 'مرز بالا و پایین ورق مضاعف.',
      noteEn: 'Anchors upper and lower edges of doubler plate.',
      group: cpG,
      explode: [0, 0.35, 0.3],
      appearStep: 1,
    });

    const dpG = new THREE.Group();
    const dpH = beamD - 2 * beamTf - 0.01;
    const dpM = new THREE.Mesh(new THREE.BoxGeometry(cpD - 0.02, dpH, 0.04), mats.plate);
    dpM.position.set(0, 0, colTw / 2 + CLR + 0.02);
    dpM.castShadow = true;
    dpM.receiveShadow = true;
    dpG.add(dpM);
    registerPart({
      id: 'doubler-plate',
      category: 'plate',
      nameFa: 'ورق مضاعف جان ستون',
      nameEn: 'Column Web Doubler Plate',
      std: 'ASTM A572 Gr.50',
      roleFa: 'افزایش ضخامت مؤثر جان ستون و تأمین ظرفیت برشی چشمه اتصال.',
      roleEn: 'Increases effective column web thickness per AISC 360 J10.6.',
      noteFa: 'مطابق AISC 360 J10.6.',
      noteEn: 'Sized for panel-zone shear deficiency.',
      group: dpG,
      explode: [0, 0, 0.75],
      appearStep: 2,
      structuralRole: 'shear',
    });

    const weldG = new THREE.Group();
    weldG.add(
      createFilletWeld(dpH - 0.02, 0.026, 'y', cpD / 2 - 0.01, 0, colTw / 2 + 0.044, 0, mats.weld),
      createFilletWeld(dpH - 0.02, 0.026, 'y', -(cpD / 2 - 0.01), 0, colTw / 2 + 0.044, Math.PI / 2, mats.weld),
      createFilletWeld(cpD - 0.04, 0.022, 'x', 0, dpH / 2 - 0.008, colTw / 2 + 0.044, -Math.PI / 2, mats.weld),
      createFilletWeld(cpD - 0.04, 0.022, 'x', 0, -(dpH / 2 - 0.008), colTw / 2 + 0.044, 0, mats.weld)
    );
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش‌های پیرامونی ورق مضاعف (۴ لبه)',
      nameEn: 'Four-Sided Doubler Perimeter Welds',
      std: 'AWS D1.1',
      roleFa: 'عملکرد یکپارچه ورق مضاعف با جان، بال‌ها و ورق‌های پیوستگی ستون.',
      roleEn: 'Develops composite shear transfer along all four panel-zone edges.',
      noteFa: 'جوش پیوسته در هر چهار لبه.',
      noteEn: 'Continuous perimeter welds along flanges and continuity plates.',
      group: weldG,
      explode: [0, 0, 0.55],
      appearStep: 3,
    });

    const beam = createRoundedISection(beamL, beamD, beamW, beamTf, beamTw, 'x', mats.steelBeam);
    beam.position.x = colFaceX + CLR + beamL / 2;
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر فولادی',
      nameEn: 'Moment Beam',
      std: 'ASTM A992',
      roleFa: 'انتقال لنگر خمشی و ایجاد برش در چشمه اتصال.',
      roleEn: 'Applies moment demand to the reinforced panel zone.',
      noteFa: 'اتصال گیردار به ستون.',
      noteEn: 'Rigidly connected to column flange.',
      group: beam,
      explode: [1.0, 0, 0],
      appearStep: 4,
      deformProfile: 'beam',
    });
    addMomentForceArrows();
  }

  // =========================================================================
  // 8. DOUBLE CLIP ANGLE SHEAR CONNECTION
  // =========================================================================
  else if (connId === 'shear-angle') {
    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون فولادی',
      nameEn: 'Steel Column',
      std: 'ASTM A992',
      roleFa: 'تکیه‌گاه ساده و دریافت‌کننده نیروی برشی.',
      roleEn: 'Simple gravity support receiving vertical beam shear.',
      noteFa: 'اتصال به بال ستون.',
      noteEn: 'Connected on the column flange face.',
      group: createRoundedISection(colH, colD, colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
    });

    const beam = createRoundedISection(beamL, beamD, beamW, beamTf, beamTw, 'x', mats.steelBeam);
    beam.position.x = colFaceX + 0.04 + beamL / 2;
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر فولادی (تکیه‌گاه ساده)',
      nameEn: 'Simply Supported Beam',
      std: 'ASTM A992',
      roleFa: 'انتقال بار ثقلی به‌صورت برش انتهایی با آزادی دوران.',
      roleEn: 'Transfers gravity shear with pinned rotational freedom.',
      noteFa: 'دارای فاصله آزاد از بال ستون.',
      noteEn: 'Clear setback prevents flange binding during rotation.',
      group: beam,
      explode: [1.0, 0, 0],
      appearStep: 0,
      deformProfile: 'beam',
    });

    const angG = new THREE.Group();
    const a1 = createAngleSection(beamD - 0.18, 0.24, 0.2, 0.028, 'y', mats.plate);
    a1.position.set(colFaceX + CLR, 0, beamTw / 2 + CLR);
    const a2 = createAngleSection(beamD - 0.18, 0.24, 0.2, 0.028, 'y', mats.plate);
    a2.scale.z = -1;
    a2.position.set(colFaceX + CLR, 0, -(beamTw / 2 + CLR));
    angG.add(a1, a2);
    registerPart({
      id: 'angles',
      splitAxis: 'z',
      category: 'plate',
      nameFa: 'جفت نبشی جان (Double Clip Angles)',
      nameEn: 'Double Clip Angles (2L)',
      std: 'ASTM A36',
      roleFa: 'انتقال نیروی برشی جان تیر به بال ستون با انعطاف‌پذیری دورانی.',
      roleEn: 'Transfers concentric web shear while flexing cleanly for rotation.',
      noteFa: 'نبشی نباید بیش‌ازحد ضخیم باشد.',
      noteEn: 'Keep angle thickness modest to preserve pinned ductility.',
      group: angG,
      explode: [0, 0, 0.45],
      appearStep: 1,
      structuralRole: 'shear',
    });

    const wPos: [number, number, number][] = [
      [colFaceX + 0.14, 0.16, 0],
      [colFaceX + 0.14, 0, 0],
      [colFaceX + 0.14, -0.16, 0],
    ];
    registerPart({
      id: 'web-bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های جان تیر (برش دوطرفه)',
      nameEn: 'Web Bolts (Double Shear)',
      std: 'ASTM F3125 A325',
      roleFa: 'انتقال برش جان تیر به هر دو نبشی در دو صفحه برش.',
      roleEn: 'Carries beam reaction across two shear planes.',
      noteFa: 'ظرفیت دو برابر نسبت به برش یک‌طرفه.',
      noteEn: 'Double shear capacity vs. single-plate connections.',
      group: createBoltGroup(wPos, [0, 0, 1], beamTw + 2 * (0.028 + CLR), 0.02, mats),
      explode: [0.45, 0, 0.55],
      appearStep: 2,
    });

    const cPos: [number, number, number][] = [];
    [0.16, 0, -0.16].forEach((y) => {
      [-0.12, 0.12].forEach((z) => cPos.push([colFaceX + (CLR + 0.028 - colTf) / 2, y, z]));
    });
    registerPart({
      id: 'col-bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های بال ستون (۶ عدد)',
      nameEn: 'Column Flange Bolts (6)',
      std: 'ASTM F3125 A325',
      roleFa: 'انتقال نیروی برشی از نبشی‌ها به بال ستون.',
      roleEn: 'Transfers vertical shear symmetrically into the column flange.',
      noteFa: 'چیدمان متقارن.',
      noteEn: 'Symmetric bolt gauge pattern.',
      group: createBoltGroup(cPos, [1, 0, 0], colTf + 0.028 + CLR, 0.02, mats),
      explode: [0.1, 0, 0],
      appearStep: 3,
    });
    addShearForceArrows();
  }

  // =========================================================================
  // 9. SINGLE-PLATE SHEAR TAB — Fixed symmetric double-sided fillet welds!
  // =========================================================================
  else if (connId === 'shear-tab') {
    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون فولادی',
      nameEn: 'Steel Column',
      std: 'ASTM A992',
      roleFa: 'تکیه‌گاه ساده تیر.',
      roleEn: 'Simple column support.',
      noteFa: 'ورق برشی در کارخانه جوش می‌شود.',
      noteEn: 'Shear tab is shop-welded before shipping.',
      group: createRoundedISection(colH, colD, colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
    });

    const tabG = new THREE.Group();
    const tabM = new THREE.Mesh(new THREE.BoxGeometry(0.28, beamD - 0.18, 0.032), mats.plate);
    tabM.position.set(colFaceX + CLR + 0.14, 0, beamTw / 2 + CLR + 0.016);
    tabM.castShadow = true;
    tabM.receiveShadow = true;
    tabG.add(tabM);
    registerPart({
      id: 'shear-tab',
      category: 'plate',
      nameFa: 'تک‌ورق برشی (Shear Tab)',
      nameEn: 'Single-Plate Shear Tab',
      std: 'ASTM A36',
      roleFa: 'انتقال اقتصادی نیروی برشی تیر به ستون.',
      roleEn: 'Economical single-plate vertical shear connector.',
      noteFa: 'ضخامت ورق برای شکل‌پذیری دورانی محدود می‌شود.',
      noteEn: 'Thickness limited per AISC Part 10 for rotational ductility.',
      group: tabG,
      explode: [0.25, 0, 0.35],
      appearStep: 1,
      structuralRole: 'shear',
    });

    const weldG = new THREE.Group();
    weldG.add(
      createFilletWeld(beamD - 0.18, 0.026, 'y', colFaceX + CLR, 0, beamTw / 2 + CLR + 0.032, 0, mats.weld),
      createFilletWeld(beamD - 0.18, 0.026, 'y', colFaceX + CLR, 0, beamTw / 2 + CLR, Math.PI / 2, mats.weld)
    );
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش گوشه دوطرفه به ستون',
      nameEn: 'Double-Sided Shop Fillet Welds',
      std: 'AWS D1.1',
      roleFa: 'انتقال برش و لنگر خروج از مرکزیت ورق به ستون.',
      roleEn: 'Symmetric fillet welds sized to exceed plate yield capacity.',
      noteFa: 'اجرای کارخانه‌ای دوطرفه.',
      noteEn: 'Double-sided shop welds prevent out-of-plane tear.',
      group: weldG,
      explode: [0.1, 0, 0.2],
      appearStep: 2,
    });

    const beam = createRoundedISection(beamL, beamD, beamW, beamTf, beamTw, 'x', mats.steelBeam);
    beam.position.x = colFaceX + 0.04 + beamL / 2;
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر فولادی',
      nameEn: 'Simply Supported Beam',
      std: 'ASTM A992',
      roleFa: 'انتقال بار ثقلی به ورق برشی.',
      roleEn: 'Drops rapidly beside the shear tab in field erection.',
      noteFa: 'نصب سریع در کارگاه.',
      noteEn: 'Fastest simple beam field erection.',
      group: beam,
      explode: [1.0, 0, 0],
      appearStep: 3,
      deformProfile: 'beam',
    });

    const bPos: [number, number, number][] = [
      [colFaceX + 0.16, 0.17, 0.016],
      [colFaceX + 0.16, 0, 0.016],
      [colFaceX + 0.16, -0.17, 0.016],
    ];
    registerPart({
      id: 'bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های برشی جان (۳ عدد)',
      nameEn: 'Shear Tab Bolts (3)',
      std: 'ASTM F3125 A325',
      roleFa: 'انتقال برش یک‌طرفه از جان تیر به ورق برشی.',
      roleEn: 'Single-shear vertical bolt group.',
      noteFa: 'نصب سریع کارگاهی.',
      noteEn: 'Snug-tightened in non-seismic gravity frames.',
      group: createBoltGroup(bPos, [0, 0, 1], beamTw + 0.032 + CLR, 0.022, mats),
      explode: [0.45, 0, 0.5],
      appearStep: 4,
    });
    addShearForceArrows();
  }

  // =========================================================================
  // 10. SIMPLE END PLATE
  // =========================================================================
  else if (connId === 'simple-end-plate') {
    const epT = 0.028;
    const epH = beamD - 0.18;
    const epW = 0.34;

    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون فولادی',
      nameEn: 'Steel Column',
      std: 'ASTM A992',
      roleFa: 'تکیه‌گاه ساده.',
      roleEn: 'Simple column support.',
      noteFa: 'سوراخ‌کاری شده در بال.',
      noteEn: 'Pre-drilled column flange holes.',
      group: createRoundedISection(colH, colD, colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
    });

    const beam = createRoundedISection(beamL, beamD, beamW, beamTf, beamTw, 'x', mats.steelBeam);
    beam.position.x = colFaceX + CLR + epT + CLR + beamL / 2;
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر فولادی',
      nameEn: 'Steel Beam',
      std: 'ASTM A992',
      roleFa: 'انتقال برش انتهایی.',
      roleEn: 'Precision-cut beam transferring end shear.',
      noteFa: 'طول تیر باید دقیق برش بخورد.',
      noteEn: 'Requires accurate span-length fabrication.',
      group: beam,
      explode: [1.05, 0, 0],
      appearStep: 0,
      assembleStep: 3,
      startOffset: [0.8, 0, 0],
      deformProfile: 'beam',
    });

    const epG = new THREE.Group();
    const epM = new THREE.Mesh(new THREE.BoxGeometry(epT, epH, epW), mats.plate);
    epM.castShadow = true;
    epM.receiveShadow = true;
    epG.add(epM);
    epG.position.x = colFaceX + CLR + epT / 2;
    registerPart({
      id: 'end-plate',
      category: 'plate',
      nameFa: 'ورق انتهایی کوتاه و نازک',
      nameEn: 'Partial-Depth Shear End Plate',
      std: 'ASTM A36',
      roleFa: 'انتقال برش جان تیر با حفظ انعطاف‌پذیری مفصلی.',
      roleEn: 'Thin flexible shear plate detached from beam flanges.',
      noteFa: 'به بال‌های تیر متصل نمی‌شود.',
      noteEn: 'Never welded to top or bottom beam flanges.',
      group: epG,
      explode: [0.45, 0, 0],
      appearStep: 1,
      assembleStep: 3,
      startOffset: [0.8, 0, 0],
      structuralRole: 'shear',
    });

    const weldG = new THREE.Group();
    weldG.add(
      createFilletWeld(epH - 0.02, 0.022, 'y', colFaceX + CLR + epT + CLR, 0, beamTw / 2, 0, mats.weld),
      createFilletWeld(epH - 0.02, 0.022, 'y', colFaceX + CLR + epT + CLR, 0, -beamTw / 2, Math.PI / 2, mats.weld)
    );
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش گوشه جان تیر',
      nameEn: 'Web Fillet Welds',
      std: 'AWS D1.1',
      roleFa: 'اتصال کارخانه‌ای ورق انتهایی به جان تیر.',
      roleEn: 'Shop double-sided fillet welds strictly on beam web.',
      noteFa: 'هرگز به بال‌های تیر جوش نشود.',
      noteEn: 'Keep clear of flanges to preserve pinned behavior.',
      group: weldG,
      explode: [0.7, 0, 0],
      appearStep: 2,
      assembleStep: 3,
      startOffset: [0.8, 0, 0],
    });

    const bPos: [number, number, number][] = [];
    [0.16, 0, -0.16].forEach((y) => {
      [-0.11, 0.11].forEach((z) => bPos.push([colFaceX + (epT + CLR - colTf) / 2, y, z]));
    });
    registerPart({
      id: 'bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های اتصال به ستون (۶ عدد)',
      nameEn: 'End-Plate Shear Bolts (6)',
      std: 'ASTM F3125 A325',
      roleFa: 'انتقال برش به بال ستون.',
      roleEn: 'Two vertical rows of shear bolts to column flange.',
      noteFa: 'چیدمان دو ستونی متقارن.',
      noteEn: 'Symmetric two-column bolt pattern.',
      group: createBoltGroup(bPos, [1, 0, 0], epT + colTf + CLR, 0.02, mats),
      explode: [0.05, 0, 0],
      appearStep: 3,
    });
    addShearForceArrows();
  }

  // =========================================================================
  // 11. STIFFENED SEAT CONNECTION — Fixed bottom bolts & symmetric welds!
  // =========================================================================
  else if (connId === 'seat-connection') {
    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون فولادی',
      nameEn: 'Steel Column',
      std: 'ASTM A992',
      roleFa: 'تکیه‌گاه ستون.',
      roleEn: 'Column shaft carrying seated beam reaction.',
      noteFa: 'نشیمن در کارخانه روی آن نصب می‌شود.',
      noteEn: 'Seat and stiffener are shop-welded.',
      group: createRoundedISection(colH, colD, colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
    });

    const seatG = new THREE.Group();
    const seatAng = createAngleSection(beamW + 0.04, 0.34, 0.26, 0.036, 'z', mats.plate);
    seatAng.scale.y = -1;
    seatAng.position.set(colFaceX + CLR, -(beamD / 2 + CLR), 0);
    const stiff = createTriangularStiffener(0.3, 0.34, 0.032, mats.stiffener);
    stiff.scale.y = -1;
    stiff.position.set(colFaceX + CLR, -(beamD / 2 + 0.036 + CLR), 0);
    seatG.add(seatAng, stiff);
    registerPart({
      id: 'seat',
      category: 'plate',
      nameFa: 'نبشی نشیمن و سخت‌کننده زیرین',
      nameEn: 'Stiffened Seat Angle',
      std: 'ASTM A36',
      roleFa: 'تحمل کل واکنش برشی تکیه‌گاهی تیر.',
      roleEn: 'Carries full beam vertical reaction via bottom-flange bearing.',
      noteFa: 'ایمنی بسیار بالا هنگام نصب تیر.',
      noteEn: 'Provides a positive erection ledge during crane placement.',
      group: seatG,
      explode: [0.25, -0.45, 0],
      appearStep: 1,
      structuralRole: 'shear',
    });

    const weldG = new THREE.Group();
    weldG.add(
      createFilletWeld(0.34, 0.026, 'y', colFaceX + CLR, -beamD / 2 - 0.2, 0.016, 0, mats.weld),
      createFilletWeld(0.34, 0.026, 'y', colFaceX + CLR, -beamD / 2 - 0.2, -0.016, Math.PI / 2, mats.weld),
      createFilletWeld(beamW + 0.04, 0.024, 'z', colFaceX + CLR, -beamD / 2 - 0.036, 0, -Math.PI / 2, mats.weld)
    );
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش‌های دوطرفه نشیمن و سخت‌کننده به ستون',
      nameEn: 'Symmetric Seat & Stiffener Welds',
      std: 'AWS D1.1',
      roleFa: 'انتقال نیروی برشی و لنگر خروج از مرکزیت نشیمن به ستون.',
      roleEn: 'Double-sided welds resist shear plus bearing eccentricity.',
      noteFa: 'اجرای کارخانه‌ای دوطرفه.',
      noteEn: 'Double-sided shop fillet welds.',
      group: weldG,
      explode: [0.1, -0.35, 0],
      appearStep: 2,
    });

    const beam = createRoundedISection(beamL, beamD, beamW, beamTf, beamTw, 'x', mats.steelBeam);
    beam.position.x = colFaceX + 0.04 + beamL / 2;
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر فولادی',
      nameEn: 'Seated Steel Beam',
      std: 'ASTM A992',
      roleFa: 'تکیه دادن مستقیم روی نشیمن.',
      roleEn: 'Rests on the horizontal seat leg; check web crippling.',
      noteFa: 'کنترل لهیدگی جان تیر الزامی است.',
      noteEn: 'Check web local yielding & crippling per AISC J10.',
      group: beam,
      explode: [1.0, 0.25, 0],
      appearStep: 3,
      deformProfile: 'beam',
    });

    // Added missing bottom-flange seat bolts!
    const botSeatBolts = createBoltGroup(
      [
        [colFaceX + 0.18, -(beamD / 2), -0.12],
        [colFaceX + 0.18, -(beamD / 2), 0.12],
      ],
      [0, 1, 0],
      beamTf + 0.045,
      0.018,
      mats
    );
    registerPart({
      id: 'seat-bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های اتصال بال پایینی به نشیمن',
      nameEn: 'Bottom-Flange Seat Bolts',
      std: 'ASTM F3125 A325',
      roleFa: 'تثبیت موقعیت افقی بال پایینی تیر روی نشیمن.',
      roleEn: 'Secures the seated beam bottom flange against sliding.',
      noteFa: 'دو عدد پیچ در بال پایینی تیر.',
      noteEn: 'Two bolts connect beam bottom flange to the seat leg.',
      group: botSeatBolts,
      explode: [0.35, -0.25, 0],
      appearStep: 3,
    });

    const topAng = createAngleSection(beamW, 0.2, 0.2, 0.022, 'z', mats.plate);
    topAng.position.set(colFaceX + CLR, beamD / 2 + CLR, 0);
    const topBolts = createBoltGroup(
      [
        [colFaceX + 0.12, beamD / 2, -0.12],
        [colFaceX + 0.12, beamD / 2, 0.12],
      ],
      [0, 1, 0],
      0.09,
      0.018,
      mats
    );
    const topG = new THREE.Group();
    topG.add(topAng, topBolts);
    registerPart({
      id: 'top-angle',
      category: 'stiffener',
      nameFa: 'نبشی مهار جانبی بالایی',
      nameEn: 'Top Stabilizing Clip Angle',
      std: 'ASTM A36',
      roleFa: 'جلوگیری از واژگونی جانبی تیر بدون ایجاد قید خمشی.',
      roleEn: 'Provides lateral top-flange stability while staying flexible.',
      noteFa: 'بسیار نازک انتخاب می‌شود.',
      noteEn: 'Thin leg prevents unintended moment restraint.',
      group: topG,
      explode: [0.35, 0.55, 0],
      appearStep: 4,
    });
    addShearForceArrows();
  }

  // =========================================================================
  // 12. BRACE TO GUSSET PLATE
  // =========================================================================
  else if (connId === 'brace-to-gusset') {
    defaultTarget.set(0.2, 0, 0);
    const beam = createRoundedISection(3.2, 0.56, 0.4, 0.042, 0.03, 'x', mats.steelBeam);
    beam.position.set(0, -0.85, 0);
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر قاب مهاربندی',
      nameEn: 'Braced Frame Beam',
      std: 'ASTM A992',
      roleFa: 'دریافت مؤلفه افقی و عمودی نیروی مهاربند.',
      roleEn: 'Receives horizontal and vertical brace components.',
      noteFa: 'معمولاً در قاب‌های شورون.',
      noteEn: 'Common in chevron/V-braced frames.',
      group: beam,
      explode: [0, -0.5, 0],
      appearStep: 0,
    });

    const gShape = new THREE.Shape();
    gShape.moveTo(-0.7, 0);
    gShape.lineTo(0.7, 0);
    gShape.lineTo(0.55, 0.95);
    gShape.lineTo(-0.2, 0.95);
    gShape.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.044, bevelEnabled: false });
    gGeo.translate(0, 0, -0.022);
    const gusM = new THREE.Mesh(gGeo, mats.plate);
    gusM.castShadow = true;
    gusM.receiveShadow = true;
    const gusG = new THREE.Group();
    gusG.add(gusM);
    gusG.position.set(0, -0.57 + CLR, 0);
    registerPart({
      id: 'gusset',
      category: 'plate',
      nameFa: 'ورق گاست (Gusset Plate)',
      nameEn: 'Gusset Plate',
      std: 'ASTM A572 Gr.50',
      roleFa: 'پخش نیروی محوری مهاربند در عرض مؤثر ویتمور به بال تیر.',
      roleEn: 'Disperses axial brace force across the Whitmore width.',
      noteFa: 'رعایت فاصله آزاد 2t برای کمانش لرزه‌ای.',
      noteEn: 'Maintain 2t clearance fold line in SCBF.',
      group: gusG,
      explode: [0, 0.25, 0],
      appearStep: 1,
      structuralRole: 'compression',
    });

    const weldG = new THREE.Group();
    weldG.add(
      createFilletWeld(1.4, 0.032, 'x', 0, -0.57 + CLR, 0.022, 0, mats.weld),
      createFilletWeld(1.4, 0.032, 'x', 0, -0.57 + CLR, -0.022, Math.PI / 2, mats.weld)
    );
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش گوشه دوطرفه گاست به تیر',
      nameEn: 'Gusset-to-Beam Fillet Welds',
      std: 'AWS D1.1',
      roleFa: 'انتقال برش و کشش/فشار گاست به بال تیر.',
      roleEn: 'Double-sided welds carry interface shear and normal load.',
      noteFa: 'جوش پیوسته دوطرفه.',
      noteEn: 'Continuous double-sided fillet welds.',
      group: weldG,
      explode: [0, 0.1, 0],
      appearStep: 2,
    });

    const braceG = new THREE.Group();
    const braceM = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 0.24), mats.steel);
    braceM.castShadow = true;
    braceM.receiveShadow = true;
    braceG.add(braceM);
    braceG.rotation.z = Math.PI / 4;
    braceG.position.set(0.95, 0.72, 0);
    registerPart({
      id: 'brace',
      category: 'column',
      nameFa: 'عضو مهاربند قطری (HSS)',
      nameEn: 'Diagonal Steel Brace (HSS)',
      std: 'ASTM A500 Gr.C',
      roleFa: 'تحمل نیروی محوری کششی و فشاری جانبی.',
      roleEn: 'Carries reversing seismic tension and compression loads.',
      noteFa: 'محور هم‌راستا با خط کار.',
      noteEn: 'Aligned concentrically on the work line.',
      group: braceG,
      explode: [0.85, 0.85, 0],
      appearStep: 3,
      deformProfile: 'brace',
      structuralRole: 'compression',
    });

    const spG = new THREE.Group();
    const sp1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.26, 0.024), mats.stiffener);
    sp1.position.z = 0.038;
    const sp2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.26, 0.024), mats.stiffener);
    sp2.position.z = -0.038;
    [sp1, sp2].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
    });
    const bPos: [number, number, number][] = [
      [-0.2, 0.06, 0],
      [-0.2, -0.06, 0],
      [0, 0.06, 0],
      [0, -0.06, 0],
      [0.2, 0.06, 0],
      [0.2, -0.06, 0],
    ];
    spG.add(sp1, sp2, createBoltGroup(bPos, [0, 0, 1], 0.115, 0.018, mats));
    spG.rotation.z = Math.PI / 4;
    spG.position.set(0.32, 0.09, 0);
    registerPart({
      id: 'brace-bolts',
      category: 'bolt',
      nameFa: 'ورق‌های اتصال و پیچ‌های مهاربند',
      nameEn: 'Brace Splice Plates & Bolts',
      std: 'ASTM F3125 A490',
      roleFa: 'انتقال نیروی محوری مهاربند به ورق گاست.',
      roleEn: 'Double-shear bolted brace-to-gusset splice.',
      noteFa: 'برش دوطرفه پیچ‌ها.',
      noteEn: 'Double-shear high-strength bolts.',
      group: spG,
      explode: [0.4, 0.4, 0.3],
      appearStep: 4,
    });

    forceArrowsGroup = new THREE.Group();
    forceArrowsRevGroup = new THREE.Group();
    forceArrowsGroup.add(
      createForceArrow([1.4, 1.15, 0.22], [-1, -1, 0], 1.1, 0x2563eb),
      createForceArrow([0.2, -0.5, 0.26], [-1, 0, 0], 0.85, 0xd97706)
    );
    forceArrowsRevGroup.add(createForceArrow([0.6, 0.35, 0.22], [1, 1, 0], 1.1, 0xe11d48));
    forceArrowsGroup.visible = false;
    forceArrowsRevGroup.visible = false;
    modelRoot.add(forceArrowsGroup, forceArrowsRevGroup);
  }

  // =========================================================================
  // 13. X-BRACING INTERSECTION
  // =========================================================================
  else if (connId === 'x-bracing') {
    defaultTarget.set(0, 0, 0);
    const contG = new THREE.Group();
    const contM = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 0.14), mats.steel);
    contM.castShadow = true;
    contM.receiveShadow = true;
    contG.add(contM);
    contG.rotation.z = Math.PI / 4;
    registerPart({
      id: 'brace-cont',
      category: 'column',
      nameFa: 'عضو مهاربند قطری پیوسته',
      nameEn: 'Continuous Diagonal Brace',
      std: 'ASTM A500',
      roleFa: 'عبور یکپارچه از مرکز تقاطع و مهار جانبی قطر مقابل.',
      roleEn: 'Runs continuously and braces the crossing compression diagonal.',
      noteFa: 'تحت کشش یا فشار متناوب.',
      noteEn: 'Alternates between tension and compression.',
      group: contG,
      explode: [0, 0, -0.35],
      appearStep: 0,
      structuralRole: 'tension',
    });

    const intG = new THREE.Group();
    const int1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.14), mats.steelBeam);
    int1.position.x = -1.0;
    const int2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.14), mats.steelBeam);
    int2.position.x = 1.0;
    [int1, int2].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      intG.add(m);
    });
    intG.rotation.z = -Math.PI / 4;
    registerPart({
      id: 'brace-int',
      category: 'beam',
      nameFa: 'عضو مهاربند قطری منقطع',
      nameEn: 'Interrupted Diagonal Brace',
      std: 'ASTM A500',
      roleFa: 'انتقال نیروی محوری از طریق ورق‌های وصله مرکزی.',
      roleEn: 'Split cleanly at center and spliced via twin gusset plates.',
      noteFa: 'در محل تقاطع به دو بخش تقسیم شده است.',
      noteEn: 'Maintains coplanar frame geometry.',
      group: intG,
      explode: [0.55, -0.55, 0],
      appearStep: 1,
      deformProfile: 'brace',
      structuralRole: 'compression',
    });

    const spG = new THREE.Group();
    const sp1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.03), mats.plate);
    sp1.position.z = 0.088;
    sp1.rotation.z = Math.PI / 4;
    const sp2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.03), mats.plate);
    sp2.position.z = -0.088;
    sp2.rotation.z = Math.PI / 4;
    [sp1, sp2].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      spG.add(m);
    });
    registerPart({
      id: 'center-plates',
      splitAxis: 'z',
      category: 'plate',
      nameFa: 'ورق‌های وصله مرکزی (۲ عدد)',
      nameEn: 'Center Intersection Gusset Plates (2)',
      std: 'ASTM A572 Gr.50',
      roleFa: 'تأمین پیوستگی محوری عضو منقطع و نصف کردن طول کمانش.',
      roleEn: 'Bridges interrupted diagonal and halves effective KL.',
      noteFa: 'نصب متقارن در دو طرف تقاطع.',
      noteEn: 'Symmetric front and back splice plates.',
      group: spG,
      explode: [0, 0, 0.55],
      appearStep: 2,
      structuralRole: 'shear',
    });

    const bPos: [number, number, number][] = [
      [-0.28, 0.28, 0],
      [-0.42, 0.42, 0],
      [0.28, -0.28, 0],
      [0.42, -0.42, 0],
      [0, 0, 0],
      [0.28, 0.28, 0],
      [-0.28, -0.28, 0],
    ];
    registerPart({
      id: 'bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های وصله مرکزی (۷ عدد)',
      nameEn: 'Center Splice Bolts (7)',
      std: 'ASTM F3125 A490',
      roleFa: 'انتقال نیروی محوری عضو منقطع از طریق برش دوطرفه.',
      roleEn: 'Transfers expected brace force in double shear.',
      noteFa: 'اتصال هر دو قطر در مرکز.',
      noteEn: 'Pins both intersecting diagonals together.',
      group: createBoltGroup(bPos, [0, 0, 1], 0.22, 0.02, mats),
      explode: [0, 0, 0.2],
      appearStep: 3,
    });

    forceArrowsGroup = new THREE.Group();
    forceArrowsRevGroup = new THREE.Group();
    forceArrowsGroup.add(
      createForceArrow([-0.8, -0.8, 0.22], [-1, -1, 0], 0.85, 0xe11d48),
      createForceArrow([0.8, 0.8, 0.22], [1, 1, 0], 0.85, 0xe11d48),
      createForceArrow([-1.1, 1.1, 0.22], [1, -1, 0], 0.85, 0x2563eb),
      createForceArrow([1.1, -1.1, 0.22], [-1, 1, 0], 0.85, 0x2563eb)
    );
    forceArrowsRevGroup.add(
      createForceArrow([-0.8, 0.8, 0.22], [-1, 1, 0], 0.85, 0xe11d48),
      createForceArrow([0.8, -0.8, 0.22], [1, -1, 0], 0.85, 0xe11d48)
    );
    forceArrowsGroup.visible = false;
    forceArrowsRevGroup.visible = false;
    modelRoot.add(forceArrowsGroup, forceArrowsRevGroup);
  }

  // =========================================================================
  // 14. BEAM-COLUMN-BRACE CORNER GUSSET — Fixed double-sided UFM welds!
  // =========================================================================
  else if (connId === 'gusset-beam-column') {
    defaultTarget.set(0.6, -0.1, 0);
    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون قاب مهاربندی',
      nameEn: 'Braced Frame Column',
      std: 'ASTM A992',
      roleFa: 'تحمل مؤلفه عمودی نیروی مهاربند و بارهای ثقلی.',
      roleEn: 'Carries vertical brace component and gravity load.',
      noteFa: 'تحت نیروی محوری بزرگ.',
      noteEn: 'Subject to high reversing axial forces.',
      group: createRoundedISection(colH, colD, colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
    });

    const beam = createRoundedISection(beamL + 0.3, 0.56, 0.38, 0.04, 0.028, 'x', mats.steelBeam);
    beam.position.set(colFaceX + CLR + (beamL + 0.3) / 2, -0.95, 0);
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر قاب مهاربندی',
      nameEn: 'Collector / Braced Frame Beam',
      std: 'ASTM A992',
      roleFa: 'تحمل مؤلفه افقی نیروی مهاربند.',
      roleEn: 'Acts as horizontal collector under combined axial + gravity load.',
      noteFa: 'تحت ترکیب بار ثقلی و محوری.',
      noteEn: 'Designed as beam-column per AISC H1.',
      group: beam,
      explode: [0.8, -0.4, 0],
      appearStep: 0,
    });

    const gShape = new THREE.Shape();
    gShape.moveTo(0, 0);
    gShape.lineTo(1.15, 0);
    gShape.lineTo(1.15, 0.35);
    gShape.lineTo(0.45, 1.15);
    gShape.lineTo(0, 1.15);
    gShape.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.044, bevelEnabled: false });
    gGeo.translate(0, 0, -0.022);
    const gusM = new THREE.Mesh(gGeo, mats.plate);
    gusM.castShadow = true;
    gusM.receiveShadow = true;
    const gusG = new THREE.Group();
    gusG.add(gusM);
    gusG.position.set(colFaceX + CLR, -0.95 + 0.28 + CLR, 0);
    registerPart({
      id: 'gusset',
      category: 'plate',
      nameFa: 'ورق گاست گوشه (Gusset Plate)',
      nameEn: 'Corner Gusset Plate',
      std: 'ASTM A572 Gr.50',
      roleFa: 'انتقال و تجزیه نیروی محوری مهاربند به تیر و ستون.',
      roleEn: 'Distributes brace axial force cleanly to beam and column via UFM.',
      noteFa: 'طراحی با روش نیروی یکنواخت UFM.',
      noteEn: 'Sized by AISC Uniform Force Method.',
      group: gusG,
      explode: [0.35, 0.35, 0],
      appearStep: 1,
      structuralRole: 'compression',
    });

    const weldG = new THREE.Group();
    weldG.add(
      createFilletWeld(1.15, 0.032, 'y', colFaceX + CLR, -0.95 + 0.28 + 0.575, 0.022, 0, mats.weld),
      createFilletWeld(1.15, 0.032, 'y', colFaceX + CLR, -0.95 + 0.28 + 0.575, -0.022, Math.PI / 2, mats.weld),
      createFilletWeld(1.15, 0.032, 'x', colFaceX + CLR + 0.575, -0.95 + 0.28 + CLR, 0.022, 0, mats.weld),
      createFilletWeld(1.15, 0.032, 'x', colFaceX + CLR + 0.575, -0.95 + 0.28 + CLR, -0.022, Math.PI / 2, mats.weld)
    );
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش‌های دوطرفه گاست به تیر و ستون (UFM)',
      nameEn: 'Double-Sided UFM Interface Welds',
      std: 'AWS D1.1',
      roleFa: 'انتقال مؤلفه‌های برشی و محوری به تیر و ستون.',
      roleEn: 'Symmetric double-sided fillet welds on both column and beam interfaces.',
      noteFa: 'جوش گوشه دوطرفه.',
      noteEn: 'Continuous double-sided fillet welds.',
      group: weldG,
      explode: [0.15, 0.15, 0],
      appearStep: 2,
    });

    const braceG = new THREE.Group();
    const braceM = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 0.24), mats.steel);
    braceM.castShadow = true;
    braceM.receiveShadow = true;
    braceG.add(braceM);
    braceG.rotation.z = Math.PI / 4;
    braceG.position.set(colFaceX + 1.35, -0.95 + 0.28 + 1.35, 0);
    registerPart({
      id: 'brace',
      category: 'column',
      nameFa: 'عضو مهاربند قطری (HSS)',
      nameEn: 'Diagonal Steel Brace (HSS)',
      std: 'ASTM A500 Gr.C',
      roleFa: 'تحمل بارهای جانبی باد و زلزله.',
      roleEn: 'Primary lateral load-resisting diagonal.',
      noteFa: 'محور از نقطه کار عبور می‌کند.',
      noteEn: 'Centered on the frame work point.',
      group: braceG,
      explode: [0.9, 0.9, 0],
      appearStep: 3,
      deformProfile: 'brace',
      structuralRole: 'compression',
    });

    const spG = new THREE.Group();
    const sp1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.26, 0.024), mats.stiffener);
    sp1.position.z = 0.038;
    const sp2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.26, 0.024), mats.stiffener);
    sp2.position.z = -0.038;
    [sp1, sp2].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
    });
    const bPos: [number, number, number][] = [
      [-0.2, 0.06, 0],
      [-0.2, -0.06, 0],
      [0, 0.06, 0],
      [0, -0.06, 0],
      [0.2, 0.06, 0],
      [0.2, -0.06, 0],
    ];
    spG.add(sp1, sp2, createBoltGroup(bPos, [0, 0, 1], 0.115, 0.018, mats));
    spG.rotation.z = Math.PI / 4;
    spG.position.set(colFaceX + 0.72, -0.95 + 0.28 + 0.72, 0);
    registerPart({
      id: 'brace-bolts',
      category: 'bolt',
      nameFa: 'ورق‌های اتصال و پیچ‌های مهاربند',
      nameEn: 'Brace Splice Plates & Bolts',
      std: 'ASTM F3125 A490',
      roleFa: 'انتقال نیروی محوری مهاربند به ورق گاست.',
      roleEn: 'Transfers axial load from brace into corner gusset.',
      noteFa: 'برش دوطرفه پیچ‌ها.',
      noteEn: 'Double-shear high-strength bolts.',
      group: spG,
      explode: [0.5, 0.5, 0.3],
      appearStep: 4,
    });

    forceArrowsGroup = new THREE.Group();
    forceArrowsRevGroup = new THREE.Group();
    forceArrowsGroup.add(
      createForceArrow([colFaceX + 1.8, 1.1, 0.22], [-1, -1, 0], 1.1, 0x2563eb),
      createForceArrow([colFaceX + 0.5, -0.6, 0.22], [-1, 0, 0], 0.75, 0xd97706),
      createForceArrow([colFaceX - 0.1, 0.3, 0.35], [0, -1, 0], 0.75, 0xd97706)
    );
    forceArrowsRevGroup.add(createForceArrow([colFaceX + 1.0, 0.3, 0.22], [1, 1, 0], 1.1, 0xe11d48));
    forceArrowsGroup.visible = false;
    forceArrowsRevGroup.visible = false;
    modelRoot.add(forceArrowsGroup, forceArrowsRevGroup);
  }

  // =========================================================================
  // 15. HYBRID BOLTED-TO-COLUMN & WELDED-TO-BEAM GUSSET — Fixed welds,
  //     double clip angles, gusset bolts, and castShadow!
  // =========================================================================
  else if (connId === 'gusset-bolted-welded') {
    defaultTarget.set(0.6, -0.1, 0);
    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون قاب مهاربندی',
      nameEn: 'Braced Frame Column',
      std: 'ASTM A992',
      roleFa: 'اتصال پیچی کارگاهی به ورق گاست.',
      roleEn: 'Field-bolted column interface eliminating elevated column welds.',
      noteFa: 'حذف جوشکاری کارگاهی روی ستون.',
      noteEn: 'Zero field welding on the column flange.',
      group: createRoundedISection(colH, colD, colW, colTf, colTw, 'y', mats.steel),
      explode: [-0.7, 0, 0],
      appearStep: 0,
    });

    const beam = createRoundedISection(beamL + 0.3, 0.56, 0.38, 0.04, 0.028, 'x', mats.steelBeam);
    beam.position.set(colFaceX + CLR + (beamL + 0.3) / 2, -0.95, 0);
    registerPart({
      id: 'beam',
      category: 'beam',
      nameFa: 'تیر قاب مهاربندی',
      nameEn: 'Braced Frame Beam',
      std: 'ASTM A992',
      roleFa: 'دریافت مؤلفه افقی از طریق جوش کارخانه‌ای گاست.',
      roleEn: 'Carries shop-welded gusset subassembly.',
      noteFa: 'گاست در کارخانه به تیر جوش می‌شود.',
      noteEn: 'Gusset arrives shop-welded to beam.',
      group: beam,
      explode: [0.8, -0.4, 0],
      appearStep: 0,
    });

    const gShape = new THREE.Shape();
    gShape.moveTo(0, 0);
    gShape.lineTo(1.1, 0);
    gShape.lineTo(1.1, 0.35);
    gShape.lineTo(0.45, 1.1);
    gShape.lineTo(0, 1.1);
    gShape.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.044, bevelEnabled: false });
    gGeo.translate(0, 0, -0.022);
    const gusM = new THREE.Mesh(gGeo, mats.plate);
    gusM.castShadow = true;
    gusM.receiveShadow = true;
    const gusG = new THREE.Group();
    gusG.add(gusM);
    gusG.position.set(colFaceX + 0.03, -0.95 + 0.28 + CLR, 0);
    registerPart({
      id: 'gusset',
      category: 'plate',
      nameFa: 'ورق گاست (جوش کارخانه‌ای به تیر)',
      nameEn: 'Shop-Welded Gusset Plate',
      std: 'ASTM A572 Gr.50',
      roleFa: 'انتقال نیروی مهاربند به تیر (جوش) و ستون (پیچ).',
      roleEn: 'Bridges shop-welded beam interface and field-bolted column angles.',
      noteFa: 'تفکیک اتصال کارخانه‌ای و کارگاهی.',
      noteEn: 'Separates shop welding and field bolting cleanly.',
      group: gusG,
      explode: [0.35, 0.35, 0],
      appearStep: 1,
      structuralRole: 'compression',
    });

    // Fixed: Added missing shop double-sided welds between gusset & beam!
    const beamWeldG = new THREE.Group();
    beamWeldG.add(
      createFilletWeld(1.1, 0.03, 'x', colFaceX + 0.03 + 0.55, -0.95 + 0.28 + CLR, 0.022, 0, mats.weld),
      createFilletWeld(1.1, 0.03, 'x', colFaceX + 0.03 + 0.55, -0.95 + 0.28 + CLR, -0.022, Math.PI / 2, mats.weld)
    );
    registerPart({
      id: 'beam-welds',
      category: 'weld',
      nameFa: 'جوش کارخانه‌ای گاست به بال تیر',
      nameEn: 'Shop Gusset-to-Beam Fillet Welds',
      std: 'AWS D1.1',
      roleFa: 'انتقال مؤلفه افقی و عمودی گاست به تیر در کارخانه.',
      roleEn: 'Double-sided shop fillet welds anchoring gusset to beam flange.',
      noteFa: 'اجرای دقیق کارخانه‌ای با بازرسی MT.',
      noteEn: 'Shop-welded under controlled conditions.',
      group: beamWeldG,
      explode: [0.25, 0.15, 0],
      appearStep: 1,
    });

    // Fixed: Symmetric double clip angles on both sides of gusset!
    const angG = new THREE.Group();
    const a1 = createAngleSection(0.95, 0.22, 0.18, 0.026, 'y', mats.stiffener);
    a1.position.set(colFaceX + CLR, -0.95 + 0.28 + 0.55, 0.024);
    const a2 = createAngleSection(0.95, 0.22, 0.18, 0.026, 'y', mats.stiffener);
    a2.scale.z = -1;
    a2.position.set(colFaceX + CLR, -0.95 + 0.28 + 0.55, -0.024);
    angG.add(a1, a2);
    registerPart({
      id: 'clip-angle',
      splitAxis: 'z',
      category: 'stiffener',
      nameFa: 'جفت نبشی اتصال پیچی گاست به ستون',
      nameEn: 'Double Bolted Gusset-to-Column Clip Angles',
      std: 'ASTM A36',
      roleFa: 'انتقال متقارن برش عمودی گاست به بال ستون بدون جوش کارگاهی.',
      roleEn: 'Symmetric double clip angles eliminate eccentricity at the column flange.',
      noteFa: 'اتصال پیچی متقارن دوطرفه.',
      noteEn: 'Concentric double-angle bolted detail.',
      group: angG,
      explode: [0.2, 0.2, 0.45],
      appearStep: 2,
    });

    // Fixed: Both column flange bolts (6) AND gusset-to-angle double-shear bolts (3)!
    const colBoltPos: [number, number, number][] = [];
    [0.25, 0.55, 0.85].forEach((dy) => {
      [-0.11, 0.11].forEach((z) => colBoltPos.push([colFaceX + (CLR + 0.028 - colTf) / 2, -0.95 + 0.28 + dy, z]));
    });
    const gusBoltPos: [number, number, number][] = [
      [colFaceX + 0.14, -0.95 + 0.28 + 0.25, 0],
      [colFaceX + 0.14, -0.95 + 0.28 + 0.55, 0],
      [colFaceX + 0.14, -0.95 + 0.28 + 0.85, 0],
    ];
    const boltsGroup = new THREE.Group();
    boltsGroup.add(
      createBoltGroup(colBoltPos, [1, 0, 0], colTf + 0.06, 0.019, mats),
      createBoltGroup(gusBoltPos, [0, 0, 1], 0.105, 0.019, mats)
    );
    registerPart({
      id: 'col-bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های اتصال گاست به نبشی و بال ستون (۹ عدد)',
      nameEn: 'Column Flange & Gusset Clip Bolts (9)',
      std: 'ASTM F3125 A490',
      roleFa: 'انتقال مؤلفه عمودی نیروی مهاربند از گاست به نبشی‌ها و بال ستون.',
      roleEn: 'Transfers vertical shear through double-shear gusset bolts into column flange bolts.',
      noteFa: 'نصب سریع بدون جوشکاری سقفی.',
      noteEn: 'Fast field bolting.',
      group: boltsGroup,
      explode: [0.05, 0, 0.25],
      appearStep: 3,
    });

    const braceG = new THREE.Group();
    const braceM = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.24, 0.24), mats.steel);
    braceM.castShadow = true;
    braceM.receiveShadow = true;
    braceG.add(braceM);
    braceG.rotation.z = Math.PI / 4;
    braceG.position.set(colFaceX + 1.25, -0.95 + 0.28 + 1.25, 0);
    registerPart({
      id: 'brace',
      category: 'column',
      nameFa: 'مهاربند قطری (جوش‌شده به گاست)',
      nameEn: 'Welded Diagonal Brace',
      std: 'ASTM A500 / AWS D1.1',
      roleFa: 'انتقال نیروی محوری به ورق گاست از طریق جوش گوشه.',
      roleEn: 'Slotted HSS brace welded directly onto gusset.',
      noteFa: 'اتصال مستقیم جوشی.',
      noteEn: 'Check shear-lag factor U per AISC Table D3.1.',
      group: braceG,
      explode: [0.85, 0.85, 0],
      appearStep: 4,
      deformProfile: 'brace',
      structuralRole: 'compression',
    });

    // Fixed: Added missing brace-to-gusset fillet welds!
    const braceWeldG = new THREE.Group();
    const bw1 = createFilletWeld(0.55, 0.026, 'x', 0, 0.12, 0.024, 0, mats.weld);
    const bw2 = createFilletWeld(0.55, 0.026, 'x', 0, -0.12, 0.024, -Math.PI / 2, mats.weld);
    const bw3 = createFilletWeld(0.55, 0.026, 'x', 0, 0.12, -0.024, Math.PI / 2, mats.weld);
    const bw4 = createFilletWeld(0.55, 0.026, 'x', 0, -0.12, -0.024, Math.PI, mats.weld);
    braceWeldG.add(bw1, bw2, bw3, bw4);
    braceWeldG.rotation.z = Math.PI / 4;
    braceWeldG.position.set(colFaceX + 0.72, -0.95 + 0.28 + 0.72, 0);
    registerPart({
      id: 'brace-welds',
      category: 'weld',
      nameFa: 'جوش‌های گوشه چهارخطی مهاربند به گاست',
      nameEn: 'Four-Line Brace-to-Gusset Fillet Welds',
      std: 'AWS D1.1',
      roleFa: 'انتقال نیروی محوری مهاربند شیارخورده به ورق گاست.',
      roleEn: 'Longitudinal fillet welds on all four slotted HSS edges.',
      noteFa: 'طول جوش برای جلوگیری از گسیختگی تأخیر برشی کنترل می‌شود.',
      noteEn: 'Weld length controls shear-lag efficiency U.',
      group: braceWeldG,
      explode: [0.58, 0.58, 0],
      appearStep: 4,
    });

    forceArrowsGroup = new THREE.Group();
    forceArrowsRevGroup = new THREE.Group();
    forceArrowsGroup.add(
      createForceArrow([colFaceX + 1.7, 1.0, 0.22], [-1, -1, 0], 1.0, 0x2563eb),
      createForceArrow([colFaceX + 0.5, -0.6, 0.22], [-1, 0, 0], 0.75, 0xd97706),
      createForceArrow([colFaceX - 0.1, 0.3, 0.35], [0, -1, 0], 0.75, 0xd97706)
    );
    forceArrowsRevGroup.add(createForceArrow([colFaceX + 1.0, 0.3, 0.22], [1, 1, 0], 1.0, 0xe11d48));
    forceArrowsGroup.visible = false;
    forceArrowsRevGroup.visible = false;
    modelRoot.add(forceArrowsGroup, forceArrowsRevGroup);
  }

  // =========================================================================
  // 16. BOLTED BEAM SPLICE
  // =========================================================================
  else if (connId === 'beam-splice') {
    defaultTarget.set(0, 0, 0);
    const b1 = createRoundedISection(1.7, beamD, beamW, beamTf, beamTw, 'x', mats.steel);
    b1.position.x = -0.87;
    const b2 = createRoundedISection(1.7, beamD, beamW, beamTf, beamTw, 'x', mats.steelBeam);
    b2.position.x = 0.87;
    registerPart({
      id: 'beam-left',
      category: 'column',
      nameFa: 'قطعه تیر سمت چپ',
      nameEn: 'Left Beam Segment',
      std: 'ASTM A992',
      roleFa: 'بخش اول تیر.',
      roleEn: 'Primary beam segment ending near inflection point.',
      noteFa: 'وصله نزدیک نقطه عطف.',
      noteEn: 'Spliced away from peak moment zone.',
      group: b1,
      explode: [-0.7, 0, 0],
      appearStep: 0,
    });
    registerPart({
      id: 'beam-right',
      category: 'beam',
      nameFa: 'قطعه تیر سمت راست',
      nameEn: 'Right Beam Segment',
      std: 'ASTM A992',
      roleFa: 'بخش دوم تیر.',
      roleEn: 'Matching beam segment aligned across small splice gap.',
      noteFa: 'فاصله اجرایی کوچک در درز.',
      noteEn: 'Small erection gap between beam ends.',
      group: b2,
      explode: [0.7, 0, 0],
      appearStep: 0,
      deformProfile: 'beam',
    });

    const fpG = new THREE.Group();
    const fpT = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, beamW), mats.plate);
    fpT.position.y = beamD / 2 + CLR + 0.02;
    const fpB = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, beamW), mats.plate);
    fpB.position.y = -(beamD / 2 + CLR + 0.02);
    [fpT, fpB].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      fpG.add(m);
    });
    registerPart({
      id: 'flange-plates',
      splitAxis: 'y',
      category: 'plate',
      nameFa: 'ورق‌های وصله بال',
      nameEn: 'Flange Splice Plates',
      std: 'ASTM A572 Gr.50',
      roleFa: 'انتقال زوج نیروی کششی و فشاری لنگر.',
      roleEn: 'Bridges bending tension and compression across the splice.',
      noteFa: 'بالا و پایین.',
      noteEn: 'Top and bottom outer cover plates.',
      group: fpG,
      explode: [0, 0.55, 0],
      appearStep: 1,
      structuralRole: 'tension',
    });

    const wpG = new THREE.Group();
    const wp1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, beamD - 0.18, 0.028), mats.stiffener);
    wp1.position.z = beamTw / 2 + CLR + 0.014;
    const wp2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, beamD - 0.18, 0.028), mats.stiffener);
    wp2.position.z = -(beamTw / 2 + CLR + 0.014);
    [wp1, wp2].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      wpG.add(m);
    });
    registerPart({
      id: 'web-plates',
      splitAxis: 'z',
      category: 'stiffener',
      nameFa: 'ورق‌های وصله جان (جفت)',
      nameEn: 'Double Web Splice Plates',
      std: 'ASTM A36',
      roleFa: 'انتقال نیروی برشی تیر.',
      roleEn: 'Double-sided plates transferring vertical shear.',
      noteFa: 'برش دوطرفه.',
      noteEn: 'Symmetric double-shear web detail.',
      group: wpG,
      explode: [0, 0, 0.65],
      appearStep: 2,
      structuralRole: 'shear',
    });

    const fBolts: [number, number, number][] = [];
    [-0.42, -0.18, 0.18, 0.42].forEach((x) => {
      [-0.13, 0.13].forEach((z) => {
        fBolts.push([x, beamD / 2, z]);
        fBolts.push([x, -beamD / 2, z]);
      });
    });
    const wBolts: [number, number, number][] = [];
    [-0.18, 0.18].forEach((x) => {
      [-0.15, 0, 0.15].forEach((y) => wBolts.push([x, y, 0]));
    });
    const bAll = new THREE.Group();
    bAll.add(createBoltGroup(fBolts, [0, 1, 0], 0.12, 0.02, mats), createBoltGroup(wBolts, [0, 0, 1], beamTw + 2 * (0.028 + CLR), 0.018, mats));
    registerPart({
      id: 'bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های پرمقاومت بال و جان (۲۲ عدد)',
      nameEn: 'Splice High-Strength Bolts (22)',
      std: 'ASTM F3125 A490',
      roleFa: 'انتقال لنگر و برش بدون لغزش.',
      roleEn: 'Slip-critical flange and web splice bolts.',
      noteFa: 'اتصال لغزش‌بحرانی.',
      noteEn: 'Pretensioned for zero service slip.',
      group: bAll,
      explode: [0, 0.35, 0],
      appearStep: 3,
    });
    addMomentForceArrows(0);
  }

  // =========================================================================
  // 17. COLUMN SPLICE WITH FILLER PLATES — Fixed missing web splice bolts!
  // =========================================================================
  else if (connId === 'column-splice') {
    defaultTarget.set(0, 0, 0);
    const cLow = createRoundedISection(1.7, colD, colW, colTf, colTw, 'y', mats.steel);
    cLow.position.y = -0.855;
    const cUp = createRoundedISection(1.7, colD - 0.04, colW, colTf, colTw, 'y', mats.steelBeam);
    cUp.position.y = 0.855;
    registerPart({
      id: 'col-lower',
      category: 'column',
      nameFa: 'قطعه ستون پایینی',
      nameEn: 'Lower Column Shaft',
      std: 'ASTM A992',
      roleFa: 'دریافت بار محوری از طریق تماس مستقیم.',
      roleEn: 'Heavier lower column tier with milled top bearing surface.',
      noteFa: 'انتهای ماشین‌کاری‌شده.',
      noteEn: 'Finished to bear per AISC M2.6.',
      group: cLow,
      explode: [0, -0.6, 0],
      appearStep: 0,
      structuralRole: 'compression',
    });
    registerPart({
      id: 'col-upper',
      category: 'beam',
      nameFa: 'قطعه ستون بالایی',
      nameEn: 'Upper Column Shaft',
      std: 'ASTM A992',
      roleFa: 'انتقال بار محوری طبقات بالا.',
      roleEn: 'Lighter upper column tier spliced ~1.2 m above floor.',
      noteFa: '۱.۲ متر بالای تراز کف.',
      noteEn: 'Located away from beam-column moment zone.',
      group: cUp,
      deformProfile: 'column',
      explode: [0, 0.6, 0],
      appearStep: 0,
      structuralRole: 'compression',
    });

    const fillG = new THREE.Group();
    const fl1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.48, colW - 0.06), mats.stiffener);
    fl1.position.set(colD / 2 - 0.01, 0.26, 0);
    const fl2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.48, colW - 0.06), mats.stiffener);
    fl2.position.set(-(colD / 2 - 0.01), 0.26, 0);
    [fl1, fl2].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      fillG.add(m);
    });
    registerPart({
      id: 'fillers',
      category: 'stiffener',
      nameFa: 'ورق‌های پرکننده (Filler Plates)',
      nameEn: 'Column Splice Filler Plates',
      std: 'ASTM A36',
      roleFa: 'جبران اختلاف عمق بین ستون بالایی و پایینی.',
      roleEn: 'Shims the nominal depth step between upper and lower tiers.',
      noteFa: 'مطابق AISC 360 J5.',
      noteEn: 'Apply AISC J5.2 filler reduction if undeveloped.',
      group: fillG,
      explode: [0.35, 0.15, 0],
      appearStep: 1,
    });

    const spG = new THREE.Group();
    const fp1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.05, colW - 0.04), mats.plate);
    fp1.position.x = colD / 2 + CLR + 0.02;
    const fp2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.05, colW - 0.04), mats.plate);
    fp2.position.x = -(colD / 2 + CLR + 0.02);
    const wp1 = new THREE.Mesh(new THREE.BoxGeometry(colD - 0.18, 0.65, 0.028), mats.stiffener);
    wp1.position.z = colTw / 2 + CLR + 0.014;
    const wp2 = new THREE.Mesh(new THREE.BoxGeometry(colD - 0.18, 0.65, 0.028), mats.stiffener);
    wp2.position.z = -(colTw / 2 + CLR + 0.014);
    [fp1, fp2, wp1, wp2].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      spG.add(m);
    });
    registerPart({
      id: 'splice-plates',
      splitAxis: 'xz',
      category: 'plate',
      nameFa: 'ورق‌های وصله بال و جان ستون',
      nameEn: 'Column Flange & Web Splice Plates',
      std: 'ASTM A572 Gr.50',
      roleFa: 'حفظ هم‌محوری و انتقال لنگر، برش و کشش.',
      roleEn: 'Aligns shafts and resists seismic bending, shear, and uplift.',
      noteFa: 'نصب روی بال‌ها و جان.',
      noteEn: 'Flange cover plates + twin web plates.',
      group: spG,
      explode: [0.65, 0, 0.5],
      appearStep: 2,
    });

    const fBolts: [number, number, number][] = [];
    [-0.36, -0.15, 0.15, 0.36].forEach((y) => {
      [-0.15, 0.15].forEach((z) => {
        fBolts.push([colD / 2, y, z]);
        fBolts.push([-colD / 2, y, z]);
      });
    });
    // Fixed: Added missing 6 web splice bolts across wp1 & wp2!
    const wBolts: [number, number, number][] = [];
    [-0.18, 0.18].forEach((y) => {
      [-0.12, 0, 0.12].forEach((x) => wBolts.push([x, y, 0]));
    });
    const allSpliceBolts = new THREE.Group();
    allSpliceBolts.add(
      createBoltGroup(fBolts, [1, 0, 0], 0.13, 0.02, mats),
      createBoltGroup(wBolts, [0, 0, 1], colTw + 2 * (0.028 + CLR), 0.018, mats)
    );
    registerPart({
      id: 'bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های پرمقاومت بال و جان ستون (۲۲ عدد)',
      nameEn: 'Column Flange & Web Splice Bolts (22)',
      std: 'ASTM F3125 A490',
      roleFa: 'تأمین پیوستگی در برابر کشش، برش و لنگر لرزه‌ای.',
      roleEn: '16 flange bolts + 6 double-shear web bolts.',
      noteFa: 'پیش‌تنیده در قاب‌های لرزه‌ای.',
      noteEn: 'Pretensioned per AISC 341.',
      group: allSpliceBolts,
      explode: [0.35, 0, 0.3],
      appearStep: 3,
    });

    forceArrowsGroup = new THREE.Group();
    forceArrowsRevGroup = new THREE.Group();
    forceArrowsGroup.add(
      createForceArrow([0, 1.85, 0.35], [0, -1, 0], 0.9, 0x2563eb),
      createForceArrow([0, -1.85, 0.35], [0, 1, 0], 0.9, 0x2563eb)
    );
    forceArrowsRevGroup.add(
      createForceArrow([0, 1.0, 0.35], [0, 1, 0], 0.9, 0xe11d48),
      createForceArrow([0, -1.0, 0.35], [0, -1, 0], 0.9, 0xe11d48)
    );
    forceArrowsGroup.visible = false;
    forceArrowsRevGroup.visible = false;
    modelRoot.add(forceArrowsGroup, forceArrowsRevGroup);
  }

  // =========================================================================
  // 18. HYBRID BOLTED-WELDED SPLICE
  // =========================================================================
  else if (connId === 'hybrid-splice') {
    defaultTarget.set(0, 0, 0);
    const b1 = createRoundedISection(1.7, beamD, beamW, beamTf, beamTw, 'x', mats.steel);
    b1.position.x = -0.87;
    const b2 = createRoundedISection(1.7, beamD, beamW, beamTf, beamTw, 'x', mats.steelBeam);
    b2.position.x = 0.87;
    registerPart({
      id: 'beam-left',
      category: 'column',
      nameFa: 'قطعه تیر سمت چپ',
      nameEn: 'Left Beam Segment',
      std: 'ASTM A992',
      roleFa: 'بخش اول تیر با پخ در بال‌ها.',
      roleEn: 'Left girder segment beveled for CJP flange welding.',
      noteFa: 'آماده جوش CJP.',
      noteEn: 'Beveled flange edges.',
      group: b1,
      explode: [-0.7, 0, 0],
      appearStep: 0,
    });
    registerPart({
      id: 'beam-right',
      category: 'beam',
      nameFa: 'قطعه تیر سمت راست',
      nameEn: 'Right Beam Segment',
      std: 'ASTM A992',
      roleFa: 'بخش دوم تیر.',
      roleEn: 'Right girder segment aligned concentrically.',
      noteFa: 'هم‌تراز با تیر چپ.',
      noteEn: 'Aligned by bolted web plates.',
      group: b2,
      explode: [0.7, 0, 0],
      appearStep: 0,
      deformProfile: 'beam',
    });

    const wpG = new THREE.Group();
    const wp1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, beamD - 0.18, 0.028), mats.plate);
    wp1.position.z = beamTw / 2 + CLR + 0.014;
    const wp2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, beamD - 0.18, 0.028), mats.plate);
    wp2.position.z = -(beamTw / 2 + CLR + 0.014);
    [wp1, wp2].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      wpG.add(m);
    });
    registerPart({
      id: 'web-plates',
      splitAxis: 'z',
      category: 'plate',
      nameFa: 'ورق‌های وصله جان (پیچی)',
      nameEn: 'Bolted Web Splice Plates',
      std: 'ASTM A36',
      roleFa: 'انتقال کامل نیروی برشی و هم‌ترازی دو تیر.',
      roleEn: 'Carries vertical shear and holds root gap during welding.',
      noteFa: 'برش دوطرفه.',
      noteEn: 'Double-sided plates.',
      group: wpG,
      explode: [0, 0, 0.65],
      appearStep: 1,
      structuralRole: 'shear',
    });

    const wBolts: [number, number, number][] = [];
    [-0.18, 0.18].forEach((x) => {
      [-0.15, 0, 0.15].forEach((y) => wBolts.push([x, y, 0]));
    });
    registerPart({
      id: 'bolts',
      category: 'bolt',
      nameFa: 'پیچ‌های برشی جان (۶ عدد)',
      nameEn: 'Web Shear Bolts (6)',
      std: 'ASTM F3125 A490',
      roleFa: 'انتقال برش جان بدون تداخل با جوش بال.',
      roleEn: 'Double-shear web bolts completely independent of flange welds.',
      noteFa: 'نصب سریع کارگاهی.',
      noteEn: 'Tighten fully after CJP flange weld cools.',
      group: createBoltGroup(wBolts, [0, 0, 1], beamTw + 2 * (0.028 + CLR), 0.018, mats),
      explode: [0, 0, 0.3],
      appearStep: 2,
    });

    const weldG = new THREE.Group();
    const wt = new THREE.Mesh(new THREE.BoxGeometry(0.044, beamTf + 0.008, beamW), mats.weld);
    wt.position.set(0, beamD / 2 - beamTf / 2, 0);
    const wb = new THREE.Mesh(new THREE.BoxGeometry(0.044, beamTf + 0.008, beamW), mats.weld);
    wb.position.set(0, -(beamD / 2 - beamTf / 2), 0);
    [wt, wb].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      weldG.add(m);
    });
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش‌های شیاری CJP بال‌ها',
      nameEn: 'CJP Flange Groove Welds',
      std: 'AWS D1.1',
      roleFa: 'انتقال مستقیم ۱۰۰٪ لنگر خمشی بدون بیرون‌زدگی ورق.',
      roleEn: 'Flush full-penetration flange welds for metal deck compatibility.',
      noteFa: 'تست التراسونیک UT الزامی است.',
      noteEn: '100% UT inspection mandatory.',
      group: weldG,
      explode: [0, 0.45, 0],
      appearStep: 3,
      structuralRole: 'tension',
    });
    addMomentForceArrows(0);
  }

  // =========================================================================
  // 19. COLUMN BASE PLATE WITH ANCHOR RODS & GROUT PAD (AISC Design Guide 1)
  // =========================================================================
  else if (connId === 'column-base-plate') {
    defaultTarget.set(0, -0.25, 0);
    defaultCamPos.set(4.2, 2.8, 4.6);

    const pedY = -1.42;
    const pedH = 0.86;
    const groutH = 0.085;
    const bpT = 0.085;
    const bpN = 1.24;
    const bpB = 1.06;
    const groutY = pedY + pedH / 2 + CLR + groutH / 2;
    const bpY = groutY + groutH / 2 + CLR + bpT / 2;
    const colBaseY = bpY + bpT / 2 + CLR;

    const pedG = new THREE.Group();
    const pedM = new THREE.Mesh(new THREE.BoxGeometry(1.78, pedH, 1.62), mats.concrete);
    pedM.position.y = pedY;
    pedM.castShadow = true;
    pedM.receiveShadow = true;
    const groutM = new THREE.Mesh(new THREE.BoxGeometry(bpN + 0.08, groutH, bpB + 0.08), mats.grout);
    groutM.position.y = groutY;
    groutM.castShadow = true;
    groutM.receiveShadow = true;
    pedG.add(pedM, groutM);
    registerPart({
      id: 'pedestal-grout',
      category: 'concrete',
      nameFa: 'فونداسیون بتنی و پد گروت بدون انقباض',
      nameEn: 'Concrete Pedestal & Non-Shrink Grout Pad',
      std: 'ACI 318 / ASTM C1107',
      roleFa: 'دریافت تنش فشاری تکیه‌گاهی صفحه ستون و مهار کششی میل‌مهارها.',
      roleEn: 'Resists base-plate concrete bearing and embeds anchor rods.',
      noteFa: 'ضخامت گروت معمولاً ۲۵ تا ۵۰ میلی‌متر برای تراز دقیق.',
      noteEn: '25–50 mm non-shrink grout ensures uniform bearing contact.',
      group: pedG,
      explode: [0, -0.65, 0],
      appearStep: 0,
      structuralRole: 'compression',
    });

    const rodPos: [number, number, number][] = [
      [-0.44, bpY, -0.36],
      [-0.44, bpY, 0.36],
      [0.44, bpY, -0.36],
      [0.44, bpY, 0.36],
    ];
    const rodsG = new THREE.Group();
    const rodGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.88, 14);
    const hookGeo = new THREE.BoxGeometry(0.11, 0.032, 0.11);
    rodPos.forEach(([x, , z]) => {
      const rod = new THREE.Mesh(rodGeo, mats.boltShank);
      rod.position.set(x, bpY - 0.18, z);
      rod.castShadow = true;
      rod.receiveShadow = true;
      rod.userData.boltMatRole = 'shank';
      const anchorHead = new THREE.Mesh(hookGeo, mats.boltHead);
      anchorHead.position.set(x, bpY - 0.61, z);
      anchorHead.userData.boltMatRole = 'head';
      rodsG.add(rod, anchorHead);
    });
    registerPart({
      id: 'anchor-rods',
      category: 'bolt',
      nameFa: 'میل‌مهارهای فولادی مدفون در پی (۴ عدد)',
      nameEn: 'Embedded ASTM F1554 Anchor Rods (4)',
      std: 'ASTM F1554 Gr.36 / Gr.55',
      roleFa: 'تأمین پایداری نصب ستون (OSHA) و مقاومت در برابر کشش واژگونی.',
      roleEn: 'Provides OSHA erection stability and overturning uplift resistance.',
      noteFa: 'حداقل ۴ میل‌مهار برای تمامی ستون‌های سازه‌ای الزامی است.',
      noteEn: 'Minimum 4 anchor rods required by OSHA erection standards.',
      group: rodsG,
      explode: [0, -0.25, 0],
      appearStep: 1,
      structuralRole: 'tension',
    });

    const bpG = new THREE.Group();
    const bpM = new THREE.Mesh(new THREE.BoxGeometry(bpN, bpT, bpB), mats.plate);
    bpM.position.y = bpY;
    bpM.castShadow = true;
    bpM.receiveShadow = true;
    bpG.add(bpM);
    registerPart({
      id: 'base-plate',
      category: 'plate',
      nameFa: 'صفحه ستون فولادی ضخیم (Base Plate)',
      nameEn: 'Thick Steel Column Base Plate',
      std: 'ASTM A36 / A572 Gr.50',
      roleFa: 'پخش نیروی متمرکز ستون روی سطح وسیع‌تر بتن فونداسیون.',
      roleEn: 'Spreads concentrated column load into allowable concrete bearing pressure.',
      noteFa: 'ضخامت صفحه بر اساس طول طره m و n طبق AISC Design Guide 1 محاسبه می‌شود.',
      noteEn: 'Thickness governed by cantilever arms m=(N-0.95d)/2 and n=(B-0.80bf)/2.',
      group: bpG,
      explode: [0, 0.25, 0],
      appearStep: 2,
      structuralRole: 'compression',
    });

    const washerNutG = new THREE.Group();
    const plateWasherGeo = new THREE.BoxGeometry(0.14, 0.026, 0.14);
    const hexNutGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.042, 6);
    rodPos.forEach(([x, , z]) => {
      const pw = new THREE.Mesh(plateWasherGeo, mats.washer);
      pw.position.set(x, bpY + bpT / 2 + CLR + 0.013, z);
      pw.castShadow = true;
      pw.receiveShadow = true;
      pw.userData.boltMatRole = 'washer';
      const nut = new THREE.Mesh(hexNutGeo, mats.boltHead);
      nut.position.set(x, bpY + bpT / 2 + CLR + 0.026 + 0.021, z);
      nut.castShadow = true;
      nut.receiveShadow = true;
      nut.userData.boltMatRole = 'head';
      washerNutG.add(pw, nut);
    });
    registerPart({
      id: 'anchor-nuts',
      category: 'bolt',
      nameFa: 'واشرهای ورقه‌ای و مهره‌های سنگین میل‌مهار',
      nameEn: 'Plate Washers & Heavy Hex Anchor Nuts',
      std: 'AISC DG1 Table 2.3',
      roleFa: 'پوشش سوراخ‌های بزرگ صفحه ستون و قفل کردن کشش میل‌مهارها.',
      roleEn: 'Bridges oversized base-plate holes and anchors rod uplift tension.',
      noteFa: 'واشر ورقه‌ای ضخیم برای جلوگیری از عبور مهره از سوراخ بزرگ الزامی است.',
      noteEn: 'Thick square plate washers are mandatory over oversized holes.',
      group: washerNutG,
      explode: [0, 0.72, 0],
      appearStep: 3,
      structuralRole: 'tension',
    });

    const colShaftH = 2.15;
    const colShaft = createRoundedISection(colShaftH, colD, colW, colTf, colTw, 'y', mats.steel);
    colShaft.position.y = colBaseY + colShaftH / 2;
    registerPart({
      id: 'column',
      category: 'column',
      nameFa: 'ستون فولادی (پای ستون)',
      nameEn: 'Wide-Flange Steel Column Shaft',
      std: 'ASTM A992',
      roleFa: 'انتقال بار محوری فشاری، برش پایه و لنگر واژگونی به صفحه ستون.',
      roleEn: 'Delivers gravity compression, base shear, and overturning moment to base plate.',
      noteFa: 'انتهای ستون باید کاملاً گونیا و ماشین‌کاری‌شده باشد.',
      noteEn: 'Column end milled square for full bearing on base plate.',
      group: colShaft,
      deformProfile: 'column',
      explode: [0, 1.05, 0],
      appearStep: 4,
      structuralRole: 'compression',
    });

    const weldG = new THREE.Group();
    weldG.add(
      createFilletWeld(colW, 0.036, 'z', colD / 2 + CLR, colBaseY, 0, 0, mats.weld),
      createFilletWeld(colW, 0.036, 'z', -(colD / 2 + CLR), colBaseY, 0, Math.PI / 2, mats.weld),
      createFilletWeld(colD - 2 * colTf, 0.028, 'x', 0, colBaseY, colTw / 2 + CLR, 0, mats.weld),
      createFilletWeld(colD - 2 * colTf, 0.028, 'x', 0, colBaseY, -(colTw / 2 + CLR), Math.PI / 2, mats.weld)
    );
    registerPart({
      id: 'welds',
      category: 'weld',
      nameFa: 'جوش‌های پیرامونی پای ستون به صفحه ستون',
      nameEn: 'Column-to-Base-Plate Welds',
      std: 'AWS D1.1 / E70XX',
      roleFa: 'اتصال یکپارچه بال‌ها و جان ستون به صفحه ستون برای انتقال برش و کشش.',
      roleEn: 'Transfers base shear and overturning uplift from column flanges into base plate.',
      noteFa: 'در پای ستون گیردار از جوش شیاری CJP یا گوشه تمام‌ظرفیت استفاده می‌شود.',
      noteEn: 'Fixed moment bases require CJP or full-strength flange welds.',
      group: weldG,
      explode: [0, 0.55, 0],
      appearStep: 4,
    });

    forceArrowsGroup = new THREE.Group();
    forceArrowsRevGroup = new THREE.Group();
    forceArrowsGroup.add(
      createForceArrow([0, 1.45, 0.35], [0, -1, 0], 1.0, 0x2563eb),
      createForceArrow([-0.44, -0.35, 0.36], [0, 1, 0], 0.65, 0xe11d48),
      createForceArrow([-0.44, -0.35, -0.36], [0, 1, 0], 0.65, 0xe11d48),
      createForceArrow([0.44, -1.65, 0], [0, 1, 0], 0.7, 0x2563eb),
      createForceArrow([0.95, -0.75, 0], [-1, 0, 0], 0.75, 0xd97706)
    );
    forceArrowsRevGroup.add(
      createForceArrow([0, 1.45, 0.35], [0, -1, 0], 1.0, 0x2563eb),
      createForceArrow([0.44, -0.35, 0.36], [0, 1, 0], 0.65, 0xe11d48),
      createForceArrow([0.44, -0.35, -0.36], [0, 1, 0], 0.65, 0xe11d48),
      createForceArrow([-0.95, -0.75, 0], [1, 0, 0], 0.75, 0xd97706)
    );
    forceArrowsGroup.visible = false;
    forceArrowsRevGroup.visible = false;
    modelRoot.add(forceArrowsGroup, forceArrowsRevGroup);
  }

  // Welds already completed in the shop ride with the member during erection.
  const isFinishing = (p: BuiltPartEntry) =>
    p.appearStep === p.assembleStep && (p.category === 'bolt' || p.category === 'weld');
  for (const part of parts) {
    const stage = parts.filter(other => other.assembleStep === part.assembleStep);
    part.sharesStep = stage.some(isFinishing) && stage.some(other => !isFinishing(other));
  }
  if (isCadMode && edgeLineMat) {
    ensureCadEdgesBuilt(parts, edgeLineMat);
  }

  return {
    parts,
    forceArrowsGroup,
    forceArrowsRevGroup,
    defaultTarget,
    defaultCamPos,
  };
  } finally {
    activeGeoCache = null;
    activeArrowMatCache = null;
    // Cleanly dispose unattached template materials so zero GPU material leaks occur
    disposeTemplateMaterials(mats);
  }
}
