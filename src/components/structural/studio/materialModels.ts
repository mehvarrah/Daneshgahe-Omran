import * as T from 'three';
import { materials } from '../../../lib/structural/studio_response';
import {
  blue,
  orange,
  steel,
  ink,
  porcelain,
  cool,
  warm,
  neutral,
  surface,
  type Kit,
  type Update,
} from './modelKit';

export function testRig(root: T.Group, k: Kit): Update {
  const left = k.rig(-1.17, blue, true),
    right = k.rig(1.17, orange, true);
  const pull = k.arrow(-1.17, 0, 0, blue, Math.PI),
    push = k.arrow(1.17, 0, 0, orange);
  const sample = (metal: boolean) =>
    surface(
      root,
      new T.LatheGeometry(
        Array.from({ length: 25 }, (_, i) => {
          const u = i / 24;
          const shoulder = Math.max(0, Math.min(1, (Math.abs(u - 0.5) - 0.28) * 8));
          return new T.Vector2(metal ? 0.147 + 0.152 * shoulder * shoulder * (3 - 2 * shoulder) : 0.354, u);
        }),
        24,
      ),
    );
  const coupon = sample(true),
    core = sample(false);
  const crack = new T.Group();
  root.add(crack);
  const points = [
    [-0.235, 0.89],
    [-0.086, 0.71],
    [-0.13, 0.685],
    [0.022, 0.5],
    [-0.036, 0.462],
    [0.16, 0.22],
    [0.126, 0.21],
    [0.258, 0.085],
  ];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      [u, v] = points[i];
    const center = (x + u) / 2;
    k.box(
      center,
      (y + v) / 2,
      Math.sqrt(0.354 ** 2 - center ** 2) + 0.022,
      0.028,
      Math.hypot(x - u, y - v) + 0.025,
      0.072,
      ink,
      crack,
    ).rotation.z = Math.atan2(x - u, v - y);
  }
  const col = new T.Color();
  return (p, s) => {
    const { steelStrain, concreteStrain, steel: stress, concrete } = materials(p);
    const neck = Math.max(0, (p - 0.75) * 4);
    left.position.y = 0.79 + steelStrain * 1.83;
    right.position.y = 1.04 - 62 * concreteStrain;

    push.position.y = right.position.y + 0.15;
    pull.visible = push.visible = p > 0;
    pull.scale.y = 0.39 + stress / 700;
    pull.position.y = left.position.y + 0.16 + 0.727 * pull.scale.y;
    push.scale.y = 0.39 + concrete / 56;
    crack.visible = p > 0.62;
    crack.position.set(1.17, -1.038, 0);
    crack.scale.y = right.position.y + 0.833;
    crack.scale.x = Math.min(1, Math.max(0, (p - 0.62) * 9));
    for (const bar of [coupon, core]) {
      const metal = bar === coupon,
        { rest, pos, colors } = bar;
      for (let i = 0; i < pos.count; i++) {
        const u = rest[i * 3 + 1];
        const weight = Math.exp(-((u - 0.5) ** 2) / 0.008);
        const radial = metal
          ? (1 - 0.59 * neck * weight) / Math.sqrt(1 + steelStrain)
          : 1 + concreteStrain * 11;
        const h = (metal ? left : right).position.y + 0.833;
        pos.setXYZ(
          i,
          (metal ? -1.17 : 1.17) + rest[i * 3] * radial,
          -1.038 + h * u,
          rest[i * 3 + 2] * radial,
        );
        col.copy(neutral).lerp(metal ? cool : warm, metal ? stress / 410 : concrete / 32);
        if (metal) col.lerp(warm, neck * weight);
        else if (p > 0.62) col.lerp(warm, Math.max(0, 1 - Math.abs(u + rest[i * 3] - 0.5) * 4));
        colors.setXYZ(i, col.r, col.g, col.b);
      }
      bar.finish(s.mesh);
    }
  };
}

export function loadPath(root: T.Group, k: Kit): Update {
  k.shadow(0, -1.78, 0, 6.6, 3);
  k.box(0, -1.61, 0, 4.92, 0.34, 1.52, 0xbd8452);
  k.box(0, -1.48, 0, 4.94, 0.09, 1.54, 0x68af85);
  const shell = new T.MeshStandardMaterial({
    color: 0xb8daff,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    roughness: 0.48,
  });
  const paths: T.Mesh[][] = [];
  for (const side of [-1, 1]) {
    const x = side * 1.57;
    k.box(x, -1.29, 0, 1.035, 0.304, 1.16, steel);
    k.box(x, -0.247, 0, 0.446, 1.9, 0.45, shell);
    for (const offset of [-0.138, 0.138]) {
      for (const z of [-0.142, 0.142]) k.pin(x + offset, -0.16, z, 0.032, 2.025, blue);
    }
    for (let i = 0; i < 8; i++) k.box(x, -1 + i * 0.217, 0, 0.393, 0.042, 0.376, ink);
    paths.push(
      Array.from({ length: 8 }, () =>
        k.put(
          new T.SphereGeometry(0.078, 12, 8),
          new T.MeshBasicMaterial({ color: 0xff7000, toneMapped: false }),
          0,
          0,
          0,
        ),
      ),
    );
  }
  k.box(0, 0.82, 0, 3.98, 0.59, 0.63, shell);
  k.box(0, 1.037, 0, 3.93, 0.115, 0.59, 0xff8840);
  for (const z of [-0.206, 0.206]) k.box(0, 0.652, z, 3.89, 0.064, 0.067, blue);
  for (let i = -9; i <= 9; i++) {
    for (const z of [-0.249, 0.249]) k.box(0.2 * i, 0.82, z, 0.029, 0.44, 0.03, ink);
    k.box(0.2 * i, 0.593, 0, 0.029, 0.029, 0.524, ink);
  }
  const load = k.arrow(0, 1.14, 0, orange);
  k.box(0, 1.133, 0, 0.54, 0.055, 0.69, porcelain);
  return (p) => {
    load.visible = p > 0.001;
    load.scale.y = 0.45 + 0.93 * p;
    paths.forEach((dots, i) =>
      dots.forEach((dot, j) => {
        const t = p * 3.86 - j * 0.47;
        dot.visible = p * 3.86 >= j * 0.47;
        dot.position.set((i ? 1 : -1) * Math.min(t, 1.57), 0.824 - Math.max(0, t - 1.57), 0.365);
      }),
    );
  };
}
