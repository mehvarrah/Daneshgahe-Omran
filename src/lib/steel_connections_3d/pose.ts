import * as THREE from 'three';
import { computeBoltDisassembly, smoothstep } from './catalog';
import { installationProgress } from './motion';
import type { BoltMeta, BuiltPartEntry, ExplodeStages } from './types';

const direction = new THREE.Vector3();

/** Update the whole assembly from one playhead, without accumulating per-frame position errors. */
export function placePart(part: BuiltPartEntry, position: number, stages: ExplodeStages) {
  const { group, category, appearStep, assembleStep, sharesStep, explodeVec, startOffsetVec } = part;
  let installed = installationProgress(part, position, sharesStep);
  const elapsed = position - appearStep + 1;
  const late = sharesStep && appearStep === assembleStep && (category === 'bolt' || category === 'weld');
  const fadeStart = late ? 0.52 : 0;
  const opacity = part.visibleUser ? smoothstep(fadeStart, fadeStart + (category === 'weld' ? 0.45 : 0.2), elapsed) : 0;
  const member = category === 'column' || category === 'beam' || category === 'concrete';
  const hardware = part.boltSets.length > 0;
  const pureBolts = hardware && part.meshes.every(mesh => mesh instanceof THREE.InstancedMesh);

  // Some clips and gussets have the plate and fasteners in a single group.
  const combined = hardware && !pureBolts;
  const boltProgress = combined ? smoothstep(0.45, 1, elapsed) : installed;
  if (combined) installed = smoothstep(0, 0.45, elapsed);

  group.position.copy(part.basePos);
  // A through-bolt travels along its own axis. Translating its parent as well
  // would offset the bolt and its guide relative to the drilled hole.
  if (!pureBolts) {
    let travel = member ? stages.members : stages.plates;
    if (part.id === 'anchor-rods') travel = stages.members;
    if (part.id === 'anchor-nuts') travel = stages.fasteners;
    // Leave room for the end plate before it separates from the column.
    if (part.deformProfile === 'beam' && part.id === 'beam') {
      travel = 0.72 * stages.plates + 0.28 * stages.members;
    }
    group.position.addScaledVector(explodeVec, travel);

    if (startOffsetVec.lengthSq()) {
      group.position.addScaledVector(startOffsetVec, 1 - installed);
      // The end plate seats against the staged beam, then they travel as one welded unit.
      if (part.id === 'end-plate') group.position.x -= 0.32 * (1 - smoothstep(0, 1, elapsed));
      if (part.id === 'stiffeners') group.position.z += 0.32 * (1 - smoothstep(0, 1, elapsed));
    } else if (assembleStep > 0 && category !== 'weld' && category !== 'hole' && part.id !== 'anchor-rods') {
      group.position.addScaledVector(explodeVec, 1 - installed);
    }
    for (const cover of part.movingCovers) {
      cover.mesh.position.copy(cover.rest).addScaledVector(cover.offset, stages.plates + (startOffsetVec.lengthSq() ? 0 : 1 - installed));
    }
  }

  return { opacity, ridesWithPlate: combined, fastener: Math.max(stages.fasteners, 1 - boltProgress) };
}

const boltTransform = new THREE.Object3D();
const nutRotation = new THREE.Quaternion();
const boltAxis = new THREE.Vector3(0, 1, 0);

/** Separate the hardware along the local drilling axis, allowing clearance for moving plates. */
export function placeBolts(bm: BoltMeta, progress: number, stages: ExplodeStages, columnTravel: number, ridesWithPlate: boolean) {
  const offsets = computeBoltDisassembly(progress);
  const onColumn = bm.normal.x === 1 && columnTravel > 0;
  const front = ridesWithPlate ? 0 : (onColumn ? 0.39 : 0.46) * stages.plates;
  // Stay within the clear depth between the two flanges when withdrawing a column nut.
  const rear = onColumn ? columnTravel * stages.members : front;
  const rearScale = onColumn ? 0.65 : 1;
  bm.holeFInst.visible = bm.holeRInst.visible = stages.plates === 0;
  nutRotation.setFromAxisAngle(boltAxis, -offsets.nutSpinRad);

  function move(mesh: THREE.InstancedMesh, offset: number) {
    boltTransform.quaternion.copy(bm.quat);
    if (mesh === bm.nutInst) boltTransform.quaternion.multiply(nutRotation);
    for (let i = 0; i < bm.positions.length; i++) {
      boltTransform.position.copy(bm.positions[i]).addScaledVector(bm.normal, offset);
      boltTransform.updateMatrix();
      mesh.setMatrixAt(i, boltTransform.matrix);
    }
    // Picking must use the new instance positions even when frustum culling is off.
    mesh.boundingSphere = null;
    mesh.instanceMatrix.needsUpdate = true;
  }
  move(bm.headInst, bm.headOff + offsets.bodyTravel + front);
  move(bm.capInst, bm.capOff + offsets.bodyTravel + front);
  move(bm.shankInst, bm.shankOff + offsets.bodyTravel + front);
  move(bm.fwInst, bm.fwOff + offsets.frontWasherTravel + front);
  move(bm.rwInst, bm.rwOff - offsets.rearWasherTravel * rearScale - rear);
  move(bm.nutInst, bm.nutOff - offsets.nutTravel * rearScale - rear);
}

// Undeformed geometry is kept per mesh. Never bend a shared I-section or
// integrate on top of a previously displaced surface.
const rest = new WeakMap<THREE.BufferGeometry, { xyz: Float32Array; normals?: Float32Array; drift: number }>();

function bend(geometry: THREE.BufferGeometry, vertical: boolean, drift: number, length: number, fixed: number) {
  const { position, normal } = geometry.attributes;
  let source = rest.get(geometry);
  if (!source) {
    if (drift === 0) return;
    source = { drift: 0, xyz: new Float32Array(position.array), normals: normal && new Float32Array(normal.array) };
    rest.set(geometry, source);
  }
  if (source.drift === drift) return;
  source.drift = drift;
  // Illustrative cantilever shape, fixed through the connection zone.
  // Cross sections follow the tangent of the displaced neutral axis.
  const span = length - fixed;
  const along = vertical ? 1 : 0;
  const across = 1 - along;
  for (let i = 0; i < position.count; i++) {
    const a = i * 3 + along, b = i * 3 + across;
    const x = source.xyz[a], y = source.xyz[b];
    const t = Math.max(0, (x + length / 2 - fixed) / span);
    const slope = drift * 0.18 * t * (2 - t);
    const cos = 1 / Math.sqrt(1 + slope * slope);
    const sin = slope * cos;
    position.array[a] = x - y * sin;
    position.array[b] = y * cos + drift * 0.06 * span * t * t * (3 - t);
    if (source.normals) {
      normal.array[a] = source.normals[a] * cos - source.normals[b] * sin;
      normal.array[b] = source.normals[b] * cos + source.normals[a] * sin;
    }
  }
  position.needsUpdate = true;
  if (normal) normal.needsUpdate = true;
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
}

export function applyDrift(part: BuiltPartEntry, drift: number) {
  if (part.deformProfile === 'brace') {
    part.group.scale.x = 1 + drift * 0.07;
    if (part.meshes.length === 1) {
      // Keep the gusset end fixed as the diagonal shortens/lengthens.
      const half = (part.meshes[0].geometry as THREE.BoxGeometry).parameters.width / 2;
      direction.set(1, 0, 0).applyQuaternion(part.group.quaternion);
      part.group.position.addScaledVector(direction, half * (part.group.scale.x - 1));
    }
  } else if (part.deformProfile) {
    const vertical = part.deformProfile === 'column';
    for (const mesh of part.meshes) {
      const length = mesh.userData.memberLength;
      const fixed = Math.min(length * 0.38, 0.72);
      bend(mesh.geometry, vertical, drift, length, fixed);
      for (const line of mesh.children) {
        if (line instanceof THREE.LineSegments) bend(line.geometry, vertical, drift, length, fixed);
      }
    }
  }
}


// Measure home-view framing independently of user pan/orbit/zoom. Cache just the eight
// corners of each member, so staged and exploded positions can be fitted without
// projecting thousands of vertices or chasing the camera while the user rotates it.
export function createHomeFraming(parts: BuiltPartEntry[], eye: THREE.Vector3, target: THREE.Vector3) {
  const view = new THREE.Matrix4().lookAt(eye, target, new THREE.Vector3(0, 1, 0)).setPosition(eye).invert();
  const distance = eye.distanceTo(target);
  const corners: { group: THREE.Group; offset: THREE.Vector3 }[] = [];
  for (const { category, meshes, group } of parts) {
    if (category !== 'beam' && category !== 'column' && category !== 'concrete') continue;
    group.updateWorldMatrix(true, true);
    for (const mesh of meshes) {
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      const { min, max } = mesh.geometry.boundingBox!;
      for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
        const offset = new THREE.Vector3(x, y, z).applyMatrix4(mesh.matrixWorld).sub(group.position);
        corners.push({ group, offset });
      }
    }
  }
  const point = new THREE.Vector3();
  return (aspect: number) => {
    let halfHeight = 0;
    for (const { group, offset } of corners) {
      point.addVectors(group.position, offset).applyMatrix4(view);
      const extent = Math.max(Math.abs(point.x) / aspect, Math.abs(point.y));
      halfHeight = Math.max(halfHeight, extent * distance / Math.max(1, -point.z));
    }
    return halfHeight / 0.91; // Small margin for the outer flanges.
  };
}
