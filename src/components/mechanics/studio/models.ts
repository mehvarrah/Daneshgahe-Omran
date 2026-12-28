import * as T from 'three';
import { computeTrussForces } from '../../../lib/mechanics/statics_diagram_math';
import { rotatePlane, twistAngle, deflectionShape } from '../../../lib/mechanics/lesson_motion';
import type { BuiltAssembly } from '../../mechanics3d/mechanics3d_helpers';
import { kit } from './assemblies';

// Five two-force members, pin at A and roller at B. All geometry is in the
// plane of the truss, with the same scale along both axes.
export function trussAssembly(root: T.Group): BuiltAssembly {
  const { part, arrow, ...rest } = kit(root);
  const joints = Array.from({ length: 4 }, () => {
    const boss = part(new T.CylinderGeometry(0.136, 0.136, 0.28, 32), 0xa9c6eb);
    boss.rotation.x = Math.PI / 2;
    const bolt = part(new T.CylinderGeometry(0.079, 0.079, 0.35, 6), 0x445470);
    boss.add(bolt);
    return boss;
  });
  const names = ['AC', 'CB', 'AD', 'DB', 'CD'];
  const bars = names.map((name, i) =>
    part(new T.BoxGeometry(1, 0.119, 0.155), 0x5788c1, {
      id: name,
      fa: name,
      en: name,
      faDesc:
        i < 2
          ? 'عضو فشاری است. با کاهش ارتفاع، نیروی فشاری بیشتر می‌شود.'
          : i < 4
            ? 'کشش عضو پایین، مؤلفهٔ افقی نیروی عضو مورب را متعادل می‌کند.'
            : 'در گره D بار خارجی نداریم و دو عضو دیگر هم‌راستا هستند. پس نیروی CD صفر است.',
      enDesc:
        i < 2
          ? 'Lowering the apex increases compression.'
          : i < 4
            ? 'Bottom chord tension balances the horizontal component of the diagonal force.'
            : 'At D the other two bars are collinear and there is no applied load, so CD carries zero force.',
    }),
  );
  const reactions = [-2.28, 2.28].map((x, i) => {
    const path = new T.Shape();
    path.moveTo(-0.25, -0.28);
    path.lineTo(0, 0);
    path.lineTo(0.25, -0.28);
    path.closePath();
    const support = part(new T.ExtrudeGeometry(path, { depth: 0.42, bevelEnabled: false }), 0x748eac);
    support.position.set(x, -0.64, -0.21);
    if (i === 1)
      for (const d of [-0.126, 0.126]) {
        const roller = part(new T.CylinderGeometry(0.06, 0.06, 0.42, 20), 0xebac46);
        roller.rotation.x = Math.PI / 2;
        roller.position.set(x + d, -0.98, 0);
      }
    const base = part(new T.BoxGeometry(0.64, 0.056, 0.55), 0x556b93);
    base.position.set(x, i ? -1.065 : -0.953, 0);
    const reaction = arrow(0x20ceaa, 0);
    reaction.position.set(x, -1.47, 0.32);
    return reaction;
  });
  const load = arrow(0xff9f22, Math.PI);
  const pairs = [
    [0, 1],
    [1, 2],
    [0, 3],
    [3, 2],
    [3, 1],
  ];
  return {
    ...rest,
    update({ params: p, showStress, showWire }) {
      const r = computeTrussForces(p.P, p.L, p.h);
      const y = -0.64 + (4.56 * r.height_m) / r.span_m;
      joints[0].position.set(-2.28, -0.64, 0);
      joints[1].position.set(0, y, 0);
      joints[2].position.set(2.28, -0.64, 0);
      joints[3].position.set(0, -0.64, 0);
      bars.forEach((b, i) => {
        const a = joints[pairs[i][0]].position,
          c = joints[pairs[i][1]].position;
        b.scale.x = a.distanceTo(c);
        b.position.lerpVectors(a, c, 0.5);
        b.rotation.z = Math.atan2(c.y - a.y, c.x - a.x);
        b.material.color.setHex(!showStress || i === 4 ? 0x8097ae : i < 2 ? 0xef5242 : 0x079fd7);
        b.material.wireframe = showWire;
      });
      load.scale.y = 0.35 + (0.44 * r.P_kN) / 80;
      load.position.set(0, y + load.scale.y + 0.13, 0);
      reactions.forEach((x) => (x.scale.y = 0.35 + (0.32 * r.Ay_kN) / 40));
    },
  };
}

export function stressAssembly(root: T.Group): BuiltAssembly {
  const { part, arrow, ...rest } = kit(root);
  const box = part(new T.BoxGeometry(1.86, 1.86, 1.12), 0x2376c7, {
    id: 'plane',
    fa: 'المان تنش صفحه‌ای',
    en: 'Plane stress element',
    faDesc:
      'روی هر وجه، پیکان طلایی تنش عمودی و پیکان فیروزه‌ای تنش برشی است. وجه طلایی جهت مثبت محور جدید را نشان می‌دهد.',
    enDesc:
      'Gold arrows are normal stresses and teal arrows are shear. The gold face marks the positive rotated x axis.',
  });
  const face = part(new T.BoxGeometry(0.025, 1.86, 1.12), 0xd98b25);
  face.position.x = 0.935;
  box.add(face);
  const edges = new T.LineSegments(
    new T.EdgesGeometry(box.geometry),
    new T.LineBasicMaterial({ color: 0xb6efff }),
  );
  box.add(edges);
  const sides = Array.from({ length: 4 }, (_, i) => {
    const frame = new T.Group();
    box.add(frame);
    frame.rotation.z = (i * Math.PI) / 2;
    const normal = arrow(0xffa51e, 0),
      shear = arrow(0x18ded4, 0);
    frame.add(normal, shear);
    return { normal, shear };
  });
  const ring = part(new T.TorusGeometry(1.42, 0.012, 8, 90), 0x72889f);
  ring.position.set(0, 0.25, -0.86);
  const reference = part(new T.BoxGeometry(3.2, 0.025, 0.025), 0xa5bed7);
  reference.position.set(0, 0.25, -0.86);
  box.position.y = 0.25;
  return {
    ...rest,
    update({ params: p, wave, showWire, showStress }) {
      const angle = wave * Math.PI;
      const r = rotatePlane(p.sx, p.sy, p.txy, angle);
      const scale = 1.04 / Math.max(1, Math.abs(r.c) + r.r);
      box.rotation.z = angle;
      box.material.wireframe = showWire;
      sides.forEach(({ normal, shear }, i) => {
        const n = i % 2 ? r.other : r.normal,
          t = i % 2 ? -r.shear : r.shear;
        normal.visible = showStress && Math.abs(n) * scale > 0.005;
        normal.scale.y = 0.24 + Math.abs(n) * scale;
        normal.position.set(1.08 + (n < 0 ? normal.scale.y : 0), 0, -0.18);
        normal.rotation.z = n < 0 ? Math.PI / 2 : -Math.PI / 2;
        shear.visible = showStress && Math.abs(t) * scale > 0.005;
        shear.scale.y = 0.24 + Math.abs(t) * scale;
        shear.position.set(1.14, (-Math.sign(t) * shear.scale.y) / 2, 0.57);
        shear.rotation.z = t < 0 ? Math.PI : 0;
      });
    },
  };
}

export function shaftAssembly(root: T.Group): BuiltAssembly {
  const { part, ...rest } = kit(root);
  const wall = part(new T.BoxGeometry(0.23, 2.1, 2.1), 0x516886);
  wall.position.set(-2.25, 0.25, 0);
  for (const y of [-0.84, 0.84])
    for (const z of [-0.84, 0.84]) {
      const bolt = part(new T.CylinderGeometry(0.094, 0.094, 0.1, 6), 0xb2cbe0);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(-2.11, 0.25 + y, z);
    }
  const shaft = part(new T.CylinderGeometry(1, 1, 1, 48, 32).rotateZ(-Math.PI / 2), 0x1265b5, {
    id: 'shaft',
    fa: 'شفت دایره‌ای توپر',
    en: 'Solid shaft',
    faDesc: 'نوار طلایی ابتدا مستقیم است. دوران از صفر در تکیه‌گاه تا بیشینه در انتهای آزاد رشد می‌کند.',
    enDesc:
      'The gold line starts straight. Rotation increases from zero at the wall to its maximum at the free end.',
  });
  const marks = Array.from({ length: 12 }, (_, i) => {
    const geometry = new T.BufferGeometry().setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array(33 * 3), 3),
    );
    const line = new T.Line(geometry, new T.LineBasicMaterial({ color: i === 0 ? 0xffae28 : 0x9de8ff }));
    line.frustumCulled = false;
    root.add(line);
    return line;
  });
  const bands = Array.from({ length: 7 }, () =>
    part(new T.TorusGeometry(1, 0.013, 6, 56).rotateY(Math.PI / 2), 0x86b9d8),
  );
  const radius = part(new T.BoxGeometry(0.05, 0.048, 1), 0xffad27);
  const pivot = new T.Group();
  root.add(pivot);
  pivot.add(radius);
  const torque = part(new T.TorusGeometry(1, 0.036, 10, 64, Math.PI * 1.52).rotateY(-Math.PI / 2), 0xffac20);
  const head = part(new T.ConeGeometry(0.115, 0.28, 20), 0xffac20);
  head.rotation.x = Math.PI / 2 - 0.063;
  return {
    ...rest,
    update({ params: p, wave, showWire, showStress }) {
      const r = 0.29 + p.c * 0.0105,
        L = 3.12 + p.L * 0.35,
        end = -2.14 + L;
      const phi = twistAngle(p.angle, wave);
      shaft.position.set(-2.14 + L / 2, 0.25, 0);
      shaft.scale.set(L, r, r);
      shaft.material.wireframe = showWire;
      shaft.material.color.setHex(showStress ? 0x1265b5 : 0x748ca2);
      marks.forEach((line, i) => {
        const pos = line.geometry.getAttribute('position');
        for (let j = 0; j <= 32; j++) {
          const u = j / 32,
            theta = (i * Math.PI) / 6 + phi * u;
          pos.setXYZ(j, -2.14 + L * u, 0.25 + (r + 0.004) * Math.sin(theta), (r + 0.004) * Math.cos(theta));
        }
        pos.needsUpdate = true;
      });
      bands.forEach((b, i) => {
        b.scale.setScalar(r);
        b.position.set(-2.14 + (i * L) / 6, 0.25, 0);
      });
      pivot.position.set(end + 0.012, 0.25, 0);
      pivot.rotation.x = -phi;
      radius.scale.z = r;
      radius.position.z = r / 2;
      torque.scale.setScalar(r + 0.28);
      torque.position.set(end, 0.25, 0);
      head.position.set(end, 0.25 - (r + 0.28), 0.063 * (r + 0.28));
    },
  };
}

export function deflectionAssembly(root: T.Group): BuiltAssembly {
  const { part, arrow, ...rest } = kit(root);
  const beams = [false, true].map((cant) => {
    const beam = part(
      new T.BoxGeometry(4.4, 0.205, 0.44, 64, 3, 2),
      cant ? 0x078a9f : 0x226dcc,
      cant
        ? {
            id: 'cant',
            fa: 'طره',
            en: 'Cantilever',
            faDesc: 'خیز و شیب در گیرداری صفرند. بیشینهٔ خیز در انتهای آزاد است.',
            enDesc: 'Zero slope and deflection at the wall. Maximum deflection at the free end.',
          }
        : {
            id: 'simple',
            fa: 'تیر ساده',
            en: 'Simply supported',
            faDesc: 'خیز در هر دو تکیه‌گاه صفر و در وسط بیشینه است.',
            enDesc: 'Zero deflection at both supports. Maximum deflection at midspan.',
          },
    );
    beam.position.y = cant ? -0.32 : 1;
    const pos = beam.geometry.getAttribute('position'),
      reference = new Float32Array(pos.array);
    const force = arrow(0xff9f22, Math.PI);
    const axis = part(new T.BoxGeometry(4.4, 0.018, 0.018), 0xb3cadf);
    axis.position.set(0, beam.position.y, 0.25);
    return { beam, pos, reference, force };
  });
  const wall = part(new T.BoxGeometry(0.24, 0.89, 0.82), 0x637b94);
  wall.position.set(-2.32, -0.32, 0);
  for (const x of [-2.2, 2.2]) {
    const shape = new T.Shape();
    shape.moveTo(-0.22, -0.27);
    shape.lineTo(0, 0);
    shape.lineTo(0.22, -0.27);
    shape.closePath();
    const support = part(new T.ExtrudeGeometry(shape, { depth: 0.54, bevelEnabled: false }), 0x859ec1);
    support.position.set(x, 0.9, -0.27);
    if (x > 0)
      for (const d of [-0.11, 0.11]) {
        const roller = part(new T.CylinderGeometry(0.062, 0.062, 0.5, 20), 0xe5ae42);
        roller.rotation.x = Math.PI / 2;
        roller.position.set(x + d, 0.566, 0);
      }
  }
  return {
    ...rest,
    update({ params: p, wave, showWire, showStress }) {
      const factor = (0.99 * wave) / Math.max(36, p.cant);
      beams.forEach(({ beam, pos, reference, force }, i) => {
        const peak = factor * (i ? p.cant : p.simple);
        for (let j = 0; j < pos.count; j++)
          pos.setY(j, reference[3 * j + 1] - peak * deflectionShape(reference[3 * j] / 4.4 + 0.5, !!i));
        pos.needsUpdate = true;
        beam.geometry.computeVertexNormals();
        beam.material.wireframe = showWire;
        beam.material.color.setHex(!showStress ? 0x829cbb : i ? 0x078a9f : 0x226dcc);
        force.visible = wave > 0;
        force.scale.y = 0.25 + (0.42 * p.P * wave) / 90;
        force.position.set(i ? 2.2 : 0, beam.position.y + 0.106 - peak + force.scale.y, 0);
      });
    },
  };
}
