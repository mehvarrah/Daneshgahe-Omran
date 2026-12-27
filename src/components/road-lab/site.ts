import * as T from 'three';
import { box, paint, rigid, steel, group } from './parts';

export function worksite(scene: T.Scene, night: boolean, road: boolean, software: boolean) {
  const sky = night ? 0x233d61 : 0xbde2ff;
  scene.background = new T.Color(sky);
  scene.fog = new T.FogExp2(sky, night ? 0.026 : 0.021);
  const sun = new T.DirectionalLight(0xffefd6, night ? 1.65 : 2.16);
  sun.position.set(6, 11, 7);
  sun.castShadow = !software;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  sun.shadow.normalBias = 0.018;
  const edge = new T.DirectionalLight(0xaccfff, 1.45);
  edge.position.set(-5, 5, -5);
  scene.add(sun, edge, new T.HemisphereLight(0xe4f6ff, 0xffd7af, night ? 1.43 : 1.75));
  const pad = group(scene);
  box(pad, night ? 0x465269 : 0xd9b78c, 0, -0.165, 0, 85, 0.28, 85);
  box(pad, road ? 0x7f888e : night ? 0x765d51 : 0xcd9662, 0, -0.063, 0, 22, 0.12, 9.8);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const x = -10.4 + i * 1.6;
      box(pad, i % 2 ? 0xedf4fa : 0x344c66, x, 0.084, s * 4.98, 1.59, 0.18, 0.26);
      if (road) box(pad, 0xffedb5, x, 0.003, s * 3.47, 0.76, 0.014, 0.078);
    }
    for (const x of [-7, -5.5, 5.5, 7]) {
      const z = 3.17 * s;
      box(pad, steel, x, 0.04, z, 0.53, 0.08, 0.53);
      paint(pad, new T.CylinderGeometry(0.047, 0.208, 0.71, 12), 0xff5d1b, x, 0.425, z);
      paint(pad, new T.CylinderGeometry(0.086, 0.119, 0.133, 12), 0xfdf6e1, x, 0.53, z);
    }
  }
  for (let i = 0; i < 35; i++) {
    const a = (2 * Math.PI * i) / 35,
      r = 28 + 4 * Math.cos(i);
    const hill = paint(pad, new T.ConeGeometry(11, 5.7 + 2.7 * Math.sin(i * 7), 6), i % 2 ? 0x87a9bb : 0x9ebbc9);
    hill.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
    const radius = 16 + 2.3 * Math.sin(13 * i);
    const x = Math.sin(a) * radius,
      z = Math.cos(a) * radius;
    box(pad, 0x80654e, x, 0.45, z, 0.17, 1.1, 0.17);
    const h = 1.6 + 0.41 * Math.cos(3 * i);
    paint(pad, new T.ConeGeometry(0.82, h, 8), i % 2 ? 0x1c6961 : 0x368569, x, 1.24, z);
    paint(pad, new T.ConeGeometry(0.63, h, 8), i % 2 ? 0x2d836e : 0x4f9d71, x, 1.24 + h * 0.34, z);
  }
  for (let i = 0; i < 96; i++) {
    const x = 8 * Math.sin(i * 68),
      z = 4.67 * Math.cos(i * 13.8);
    if (Math.abs(z) < 2.4) continue;
    box(pad, i % 2 ? 0xaf8d6c : 0xc7ad89, x, 0.009, z, 0.065 + (i % 4) * 0.021, 0.024, 0.044).rotation.y = i;
  }
  rigid(pad);
  return () => sun.shadow.dispose();
}
