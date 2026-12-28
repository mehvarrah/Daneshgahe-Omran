import * as T from 'three';
import { beamAt } from '../../../lib/mechanics/lesson_motion';
import type { BuiltAssembly, PartMeta } from '../../mechanics3d/mechanics3d_helpers';

export function kit(root: T.Group) {
  const inspectables: T.Object3D[] = [];
  function part(geometry: T.BufferGeometry, color: number, meta?: PartMeta) {
    const m = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness: 0.36, metalness: 0.32 }));
    m.castShadow = m.receiveShadow = true;
    if (meta) {
      m.userData.partMeta = meta;
      inspectables.push(m);
    }
    root.add(m);
    return m;
  }
  const arrow = (color: number, dir: number) => {
    const g = new T.Group();
    const rod = part(new T.CylinderGeometry(0.036, 0.036, 0.71, 16), color);
    const tip = part(new T.ConeGeometry(0.117, 0.31, 18), color);
    rod.position.y = 0.35;
    tip.position.y = 0.84;
    g.add(rod, tip);
    g.rotation.z = dir;
    root.add(g);
    return g;
  };
  return { part, arrow, inspectables, disposeFns: [] };
}
// Extrusion is through the thickness. Each plate has a cylindrical bore so
// the two ligaments remain visible as the pin is lifted clear of the joint.
function eye(width: number, thickness: number, hole: number) {
  const R = width / 2;
  const shape = new T.Shape();
  shape.moveTo(2.18, -R);
  shape.lineTo(0, -R);
  shape.absarc(0, 0, R, -Math.PI / 2, -Math.PI * 1.5, true);
  shape.lineTo(2.18, R);
  shape.closePath();
  const path = new T.Path();
  path.absarc(0, 0, hole, 0, Math.PI * 2, false);
  shape.holes.push(path);
  const geo = new T.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 26 });
  return geo.translate(0, 0, -thickness / 2).rotateX(-Math.PI / 2);
}
export function jointAssembly(root: T.Group, double: boolean): BuiltAssembly {
  const { part, arrow, ...rest } = kit(root);
  const plate = part(new T.BufferGeometry(), 0x187ace, {
    id: 'eye',
    fa: 'ورق کششی',
    en: 'Tension plate',
    faDesc: 'در امتداد سوراخ فقط دو نوار کناری بار می‌برند.',
    enDesc: 'Only the two ligaments carry tension at the hole.',
  });
  const jaws = Array.from({ length: double ? 2 : 1 }, (_, i) => {
    const jaw = part(new T.BufferGeometry(), 0x738da9, {
      id: 'lug' + i,
      fa: 'ورق تکیه‌گاه',
      en: 'Support plate',
      faDesc: double
        ? 'در اتصال متقارن، هر شاخه نیمی از نیرو را می‌گیرد.'
        : 'یک سطح برش بین دو ورق وجود دارد.',
      enDesc: double
        ? 'Symmetric lugs carry half the load each.'
        : 'There is one shear plane at the interface.',
    });
    jaw.rotation.y = Math.PI;
    return jaw;
  });
  const pin = part(new T.CylinderGeometry(1, 1, 1, 48), 0xe49632, {
    id: 'pin',
    fa: 'پین اتصال',
    en: 'Pin',
    faDesc: 'سطح برش عمود بر محور پین است.',
    enDesc: 'Shear acts across a section perpendicular to the pin axis.',
  });
  const caps = [-1, 1].map(() => part(new T.CylinderGeometry(1, 1, 0.088, 40), 0xffb043));
  const cuts = [-1, 1].map(() => part(new T.BoxGeometry(0.046, 1, 1), 0x51e9b9));
  const rings = jaws.map(() => part(new T.CylinderGeometry(1, 1, 0.038, 36), 0xff6441));
  const bearing = part(new T.BoxGeometry(0.04, 1, 1), 0xee5526);
  const pull = arrow(0xff922c, -Math.PI / 2);
  const reactions = jaws.map(() => arrow(0x10be96, Math.PI / 2));
  let signature = '';
  return {
    ...rest,
    update({ params: p, wave, lesson, explode, showWire, showStress }) {
      const w = p.b * 0.025,
        h = p.t * 0.025,
        r = p.d * 0.0125;
      const scene = lesson?.scene;
      const k = lesson?.phase ?? wave;
      const key = [w, h, r].join('/');
      if (signature !== key) {
        signature = key;
        for (const item of [plate, ...jaws]) {
          item.geometry.dispose();
          item.geometry = eye(w, h, r + 0.004);
        }
      }
      const pullOut = Math.max(explode, scene === 'explode_load' ? Math.sin(k * Math.PI) : 0);
      const net = scene === 'cut_net',
        gross = scene === 'cut_gross';
      const gap = 0.55 * pullOut;
      const y = double ? 0.28 : 0.28 + (h + gap) / 2;
      const height = h * (double ? 3 : 2) + 0.18;
      plate.position.y = y;
      pin.position.y = 0.28 + pullOut * 1.32 + (net || scene === 'bearing_proj' ? k * 1.5 : 0);
      pin.scale.set(r, height, r);
      caps.forEach((c, i) => {
        c.position.y = pin.position.y + ((i ? 1 : -1) * height) / 2;
        c.scale.set(r * 1.25, 1, r * 1.25);
      });
      jaws.forEach((jaw, i) => {
        const sign = i === 0 ? -1 : 1;
        jaw.position.y = y + sign * (h + gap);
        reactions[i].position.set(-2.16, jaw.position.y, 0);
        reactions[i].scale.y = 0.25 + (0.63 * Math.min(1, p.P / 90) * (0.45 + 0.55 * wave)) / jaws.length;
        rings[i].scale.set(r + 0.07, 1, r + 0.07);
        rings[i].position.y = y + sign * (h / 2 + gap / 2);
        rings[i].visible = scene === 'shear_cut';
      });
      pull.position.set(2.16, y, 0);
      pull.scale.y = 0.25 + 0.63 * Math.min(1, p.P / 90) * (0.45 + 0.55 * wave);
      cuts.forEach((cut, i) => {
        const length = w / 2 - (net ? r : 0);
        cut.scale.set(1, h + 0.042, length);
        cut.position.set(net ? 0 : 1.04, y, (i ? 1 : -1) * (w / 2 - length / 2));
        cut.visible = net || gross;
      });
      bearing.scale.set(1, h + 0.04, 2 * r);
      bearing.position.set(-r, y, 0);
      bearing.visible = scene === 'bearing_proj';
      plate.material.wireframe = showWire;
      plate.material.color.setHex(showStress ? 0x187ace : 0x9caec2);
      if (showStress)
        plate.material.color.lerp(
          new T.Color(0xed6147),
          Math.min(1, (p.P * 1000) / (p.t * (p.b - p.d) * 300)) * wave,
        );
    },
  };
}

export function beamAssembly(root: T.Group): BuiltAssembly {
  const { part, arrow, ...rest } = kit(root);
  const body = part(new T.BoxGeometry(4.8, 0.46, 0.54, 64, 6, 2), 0xffffff, {
    id: 'beam',
    fa: 'تیر دو سر ساده',
    en: 'Simply supported beam',
    faDesc: 'با لنگر مثبت، تار بالا فشاری و تار پایین کششی است. خیز بزرگ‌نمایی شده است.',
    enDesc: 'Sagging puts the top in compression and the bottom in tension. Deflection is amplified.',
  });
  const pos = body.geometry.getAttribute('position');
  const original = new Float32Array(pos.array);
  const colors = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
  body.geometry.setAttribute('color', colors);
  body.material.vertexColors = true;
  body.position.y = 0.22;
  const supports = [-2.4, 2.4].map((x, i) => {
    const shape = new T.Shape();
    shape.moveTo(-0.29, -0.35);
    shape.lineTo(0, 0);
    shape.lineTo(0.29, -0.35);
    shape.closePath();
    const shoe = part(new T.ExtrudeGeometry(shape, { depth: 0.62, bevelEnabled: false }), 0x647995);
    shoe.position.set(x, -0.01, -0.31);
    if (i)
      for (const d of [-0.16, 0.16]) {
        const roller = part(new T.CylinderGeometry(0.079, 0.079, 0.62, 20), 0xebac46);
        roller.rotation.x = Math.PI / 2;
        roller.position.set(x + d, -0.44, 0);
      }
    const reaction = arrow(0x10b393, 0);
    reaction.position.set(x, -1, 0.49);
    return reaction;
  });
  const force = arrow(0xff9b25, Math.PI);
  const cut = part(new T.BoxGeometry(0.042, 0.68, 0.78), 0xffb646, {
    id: 'cut',
    fa: 'مقطع متحرک',
    en: 'Moving section',
    faDesc: 'برش زیر بار متمرکز به اندازهٔ بار جهش می‌کند. لنگر پیوسته است.',
    enDesc: 'Shear jumps by the point load. Moment remains continuous.',
  });
  const cool = new T.Color(0x1667e3),
    warm = new T.Color(0xea483e),
    neutral = new T.Color(0xccdce7),
    color = new T.Color();
  return {
    ...rest,
    update({ params: p, lesson, showStress, showWire, wave }) {
      const u = p.a / p.L,
        phase = lesson?.phase ?? wave;
      const { left, right } = beamAt(p, phase);
      // Simply supported beam with one point load. Dimensionless Green's function,
      // multiplied by a common visual scale rather than inventing an EI.
      function sag(t: number) {
        const b = t <= u ? 1 - u : u,
          z = t <= u ? t : 1 - t;
        return (
          (-b * z * (1 - b * b - z * z) * 2.6 * (p.P / 60) * Math.pow(p.L / 6, 3)) /
          (1 + (p.P / 100) * Math.pow(p.L / 6, 3))
        );
      }
      for (let i = 0; i < pos.count; i++) {
        const t = original[3 * i] / 4.8 + 0.5,
          y = original[3 * i + 1];
        pos.setY(i, y + sag(t));
        const M = (t < u ? left * t : right * (1 - t)) * p.L;
        color.copy(neutral);
        if (showStress) color.lerp(y > 0 ? cool : warm, Math.min(1, (Math.abs(y / 0.23) * M) / 60));
        colors.setXYZ(i, color.r, color.g, color.b);
      }
      pos.needsUpdate = colors.needsUpdate = true;
      body.geometry.computeVertexNormals();
      body.material.wireframe = showWire;
      force.scale.y = 0.5 + (0.68 * p.P) / 120;
      force.position.set(-2.4 + 4.8 * u, 0.45 + sag(u) + force.scale.y, 0);
      supports[0].scale.y = 0.42 + (0.59 * left) / p.P;
      supports[1].scale.y = 0.42 + (0.59 * right) / p.P;
      cut.position.set((phase - 0.5) * 4.8, 0.22 + sag(phase), 0);
    },
  };
}
