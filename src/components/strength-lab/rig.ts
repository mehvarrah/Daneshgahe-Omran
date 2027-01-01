import * as T from 'three';
import { assembly, Kit, type Point } from '../soil-lab/kit';
import { instrument, type Specimen } from '../../lib/strength_lab/experiments';

const ink = 0x1d354b,
  pale = 0xe8eff2,
  yellow = 0xffb235,
  black = 0x172533;
const sides = [-1, 1];
const half = Math.PI / 2;

export function apparatus(scene: T.Scene, s: Specimen, k: Kit) {
  const {
    id,
    dimensions: [a, b, c],
  } = s;
  const read = instrument(s);
  const rig = assembly(scene);
  const pins: T.Object3D[] = [];
  function pin(parent: T.Object3D, n: number, ...p: Point) {
    pins[n] = assembly(parent, ...p);
  }
  const box = k.box.bind(k),
    cyl = k.cyl.bind(k);
  const paint = k.enamel,
    metal = k.steel,
    dark = k.darkSteel;
  const specimen = [k.gold, metal, k.brass, 0xe3905b, dark][s.material];
  const horizontal = ['bending', 'pressure', 'thermal', 'fatigue', 'torsion', 'impact'].includes(id);
  const width = horizontal ? 6.9 : 4.25;
  const height = horizontal ? (id === 'impact' ? 6.6 : id === 'bending' ? 5.3 : 4.6) : 6.75;

  function bolt(parent: T.Object3D, x: number, y: number, z: number, r = 0.064) {
    cyl(parent, dark, r * 1.26, 0.026, x, y, z).rotation.x = half;
    cyl(parent, metal, r, 0.054, x, y, z + 0.021, 1, 6).rotation.x = half;
  }
  function hose(points: Point[], r = 0.034, color = black, parent = rig) {
    const curve = new T.CatmullRomCurve3(points.map((pt) => new T.Vector3(...pt)));
    return k.mesh(parent, new T.TubeGeometry(curve, 32, r, 8), color, 0, 0, 0);
  }
  function wheel(
    parent: T.Object3D,
    r: number,
    h: number,
    x: number,
    y: number,
    z: number,
    surface: number | T.Material = metal,
  ) {
    const m = cyl(parent, surface, r, h, x, y, z);
    m.rotation.z = half;
    return m;
  }
  // The common controller reads the same channel as the digital instruments.
  function controller() {
    const lcd = assembly(rig, width / 2 - 0.79, 0.47, 1.095);
    box(lcd, black, 1.29, 0.44, 0.08, 0, 0, 0, 0.04);
    const update = k.display(lcd, 0.79, -0.16, 0, 0.045);
    for (const [x, r, col, depth] of [
      [0.414, 0.153, yellow, 0.06],
      [0.414, 0.106, 0xcd2829, 0.12],
    ]) {
      cyl(lcd, col, r, depth, x, 0, depth / 2 + 0.04).rotation.x = half;
    }
    return update;
  }
  k.shadow(rig, width * 1.87, 5.55);
  k.shadow(rig, width * 1.47, 3.75, 0, 0, 0.009);
  for (const d of sides) {
    for (const z of sides) {
      cyl(rig, black, 0.185, 0.17, d * (width / 2 - 0.34), 0.1, z * 0.78);
      k.shadow(rig, 0.88, 0.88, d * (width / 2 - 0.34), z * 0.78);
    }
    for (let i = 0; i < 8; i++) {
      box(rig, black, 0.02, 0.24, 0.052, (d * width) / 2, 0.45, i * 0.12 - 0.3);
    }
  }
  box(rig, ink, width, 0.58, 2.18, 0, 0.43, 0, 0.09);
  box(rig, paint, width + 0.015, 0.08, 2.19, 0, 0.7, 0, 0.03);
  box(rig, pale, width + 0.03, 0.18, 2.21, 0, 0.818, 0, 0.045);
  box(rig, dark, width - 0.25, 0.055, 1.78, 0, 0.935, 0, 0.018);
  for (let i = 0; i < 4; i++) box(rig, ink, width - 0.4, 0.01, 0.039, 0, 0.964, 0.6 - i * 0.4);
  const display = controller();
  k.print(rig, 'OMRAN   /   LAB', 1.4, 0.285, 0.94 - width / 2, 0.445, 1.093, '#172e40', '#dcecf3');
  let pose = (_p: number) => {};
  function press(w: number, top: number) {
    for (const d of sides) {
      const x = w * d;
      box(rig, paint, 0.42, top - 0.88, 0.56, x, (top + 0.88) / 2, -0.5, 0.06);
      box(rig, ink, 0.15, top - 1, 0.03, x, (top + 1) / 2, -0.205);
      cyl(rig, metal, 0.13, top - 0.4, x, (top + 1.2) / 2, 0.23);
      cyl(rig, dark, 0.19, 0.09, x, top + 0.37, 0.23, 1, 6);
      for (const y of [1.13, top - 0.42]) {
        cyl(rig, dark, 0.207, 0.31, x, y, 0.23);
        cyl(rig, paint, 0.21, 0.105, x, y, 0.23);
        cyl(rig, metal, 0.219, 0.023, x, y + 0.106, 0.23);
      }
      for (const y of [top - 0.11, top + 0.11]) bolt(rig, x, y, 0.651, 0.058);
    }
    const ruler = k.texture(64, 1024, (ctx) => {
      ctx.fillStyle = '#f7f6e7';
      ctx.fillRect(0, 0, 64, 1024);
      ctx.fillStyle = '#0b1b2c';
      for (let i = 0; i < 80; i++) ctx.fillRect(0, i * 12.8, i % 5 ? 22 : 49, i % 5 ? 3 : 5);
    });
    k.plate(
      rig,
      new T.MeshBasicMaterial({ map: ruler }),
      0.14,
      top - 1.48,
      -w + 0.22,
      (top + 0.7) / 2,
      -0.17,
    );
    box(rig, pale, 2 * w + 0.74, 0.59, 1.3, 0, top, 0, 0.07);
    box(rig, ink, 2 * w + 0.69, 0.09, 1.26, 0, top - 0.32, 0, 0.022);
    box(rig, paint, 2 * w + 0.73, 0.101, 1.3, 0, top + 0.268, 0, 0.024);
    box(rig, paint, 1.55, 0.345, 0.024, 0, top, 0.655, 0.019);
    k.print(rig, 'UTM  /  01', 1.22, 0.245, 0, top, 0.674, '#0864db');
    cyl(rig, paint, 0.49, 0.17, 0, top + 0.4, 0);
    cyl(rig, dark, 0.39, 0.085, 0, top + 0.516, 0);
    hose([
      [0, top + 0.44, -0.28],
      [0.3, top + 0.35, -0.97],
      [w, top - 0.24, -0.97],
      [w - 0.13, 1.05, -0.79],
    ]);
    cyl(rig, dark, 0.51, 0.23, 0, top - 0.44, 0);
    cyl(rig, metal, 0.45, 0.09, 0, top - 0.595, 0);
    cyl(rig, paint, 0.34, 0.08, 0, top - 0.662, 0);
    return cyl(rig, metal, 0.235, 1, 0, top - 1, 0);
  }
  function platen(parent: T.Object3D, radius: number, y: number) {
    cyl(parent, dark, radius, 0.165, 0, y, 0);
    cyl(parent, metal, radius + 0.006, 0.081, 0, y, 0);
    cyl(parent, metal, 0.72 * radius, 0.27, 0, y, 0);
  }
  function grip(parent: T.Object3D, top: boolean) {
    const jaw = assembly(parent);
    if (top) jaw.rotation.z = Math.PI;
    cyl(jaw, dark, 0.45, 0.18, 0, 0.073, 0);
    cyl(jaw, metal, 0.423, 0.09, 0, 0.179, 0);
    box(jaw, ink, 0.91, 0.487, 0.79, 0, 0.436, 0, 0.055);
    box(jaw, paint, 0.928, 0.167, 0.8, 0, 0.38, 0, 0.024);
    for (const d of sides) {
      box(jaw, metal, 0.306, 0.29, 0.65, 0.226 * d, 0.74, 0, 0.021);
      bolt(jaw, 0.315 * d, 0.378, 0.408);
      for (let j = 0; j < 3; j++) box(jaw, dark, 0.26, 0.019, 0.018, 0.226 * d, 0.692 + j * 0.068, 0.327);
    }
    hose(
      [
        [0.45, 0.45, -0.06],
        [0.98, 0.36, -0.05],
        [1.22, 0.1, -0.6],
        [1.46, 0, -0.68],
      ],
      0.034,
      black,
      jaw,
    );
  }
  if (!horizontal) {
    const ram = press(1.58, 5.87);
    const base = assembly(rig, 0, 1.1, 0);
    const moving = assembly(rig);
    function stroke(y: number) {
      moving.position.y = y;
      ram.scale.y = 5.23 - y + 0.05;
      ram.position.y = (5.23 + y) / 2;
    }
    if (id === 'tension') {
      grip(base, false);
      grip(moving, true);
      const len = 1.5 + (b - 50) * 0.007;
      const r = 0.105 + a * 0.004;
      const shape = [
        -0.55, -0.41, -0.375, -0.33, -0.3, -0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2, 0.3, 0.33, 0.375, 0.41, 0.55,
      ];
      const coupon = k.mesh(
        rig,
        new T.LatheGeometry(
          shape.map((t) => new T.Vector2(r, t * len)),
          48,
        ),
        specimen,
        0,
        0,
        0,
      );
      const gauges = sides.map(() => cyl(rig, ink, r + 0.006, 0.028, 0, 0, 0));
      pin(moving, 0, 0.29, -0.4, 0.38);
      pin(rig, 1, 0, 2.71, r);
      pin(base, 2, 0.29, 0.42, 0.39);
      pose = (p) => {
        const { values, neck = 0 } = read(p);
        const dy = (len * values[0]) / 100;
        stroke(2.84 + len + dy);
        coupon.position.y = 1.97 + (len + dy) / 2;
        pins[1].position.y = coupon.position.y;
        const attr = coupon.geometry.attributes.position;
        for (let j = 0; j < attr.count; j++) {
          const t = shape[j % shape.length],
            phi = (2 * Math.PI * Math.floor(j / shape.length)) / 48;
          const shoulder = T.MathUtils.smoothstep(Math.abs(t), 0.3, 0.41);
          const radius =
            r *
            (1 +
              shoulder * 0.56 -
              (1 - shoulder) * (0.003 * values[0] + neck * 0.49 * Math.exp(-t * t * 200)));
          attr.setXYZ(j, radius * Math.sin(phi), t * (len + dy), radius * Math.cos(phi));
        }
        attr.needsUpdate = true;
        coupon.geometry.computeVertexNormals();
        gauges.forEach((g, i) => {
          g.position.y = coupon.position.y + sides[i] * 0.255 * (len + dy);
          g.scale.x = g.scale.z = r * (1.03 - 0.003 * values[0]);
        });
      };
    } else {
      platen(base, 1.03, 0);
      platen(moving, 1.03, 0);
      pin(moving, 0, 0.55, 0.01, 0.795);
      pin(base, 2, 0.5, 0, 0.84);
      pin(rig, 1, 0, 2.43, 0.35);
      const y0 = 1.235;
      const squeeze = (len: number) => {
        stroke(y0 + len + 0.135);
        pins[1].position.y = y0 + len / 2;
      };
      if (id === 'compression') {
        const concrete = cyl(rig, k.basalt, 1, 1, 0, 0, 0);
        const cracks = assembly(rig);
        for (let j = 0; j < 7; j++) {
          const t = (j * Math.PI * 2) / 7;
          const list: Point[] = [0, 1, 2, 3, 4, 5, 6].map((n) => {
            const theta = t + 0.09 * Math.sin(n * 5 + j) + 0.04 * n;
            return [Math.cos(theta), n / 7 - 0.44, Math.sin(theta)];
          });
          hose(list, 0.014, black, cracks);
        }
        pose = (p) => {
          const len = (1.42 + b / 250) * (1 - p * 0.147);
          const r = (0.35 + a / 450) * (1 + p * 0.07);
          squeeze(len);
          concrete.scale.set(r, len, r);
          concrete.position.y = y0 + len / 2;
          cracks.position.copy(concrete.position);
          cracks.scale.set(r, len * Math.max(0.001, (p - 0.57) / 0.43), r);
          cracks.visible = p > 0.57;
          pins[1].position.z = r;
        };
      } else if (id === 'spring') {
        const helix = Array.from({ length: c * 28 + 1 }, (_, i) => {
          const t = (i * Math.PI) / 14;
          return new T.Vector3((Math.sin(t) * b) / 78, (i / (c * 28)) * 3, (Math.cos(t) * b) / 78);
        });
        const coil = k.mesh(
          rig,
          new T.TubeGeometry(new T.CatmullRomCurve3(helix), c * 28, a / 53, 10),
          specimen,
          0,
          y0 + a / 53,
          0,
        );
        pose = (p) => {
          const len = 1.3 + c * 0.18 - read(p).values[0] * 0.063;
          squeeze(len);
          coil.scale.y = (len - (2 * a) / 53) / 3;
        };
      } else if (id === 'buckling') {
        const column = k.mesh(rig, new T.CylinderGeometry(b / 127, b / 127, 1, 24, 48), specimen, 0, 0, 0);
        const pos = column.geometry.attributes.position,
          init = pos.array.slice();
        for (const g of [base, moving]) {
          cyl(g, dark, 0.26, 0.41, 0, g === base ? 0.177 : -0.177, 0).rotation.x = half;
          bolt(g, 0, g === base ? 0.177 : -0.177, 0.22, 0.12);
        }
        pose = (p) => {
          const len = 2.3 + a / 1800;
          squeeze(len + 0.32);
          const bow = (read(p).values[1] * 45) / a;
          for (let j = 0; j < pos.count; j++) {
            const t = init[3 * j + 1] + 0.5;
            pos.setXYZ(j, init[3 * j] + bow * Math.sin(Math.PI * t), y0 + 0.16 + t * len, init[3 * j + 2]);
          }
          pos.needsUpdate = true;
          column.geometry.computeVertexNormals();
          pins[1].position.x = bow;
        };
      } else if (id === 'hardness') {
        const ball = k.mesh(moving, new T.SphereGeometry(a / 18, 40, 32), metal, 0, -1.1, 0);
        cyl(moving, ink, 0.286, 1, 0, -0.57, 0);
        box(rig, specimen, 1.66, 0.86, 1.35, 0, y0 + 0.43, 0, 0.034);
        pin(ball, 0, 0, 0, a / 18);
        pins[1].position.set(0, y0 + 0.86, 0.24);
        pose = (p) => stroke(y0 + 0.86 + 1.1 + a / 18 - read(p).values[3] / 9);
      } else {
        const tongue = box(moving, paint, 0.91, 1.64, 0.35, 0, -0.92, 0, 0.07);
        for (let j = 0; j < b; j++) box(rig, metal, 1.13, 1.83, 0.27, 0, y0 + 0.915, sides[j] * 0.33, 0.055);
        cyl(rig, specimen, a / 39, 1.17, 0, 2.59, 0).rotation.x = half;
        bolt(rig, 0, 2.59, 0.597, 0.125);
        pin(tongue, 0, 0, 0.52, 0.21);
        pins[1].position.set(0, 2.59, 0.64);
        pins[2].position.set(-0.46, 1.73, -0.19);
        pose = (p) => stroke(4.05 - p * 0.17);
      }
    }
  } else if (id === 'bending') {
    const ram = press(2.88, 4.49);
    const span = 3.3 + a / 800,
      h = c / 88;
    for (const d of sides) {
      box(rig, paint, 0.56, 0.78, 0.92, (d * span) / 2, 1.34, 0, 0.044);
      cyl(rig, metal, 0.216, 0.957, (d * span) / 2, 1.83, 0).rotation.x = half;
      bolt(rig, (d * span) / 2, 1.83, 0.49, 0.114);
    }
    const head = assembly(rig);
    cyl(head, dark, 0.235, 1.04, 0, 0, 0).rotation.x = half;
    bolt(head, 0, 0, 0.53, 0.12);
    const beam = k.mesh(rig, new T.BoxGeometry(span, h, 0.38 + b / 116, 64), specimen, 0, 2.05 + h / 2, 0);
    const pos = beam.geometry.attributes.position,
      init = pos.array.slice();
    pin(head, 0, 0, 0, 0.51);
    pin(beam, 1, 0, 0, 0.32);
    pin(rig, 2, span / 2, 1.83, 0.54);
    pose = (p) => {
      const sag = (read(p).values[0] / a) * span * 13;
      head.position.y = 2.28 + h - sag;
      ram.scale.y = 3.88 - head.position.y;
      ram.position.y = (3.88 + head.position.y) / 2;
      for (let i = 0; i < pos.count; i++) {
        const x = 0.5 - Math.abs(init[3 * i]) / span;
        pos.setY(i, init[3 * i + 1] - sag * x * (3 - 4 * x * x));
      }
      pos.needsUpdate = true;
      beam.geometry.computeVertexNormals();
      pins[1].position.y = -sag;
    };
  } else if (id === 'impact') {
    const pivot = assembly(rig, 0, 3.66, 0);
    for (const d of sides) {
      box(rig, paint, 0.25, 2.98, 0.25, d * 0.46, 2.35, -0.72, 0.035).rotation.z = d * 0.34;
      box(rig, ink, 0.5, 0.44, 0.24, 0, 1.16, d * 0.61, 0.03);
    }
    cyl(rig, metal, 0.31, 1.24, 0, 3.66, -0.28).rotation.x = half;
    bolt(rig, 0, 3.66, 0.34, 0.177);
    cyl(pivot, metal, 0.087, 2.08, 0, -1.11, 0);
    box(pivot, paint, 0.69, 0.61, 0.54, 0, -2.19, 0, 0.08);
    box(pivot, yellow, 0.085, 0.4, 0.49, 0.355, -2.19, 0);
    const halves = sides.map((d) => box(rig, specimen, 0.2, 0.2, 0.886, 0, 1.47, 0.447 * d));
    pin(rig, 0, 0, 3.66, 0.4);
    pin(pivot, 1, 0, -2.19, 0.28);
    pin(rig, 2, 0, 1.47, 0);
    pose = (p) => {
      const { values } = read(p);
      pivot.rotation.z = (values[3] * Math.PI) / 180;
      halves.forEach((part, j) => {
        part.rotation.x = values[2] ? -sides[j] * 0.53 : 0;
        part.position.z = sides[j] * (values[2] ? 0.65 : 0.447);
      });
    };
  } else if (id === 'pressure') {
    const tank = assembly(rig, 0, 2.07, 0);
    const r = 0.68 + a / 1150;
    wheel(tank, r, 4.8, 0, 0, 0, paint);
    for (const d of sides) {
      box(rig, ink, 0.63, 0.67, 1.29, d * 1.45, 1.33, 0, 0.08);
      wheel(tank, r + 0.08, 0.21, d * 2.34, 0, 0, metal);
      wheel(tank, r - 0.07, 0.18, d * 2.53, 0, 0, dark);
      wheel(tank, r + 0.01, 0.085, d * 1.27, 0, 0, metal);
      for (let n = 0; n < 12; n++)
        wheel(
          tank,
          0.063,
          0.186,
          d * 2.52,
          0.854 * r * Math.cos((n * Math.PI) / 6),
          0.854 * r * Math.sin((n * Math.PI) / 6),
        );
    }
    cyl(tank, metal, 0.12, 0.6, 0, 1.02, 0);
    cyl(tank, ink, 0.46, 0.265, 0, 1.51, 0).rotation.x = half;
    cyl(tank, pale, 0.392, 0.277, 0, 1.51, 0).rotation.x = half;
    for (let i = -6; i <= 6; i++) {
      const tick = assembly(tank, 0, 1.51, 0.15);
      tick.rotation.z = i * 0.35;
      box(tick, ink, 0.022, 0.064, 0.022, 0, 0.33, 0);
    }
    const needle = assembly(tank, 0, 1.51, 0.176);
    box(needle, 0xe84015, 0.026, 0.328, 0.02, 0, 0.125, 0);
    pin(tank, 0, 0, 1.51, 0.19);
    pin(tank, 1, -0.6, 0, r);
    pin(tank, 2, 2.6, 0, 0);
    pose = (p) => {
      needle.rotation.z = 2.1 - 4.2 * p;
      tank.scale.y = tank.scale.z = 1 + (90 * read(p).values[3]) / a;
    };
  } else {
    for (const d of sides) {
      const x = d * 2.45;
      box(rig, paint, 1.11, 1.7, 1.43, x, 1.84, 0, 0.085);
      box(rig, pale, 1.24, 0.214, 1.57, x, 1.101, 0, 0.032);
      wheel(rig, 0.66, 0.94, x, 2.67, 0, ink);
      wheel(rig, 0.518, 0.36, d * 1.81, 2.67, 0, metal);
      wheel(rig, 0.407, 0.246, d * 1.544, 2.67, 0, dark);
      for (const n of sides) bolt(rig, x + 0.36 * n, 2.21, 0.72, 0.085);
      for (let n = 0; n < 5; n++) box(rig, ink, 0.65, 0.047, 0.035, x, 1.52 + n * 0.09, 0.715);
    }
    const shaft = assembly(rig, 0, 2.67, 0);
    const r = 0.091 + (id === 'thermal' ? b : a) / 188;
    const bar = wheel(shaft, r, 2.86, 0, 0, 0, specimen);
    pin(rig, 0, -2.3, 2.74, 0.46);
    pin(rig, 1, 0, 2.67, r);
    pin(rig, 2, 2.31, 2.25, 0.71);
    if (id === 'thermal') {
      for (const d of sides) box(rig, dark, 0.135, 0.78, 0.22, d * 0.93, 1.35, 0, 0.023);
      const color = new T.MeshPhongMaterial({ color: 0xfbc348 });
      bar.material = color;
      for (let n = -4; n <= 4; n++) wheel(rig, 0.161, 0.264, n * 0.282, 1.78, 0, k.brass);
      pin(rig, 0, -0.32, 1.78, 0.12);
      pose = (p) => {
        color.color.setRGB(1, 0.57 - 0.5 * p, 0.075);
      };
    } else {
      const sections = Array.from({ length: 36 }, (_, n) => {
        const band = assembly(shaft, n * 0.08 - 1.4, 0, 0);
        box(band, ink, 0.084, 0.046, 0.03, 0, 0, r);
        return band;
      });
      const rotor = assembly(shaft, -1.41, 0, 0);
      for (let j = 0; j < 8; j++) {
        const mark = assembly(rotor);
        mark.rotation.x = (j * Math.PI) / 4;
        box(mark, yellow, 0.14, 0.044, 0.085, 0, 0, 0.385);
      }
      const crack = wheel(shaft, r * 1.01, 0.03, 0, 0, 0, black);
      pose = (p) => {
        const twist = id === 'torsion' ? read(p).values[0] * 0.13 : 0;
        rotor.rotation.x = twist;
        sections.forEach((part, n) => {
          part.rotation.x = (twist * (35 - n)) / 35;
        });
        if (id === 'fatigue') shaft.rotation.x = 8 * Math.PI * p;
        crack.visible = id === 'fatigue' && p > 0.88;
        crack.scale.y = 0.01 + (p - 0.88) * 0.65;
      };
    }
  }
  return {
    pins,
    width: width + 1.1,
    height,
    pose(p: number) {
      pose(p);
      const values = read(p).values;
      display(values[id === 'tension' || id === 'compression' ? 2 : 1].toFixed(2));
    },
  };
}
