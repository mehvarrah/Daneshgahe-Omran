import * as T from 'three';
import { assembly, Kit, type Point } from './kit';

export function pipe(k: Kit, parent: T.Object3D, points: Point[], radius = 0.019, color = 0x167da8) {
  const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  return k.mesh(parent, new T.TubeGeometry(path, 40, radius, 10), color, 0, 0, 0);
}

export function dial(k: Kit, parent: T.Object3D, pos: Point, radius: number, max: number, unit: string) {
  const g = assembly(parent, ...pos);
  const arc = Math.PI * 1.5;
  k.cyl(g, k.darkSteel, radius * 1.09, 0.084, 0, 0, -0.043).rotation.x = Math.PI / 2;
  const map = k.texture(384, 384, ctx => {
    ctx.fillStyle = '#fff9e8';
    ctx.fillRect(0, 0, 384, 384);
    ctx.translate(192, 192);
    ctx.fillStyle = '#183644';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= 40; i++) {
      const t = arc * (i / 40 - 0.5);
      ctx.save();
      ctx.rotate(t);
      ctx.fillRect(-2, -184, i % 10 ? 3 : 6, i % 10 ? 15 : 26);
      ctx.restore();
      if (!(i % 10)) ctx.fillText(String(max * i / 40), 121 * Math.sin(t), -121 * Math.cos(t));
    }
    ctx.fillText(unit, 0, 135);
  });
  const face = k.mesh(g, new T.CircleGeometry(radius, 48), new T.MeshBasicMaterial({ map }), 0, 0, 0);
  const hand = assembly(face, 0, 0, 0.009);
  k.box(hand, 0xd24928, radius * 0.057, radius * 0.91, 0.008, 0, radius * 0.33, 0);
  k.cyl(hand, k.ink, 0.016, 0.012, 0, 0, 0.012).rotation.x = Math.PI / 2;
  return (value: number) => { hand.rotation.z = arc * (0.5 - value / max); };
}

export function platform(k: Kit, parent: T.Object3D, name: string) {
  k.shadow(parent, 2.5, 1.84);
  for (const x of [-0.85, 0.85]) for (const z of [-0.38, 0.38]) {
    k.cyl(parent, k.rubber, 0.069, 0.074, x, 0.037, z);
  }
  k.box(parent, k.ink, 2.02, 0.195, 1.065, 0, 0.147, 0, 0.042);
  k.box(parent, k.enamel, 2.03, 0.066, 1.074, 0, 0.249, 0, 0.018);
  k.print(parent, name, 0.58, 0.092, -0.532, 0.147, 0.538);
  for (const x of [-0.922, 0.922]) k.cyl(parent, k.steel, 0.039, 0.023, x, 0.291, 0.465, 1, 6);
  return k.display(parent, 0.66, 0.48, 0.144, 0.539);
}
