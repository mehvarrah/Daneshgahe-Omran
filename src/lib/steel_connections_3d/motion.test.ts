import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as THREE from 'three';
import { buildConnectionIntoRoot, ensureCadEdgesBuilt } from './builders';
import { computeBoltDisassembly, computeExplodeStages, STEEL_CONNECTIONS_CATALOG } from './catalog';
import { AssemblyMotion } from './motion';
import { applyDrift, createHomeFraming, placeBolts, placePart } from './pose';
import type { EndPlateVariant } from './types';

const seated = computeExplodeStages(0);
const exploded = computeExplodeStages(1);

function build(connId: string, endPlateVariant: EndPlateVariant = '8es') {
  const texture = new THREE.CanvasTexture();
  return buildConnectionIntoRoot({
    connId, modelRoot: new THREE.Group(), boltFinish: 'zinc', endPlateVariant, isCadMode: false,
    textures: { steelBump: texture, plateBump: texture, weldRipple: texture, concreteBump: texture },
  });
}

describe('Steel lab playback', () => {
  it('starts on the first step, freezes mid-travel and resumes from that exact position', () => {
    const m = new AssemblyMotion(7);
    m.togglePlay();
    assert.equal(m.position, 0);
    for (let i = 0; i < 75; i++) m.advance(1 / 60);
    assert.ok(m.position > 0 && m.position < 1);
    const pausedAt = m.position;
    m.togglePlay();
    assert.ok(!m.moving);
    m.advance(5);
    assert.equal(m.position, pausedAt);
    m.togglePlay();
    m.advance(1 / 60);
    assert.ok(m.position > pausedAt && m.position < pausedAt + 0.02);
    const seen = new Set([0, 1]);
    for (let i = 0; i < 1200 && m.moving; i++) {
      m.advance(1 / 60);
      seen.add(m.step);
    }
    assert.deepEqual([...seen], [0, 1, 2, 3, 4, 5, 6, 7]);
    assert.equal(m.position, 7);
    assert.ok(!m.moving);
    m.togglePlay();
    assert.equal(m.position, 0);
  });

  it('prevents a preset, loop and manual slider from driving the same joint at once', () => {
    const m = new AssemblyMotion(5);
    m.togglePlay();
    m.explodeTo(1, true);
    assert.equal(m.playing, false);
    m.advance(0.5);
    assert.ok(m.explosion > 0 && m.explosion < 1);
    m.toggleLoop();
    m.advance(5);
    assert.equal(m.explosion, 1);
    m.advance(0.25);
    assert.equal(m.explosion, 1);
    m.advance(1);
    assert.ok(m.explosion < 1);
    m.explodeTo(0.35, false);
    m.advance(2);
    assert.equal(m.explosion, 0.35);
    assert.ok(!m.moving);
    m.togglePlay();
    assert.equal(m.explosion, 0);
    assert.equal(m.position, 0);
  });

  it('reverses an unfinished step without jumping to its destination', () => {
    const m = new AssemblyMotion(6);
    m.select(1, true);
    m.select(2);
    m.advance(0.5);
    const halfway = m.position;
    m.select(1);
    assert.equal(m.position, halfway);
    m.advance(0.1);
    assert.ok(m.position < halfway && m.position > 1);
    m.advance(1);
    assert.ok(!m.moving);
  });
});

describe('Steel joint geometry and movement', () => {
  it('unthreads the nut before withdrawing the shank and front washer', () => {
    const early = computeBoltDisassembly(0.2);
    assert.ok(early.nutSpinRad > 0 && early.nutTravel > 0);
    assert.equal(early.bodyTravel, 0);
    const mid = computeBoltDisassembly(0.5);
    assert.equal(mid.nutSpinRad, 4 * Math.PI);
    assert.ok(mid.bodyTravel > 0);
    assert.equal(mid.frontWasherTravel, 0);
  });

  it('moves shop welds, stiffeners and fitted end plates as a unit during erection', () => {
    for (const id of ['extended-end-plate', 'extended-end-plate-4-8', 'simple-end-plate']) {
      const { parts } = build(id);
      const beam = parts.find(p => p.id === 'beam')!;
      for (const time of [beam.assembleStep - 1, beam.assembleStep - 0.7, beam.assembleStep]) {
        placePart(beam, time, seated);
        for (const p of parts.filter(p => ['end-plate', 'stiffeners', 'welds'].includes(p.id))) {
          assert.equal(placePart(p, time, seated).opacity, 1);
          assert.ok(Math.abs((p.group.position.x - p.basePos.x) - (beam.group.position.x - beam.basePos.x)) < 1e-8);
        }
      }
    }
    for (const variant of ['4e', '8es'] as const) {
      const { parts } = build('extended-end-plate-4-8', variant);
      assert.equal(parts.find(p => p.id === 'bolts')!.boltSets[0].positions.length, variant === '4e' ? 8 : 16);
    }
  });

  it('seats the beam before inserting bolts within a shared step', () => {
    const { parts } = build('direct-welded');
    const beam = parts.find(p => p.id === 'beam')!;
    const bolts = parts.find(p => p.id === 'erection-bolts')!;
    assert.equal(placePart(bolts, 1.4, seated).opacity, 0);
    placePart(beam, 1.6, seated);
    assert.ok(beam.group.position.equals(beam.basePos));
    assert.ok(placePart(bolts, 1.6, seated).fastener > 0);
  });

  it('separates paired splice covers to opposite sides and restores the bearing faces', () => {
    const { parts } = build('beam-splice');
    for (const p of parts.filter(p => p.id.endsWith('-plates'))) {
      const axis = p.id === 'web-plates' ? 'z' : 'y';
      placePart(p, 4, exploded);
      assert.equal(p.movingCovers.length, 2);
      for (const c of p.movingCovers) assert.ok(Math.abs(c.mesh.position[axis]) > Math.abs(c.rest[axis]));
      placePart(p, 4, seated);
      for (const c of p.movingCovers) assert.ok(c.mesh.position.equals(c.rest));
    }
  });

  it('pulls the two 8ES stiffeners away from the beam on opposite sides', () => {
    const { parts } = build('extended-end-plate-4-8');
    const stiffeners = parts.find(p => p.id === 'stiffeners')!;
    const [upper, lower] = stiffeners.meshes;
    const top = upper.position.y, bottom = lower.position.y;
    placePart(stiffeners, 6, exploded);
    assert.ok(upper.position.y > top && lower.position.y < bottom);
    placePart(stiffeners, 3, seated);
    assert.equal(upper.position.y, top);
    assert.equal(lower.position.y, bottom);
  });

  it('keeps projected member corners inside the mobile view throughout erection and explosion', () => {
    const { parts, defaultCamPos, defaultTarget } = build('extended-end-plate');
    const eye = defaultCamPos.sub(defaultTarget).setLength(5.65).add(defaultTarget);
    const fit = createHomeFraming(parts, eye, defaultTarget);
    const camera = new THREE.PerspectiveCamera(40, 0.62, 0.1, 100);
    camera.position.copy(eye);
    camera.lookAt(defaultTarget);
    camera.updateMatrixWorld();
    for (const [step, fraction] of [[0, 0], [2.4, 0], [6, 0], [6, 0.5], [6, 1]]) {
      for (const part of parts) placePart(part, step, computeExplodeStages(fraction));
      camera.zoom = 5.65 * Math.tan(Math.PI / 9) / fit(camera.aspect);
      camera.updateProjectionMatrix();
      for (const p of parts.filter(p => p.category === 'beam' || p.category === 'column')) {
        const { min, max } = new THREE.Box3().setFromObject(p.group);
        for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
          const point = new THREE.Vector3(x, y, z).project(camera);
          assert.ok(Math.max(Math.abs(point.x), Math.abs(point.y)) < 0.92);
        }
      }
    }
  });

  it('uses the undeformed mesh for CAD, fixes the beam root and restores all vertices', () => {
    const { parts } = build('extended-end-plate');
    const beam = parts.find(p => p.id === 'beam')!;
    const geometry = beam.meshes[0].geometry;
    const pos = geometry.attributes.position;
    const original = pos.array.slice();
    const normals = geometry.attributes.normal.array.slice();
    const left = geometry.boundingBox!.min.x, right = geometry.boundingBox!.max.x;
    const root = original.findIndex((v, i) => i % 3 === 0 && v === left);
    const tip = original.findIndex((v, i) => i % 3 === 0 && v === right);
    applyDrift(beam, -1);
    assert.equal(pos.array[root + 1], original[root + 1]);
    assert.ok(pos.array[tip + 1] < original[tip + 1]);
    ensureCadEdgesBuilt(parts, new THREE.LineBasicMaterial());
    const edges = beam.edgeLines[0].geometry.attributes.position;
    const before = edges.array.slice();
    applyDrift(beam, 1);
    assert.ok(pos.array[tip + 1] > original[tip + 1]);
    assert.notDeepEqual(edges.array, before);
    applyDrift(beam, 0);
    assert.deepEqual(edges.array, before);
    assert.deepEqual(pos.array, original);
    assert.deepEqual(geometry.attributes.normal.array, normals);
  });

  for (const conn of STEEL_CONNECTIONS_CATALOG) {
    it('keeps hardware axial and restores the assembled geometry for ' + conn.id, () => {
      const { parts, defaultCamPos, defaultTarget } = build(conn.id);
      const fit = createHomeFraming(parts, defaultCamPos, defaultTarget);
      const columnTravel = -(parts.find(p => p.id === 'column')?.explodeVec.x ?? 0);
      for (const fraction of [0, 0.25, 0.5, 1, 0.53, 0]) {
        const stages = computeExplodeStages(fraction);
        for (const part of parts) {
          const pose = placePart(part, conn.steps.length - 2, stages);
          assert.equal(pose.opacity, 1, part.id);
          if (!fraction) assert.ok(part.group.position.equals(part.basePos), part.id);
          if (part.boltSets.length && part.meshes.every(m => m instanceof THREE.InstancedMesh)) {
            assert.ok(part.group.position.equals(part.basePos));
          }
          for (const set of part.boltSets) {
            placeBolts(set, pose.fastener, stages, columnTravel, pose.ridesWithPlate);
            const matrix = new THREE.Matrix4();
            for (const instance of [set.headInst, set.shankInst, set.fwInst, set.rwInst, set.nutInst]) {
              set.positions.forEach((point, i) => {
                instance.getMatrixAt(i, matrix);
                const offset = new THREE.Vector3().setFromMatrixPosition(matrix).sub(point);
                assert.ok(offset.cross(set.normal).length() < 1e-6);
              });
            }
          }
        }
        assert.ok(Number.isFinite(fit(0.62)) && fit(0.62) > 0);
      }
    });
  }
});
