import { sectionProfile, type Profile } from '../../../data/chapters/section_profile';
import * as T from 'three';
import { gearOutline, gearMotion } from '../../../lib/mechanics/lesson_motion';
import type { BuiltAssembly } from '../../mechanics3d/mechanics3d_helpers';
import { kit } from './assemblies';

export function gearAssembly(root: T.Group): BuiltAssembly {
  const { part, ...rest } = kit(root);
  const wheels = [0, 1].map((i) => {
    const wheel = part(
      new T.BufferGeometry(),
      i ? 0x216ed2 : 0x7187a4,
      i
        ? {
            id: 'driven',
            fa: 'چرخ‌دندهٔ خروجی',
            en: 'Driven gear',
            faDesc: 'با صرف‌نظر از اتلاف، گشتاور به نسبت شعاع زیاد و سرعت زاویه‌ای به همان نسبت کم می‌شود.',
            enDesc:
              'In an ideal pair, torque increases and angular speed decreases by the pitch radius ratio.',
          }
        : {
            id: 'driver',
            fa: 'چرخ‌دندهٔ محرک',
            en: 'Driver',
            faDesc: 'سرعت مماسی روی دو دایرهٔ گام در محل تماس برابر است.',
            enDesc: 'The pitch circles have the same tangential speed at contact.',
          },
    );
    const spindle = part(new T.CylinderGeometry(1, 1, 1, 32).rotateX(Math.PI / 2), 0x44597e);
    const mark = part(new T.BoxGeometry(0.78, 0.048, 0.04), 0xffbd38);
    mark.position.set(0.5, 0, 0.235);
    wheel.add(mark);
    return { wheel, spindle, count: 0 };
  });
  return {
    ...rest,
    update({ params: p, wave, showWire, explode, showStress }) {
      const { input, output, driver, driven } = gearMotion(p.ratio, wave);
      const big = 1.61,
        small = big / p.ratio;
      wheels.forEach((g, i) => {
        const r = i ? big : small,
          n = i ? driven : driver;
        if (n !== g.count) {
          const shape = new T.Shape(gearOutline(n).map(([x, y]) => new T.Vector2(x, y)));
          const hole = new T.Path();
          hole.absarc(0, 0, 0.085, 0, Math.PI * 2, true);
          shape.holes.push(hole);
          g.wheel.geometry.dispose();
          g.wheel.geometry = new T.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: false }).translate(
            0,
            0,
            -0.21,
          );
          g.count = n;
        }
        const x = i ? small : -big;
        g.wheel.position.set(x, 0.25, explode * (i ? -0.62 : 0.62));
        g.wheel.material.wireframe = showWire;
        g.wheel.material.color.setHex(i && showStress ? 0x216ed2 : 0x7187a4);
        g.wheel.scale.set(r, r, 1);
        g.wheel.rotation.z = i ? output + Math.PI / n : input;
        const d = i ? p.d2 * 0.003 + 0.08 : 0.15;
        g.spindle.scale.set(d, d, 1.56);
        g.spindle.position.set(x, 0.25, 0);
      });
    },
  };
}

export function sectionAssembly(root: T.Group, shear: boolean, shape: Profile = 'rect'): BuiltAssembly {
  const { part, ...rest } = kit(root);
  const pieces = Array.from({ length: shape === 'rect' ? 1 : shape === 'T' ? 2 : 3 }, (_, i) => {
    const body = part(new T.BoxGeometry(3, 1, 1, 1, 30, 1), 0xffffff, {
      id: 'zone' + i,
      fa: shear ? 'برش عرضی' : 'تنش خمشی',
      en: shear ? 'Transverse shear' : 'Bending stress',
      faDesc: shear
        ? 'در رابطهٔ VQ/It عرض موضعی مهم است. تغییر عرض می‌تواند تنش برشی را در مرز بال و جان تغییر دهد.'
        : 'تنش خمشی در محور خنثی صفر است. بالای آن فشار و پایین آن کشش است.',
      enDesc: shear
        ? 'Local width matters in VQ/It. Shear can jump where a flange meets a web.'
        : 'Stress is zero at the neutral axis, compressive above and tensile below.',
    });
    const pos = body.geometry.getAttribute('position');
    const colors = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
    body.geometry.setAttribute('color', colors);
    body.material.vertexColors = true;
    const layer = part(new T.BoxGeometry(3.05, 0.031, 1), 0xf5ab28);
    return { body, layer, pos, colors };
  });
  const bars = Array.from({ length: 25 }, () => part(new T.BoxGeometry(1, 0.026, 0.032), 0x169cde));
  const base = new T.Color(0xc9d7e8),
    hot = new T.Color(shear ? 0x06bc94 : 0xea4b41),
    cool = new T.Color(0x1d63dc),
    color = new T.Color();
  return {
    ...rest,
    update({ params: p, wave, showWire, showStress }) {
      const section = sectionProfile(p, shape);
      const scale = Math.min(2.6 / p.h, 1.9 / p.b);
      const intensity = Math.min(1, 0.32 + p.peak / (shear ? 6 : 90));
      const cut = p.h * (1 - wave);
      const at = (z: number) => 0.25 + scale * (z - p.h / 2);
      pieces.forEach(({ body, layer, pos, colors }, i) => {
        const r = section.pieces[i];
        body.scale.set(1, r.depth * scale, r.width * scale);
        body.position.set(-0.92, at(r.center), r.x * scale);
        layer.scale.z = r.width * scale + 0.04;
        layer.position.set(-0.92, at(cut), r.x * scale);
        layer.visible = cut >= r.bottom && cut <= r.bottom + r.depth;
        body.material.wireframe = showWire;
        for (let j = 0; j < pos.count; j++) {
          const ratio = section.ratio(
            r.center + pos.getY(j) * r.depth,
            shear,
            shape === 'U' && i > 0 ? 2 * r.width : r.width,
          );
          color.copy(base).lerp(ratio > 0 ? hot : cool, showStress ? intensity * Math.abs(ratio) : 0);
          colors.setXYZ(j, color.r, color.g, color.b);
        }
        colors.needsUpdate = true;
      });
      bars.forEach((bar, i) => {
        const z = (p.h * i) / 24,
          v = section.ratio(z, shear);
        const size = v * intensity * (shear ? 1.64 : 0.96);
        bar.scale.x = Math.abs(size);
        bar.position.set((shear ? 0.91 : 1.75) + size / 2, at(z), 0);
        bar.visible = showStress && Math.abs(size) > 0.0001;
        bar.material.color.copy(v > 0 ? hot : cool);
      });
    },
  };
}

export function axialAssembly(root: T.Group): BuiltAssembly {
  const { part, arrow, ...rest } = kit(root);
  const body = part(new T.BoxGeometry(1, 1, 1), 0x227bd4, {
    id: 'rod',
    fa: 'میلهٔ محوری',
    en: 'Axial member',
    faDesc: 'تنش میانگین با نیروی کششی نسبت مستقیم و با مساحت مقطع نسبت وارون دارد.',
    enDesc: 'Average stress increases with tension and decreases as area increases.',
  });
  const wall = part(new T.BoxGeometry(0.22, 2.38, 1.94), 0x7387a2);
  wall.position.set(-2.31, 0.25, 0);
  const section = part(new T.BoxGeometry(0.046, 1, 1), 0x11d3b9);
  const force = arrow(0xff9f22, -Math.PI / 2);
  const neutral = new T.Color(0x196ac6),
    hot = new T.Color(0xed542f);
  return {
    ...rest,
    update({ params: p, wave, showWire, showStress }) {
      const L = 3.64 + wave * 0.4,
        H = p.b * 0.019,
        W = p.t * 0.019;
      body.scale.set(L, H, W);
      body.position.set(-2.2 + L / 2, 0.25, 0);
      body.material.wireframe = showWire;
      body.material.color
        .copy(neutral)
        .lerp(hot, showStress ? Math.min(1, (p.P * 1000) / (p.b * p.t * 300)) * wave : 0);
      section.position.set(-2.2 + L * 0.48, 0.25, 0);
      section.scale.set(1, H + 0.026, W + 0.026);
      force.position.set(-2.2 + L, 0.25, 0);
      force.scale.y = 0.35 + 0.44 * wave;
      force.visible = wave > 0;
    },
  };
}
