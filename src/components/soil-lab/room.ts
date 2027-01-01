import * as T from 'three';
import { assembly, Kit, random } from './kit';

export const centers = [-3.45, -1.15, 1.15, 3.45];

function panel(k: Kit, wall: T.Object3D, x: number, graph: boolean, asphalt: boolean) {
  const map = k.texture(512, 640, c => {
    c.fillStyle = '#f9fcff';
    c.fillRect(0, 0, 512, 640);
    c.fillStyle = '#173b59';
    c.fillRect(0, 0, 512, 105);
    c.fillStyle = '#f0f7ff';
    c.font = 'bold 28px sans-serif';
    c.fillText(asphalt ? (graph ? 'MARSHALL LOAD' : 'PAVEMENT') : (graph ? 'COMPACTION CURVE' : 'SOIL PROFILE'), 32, 65);
    const colors = asphalt ? ['#363942', '#57585b', '#838385', '#bdab8e', '#956345'] : ['#493428', '#956345', '#c39861', '#e3bd83', '#857772'];
    if (graph) {
      c.strokeStyle = '#b2c5d5'; c.lineWidth = 2;
      for (let i = 0; i < 11; i++) {
        c.beginPath();
        c.moveTo(60 + 39 * i, 160); c.lineTo(60 + 39 * i, 500);
        c.moveTo(60, 160 + 34 * i); c.lineTo(450, 160 + 34 * i);
        c.stroke();
      }
      c.strokeStyle = '#007aff'; c.lineWidth = 7; c.beginPath();
      c.moveTo(65, 476); c.bezierCurveTo(270, 40, 283, 160, 440, 410); c.stroke();
      c.fillStyle = '#173b59'; c.font = '24px sans-serif';
      c.fillText(asphalt ? 'FLOW (mm)' : 'WATER CONTENT (%)', 115, 564);
    } else {
      const rng = random(47);
      colors.forEach((v, i) => {
        c.fillStyle = v; c.fillRect(37, 150 + 85 * i, 234, 85);
        for (let j = 0; j < 140; j++) {
          c.fillStyle = rng() < 0.5 ? '#ffffff40' : '#00000030';
          c.fillRect(37 + rng() * 223, 150 + 85 * i + 73 * rng(), rng() * 12, 4 + rng() * 4);
        }
        c.fillStyle = '#173b59'; c.font = 'bold 23px sans-serif';
        c.fillText((asphalt ? ['SURFACE', 'BINDER', 'BASE', 'SUBBASE', 'SUBGRADE'] : ['TOPSOIL', 'CLAY', 'SILT', 'SAND', 'BEDROCK'])[i], 300, 204 + 85 * i);
      });
    }
  });
  k.box(wall, k.ink, 1.19, 1.48, 0.04, x, 1.42, -2.52);
  k.plate(wall, new T.MeshBasicMaterial({ map }), 1.11, 1.4, x, 1.42, -2.496);
}

function windows(k: Kit, wall: T.Object3D, x: number) {
  const sky = k.texture(1024, 512, c => {
    const grad = c.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#9ed3f0'); grad.addColorStop(0.55, '#f4fcff'); grad.addColorStop(1, '#e1eff0');
    c.fillStyle = grad; c.fillRect(0, 0, 1024, 512);
    const rng = random(344);
    for (let i = 0; i < 24; i++) {
      const h = 70 + rng() * 155;
      c.fillStyle = i % 2 ? '#cce0e6' : '#d6e5ea';
      c.fillRect(52 * i, 512 - h, 75, h);
      c.fillStyle = '#e5f1f3';
      for (let j = 0; j < 6; j++) c.fillRect(52 * i + 6, 522 - h + j * 26, 45, 10);
    }
    for (let i = 0; i < 120; i++) {
      c.beginPath(); c.arc(rng() * 1024, 445 + rng() * 90, 8 + rng() * 74, 0, Math.PI * 2);
      c.fillStyle = ['#a8c9bc90', '#93bbacaa', '#d2e7c8aa'][i % 3]; c.fill();
    }
  });
  k.box(wall, 0x415e7d, 3.55, 2.45, 0.05, x, 1.72, -2.51);
  k.plate(wall, new T.MeshBasicMaterial({ map: sky }), 3.43, 2.32, x, 1.72, -2.47);
  for (const dx of [-0.59, 0.59]) k.box(wall, 0xf3f7ff, 0.052, 2.37, 0.11, x + dx, 1.72, -2.42);
  k.box(wall, 0xf3f7ff, 3.48, 0.05, 0.11, x, 2.28, -2.42);
  k.box(wall, 0xf3f7ff, 3.73, 0.085, 0.32, x, 0.51, -2.35);
  for (let i = 0; i < 6; i++) {
    k.box(wall, 0xe3ebf5, 3.53, 0.045, 0.11, x, 2.95 - i * 0.086, -2.34).rotation.x = 0.34;
  }
}
function sampleJars(k: Kit, wall: T.Object3D, x: number, y: number) {
  k.box(wall, 0xa5794e, 1.87, 0.085, 0.55, x, y, -2.23);
  for (let i = 0; i < 5; i++) {
    const g = assembly(wall, x - 0.714 + i * 0.357, y + 0.05, -2.17);
    const h = 0.31 + (i % 3) * 0.076;
    k.cyl(g, k.glass, 0.135, h, 0, h / 2, 0);
    k.cyl(g, [k.loam, k.sand, k.basalt, k.clay, k.sand][i], 0.13, h * 0.8, 0, h * 0.4, 0);
    k.cyl(g, k.ink, 0.142, 0.053, 0, h, 0);
    k.print(g, 'G-' + (i + 11), 0.175, 0.089, 0, h * 0.47, 0.136, '#faf1d8', '#393832');
  }
}
export function buildRoom(k: Kit, scene: T.Scene, kind: 'soil' | 'asphalt') {
  const asphalt = kind === 'asphalt';
  scene.background = new T.Color(0xccddf2);
  const wall = assembly(scene);
  k.box(wall, 0xe3edfc, 15, 7, 0.14, 0, 1.79, -2.65);
  // A single, inward-facing acoustic ceiling keeps high camera angles unobstructed.
  const ceiling = k.texture(512, 512, c => {
    c.fillStyle = '#d1dce9'; c.fillRect(0, 0, 512, 512);
    c.strokeStyle = '#b4c4d6'; c.lineWidth = 2;
    for (let x = 0; x < 512; x += 128) {
      for (let y = 0; y < 512; y += 128) c.strokeRect(x, y, 128, 128);
    }
    c.fillStyle = '#a1b7cf'; c.fillRect(128, 128, 256, 128);
    c.fillStyle = '#f9fcff'; c.fillRect(133, 133, 246, 118);
  });
  ceiling.wrapS = ceiling.wrapT = T.RepeatWrapping;
  ceiling.repeat.set(3, 4);
  k.plate(wall, new T.MeshBasicMaterial({ map: ceiling }), 15, 20, 0, 4.93, 7).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    k.box(wall, 0xd8e6fa, 0.15, 7, 20, side * 6.35, 1.8, 7);
    windows(k, wall, side * 3);
    panel(k, wall, side * 5.49, side > 0, asphalt);
    sampleJars(k, wall, side * 3.48, 0.23);
  }
  k.box(wall, 0x295a91, 2.22, 3.83, 0.1, 0, 1.2, -2.49);
  k.print(wall, asphalt ? 'ASPHALT LAB' : 'SOIL MECHANICS', 1.97, 0.355, 0, 2.5, -2.425, '#173b59');
  k.print(wall, asphalt ? 'H I G H W A Y   /   0 4' : 'G E O T E C H   /   0 3', 1.55, 0.19, 0, 2.15, -2.425, '#173b59', '#edcc83');
  sampleJars(k, wall, 0, 1.23);
  sampleJars(k, wall, 0, 0.38);
  const tile = k.texture(256, 256, c => {
    c.fillStyle = '#c6d1e1'; c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#a5b6cd'; c.fillRect(0, 0, 256, 2); c.fillRect(0, 0, 2, 256);
  });
  tile.wrapS = tile.wrapT = T.RepeatWrapping;
  tile.repeat.set(16, 20);
  k.plate(wall, new T.MeshLambertMaterial({ map: tile }), 16, 20, 0, -1.46, 7).rotation.x = -Math.PI / 2;
  for (const x of centers) {
    for (const z of [-0.95, 1.9]) {
      k.box(wall, 0x6a829d, 1.95, 0.1, 0.5, x, 3.51, z);
      k.box(wall, new T.MeshBasicMaterial({color: 0xf9fcff}), 1.87, 0.03, 0.42, x, 3.45, z);
      for (const a of [-0.75, 0.75]) k.cyl(wall, k.darkSteel, 0.012, 1.45, x + a, 4.26, z, 1, 8);
    }
  }
  // Instrument bench with inset drawers, continuous worktop and a rear services rail.
  const table = assembly(scene);
  const top = k.texture(512, 512, c => {
    const rng = random(929);
    c.fillStyle = '#d7e4f6'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 14000; i++) {
      c.fillStyle = i % 2 ? '#46679733' : '#ffffff60';
      c.fillRect(rng() * 512, rng() * 512, rng() * 2, rng() * 2);
    }
  });
  top.wrapS = T.RepeatWrapping; top.repeat.x = 4;
  k.box(table, 0x375d88, 9.56, 0.14, 2.1, 0, -0.084, 0, 0.026);
  k.box(table, 0xc4d6ec, 9.58, 0.045, 2.12, 0, -0.025, 0);
  k.plate(table, new T.MeshLambertMaterial({map: top}), 9.56, 2.1, 0, 0, 0).rotation.x = -Math.PI / 2;
  k.box(table, 0x102c4c, 9.27, 1.29, 1.87, 0, -0.81, -0.02);
  k.box(table, 0x71879f, 9.45, 0.17, 0.07, 0, 0.083, -1);
  const tags = centers.map((x, i) => {
    const g = assembly(table, x, 0, 0);
    for (const dx of [-0.57, 0.57]) {
      for (const [y, height] of [[-0.39, 0.39], [-0.986, 0.74]]) {
        k.box(g, asphalt ? 0x226a77 : 0x236ec0, 1.11, height, 0.08, dx, y, 0.93, 0.012);
        k.box(g, k.steel, 0.43, 0.035, 0.06, dx, y + height / 2 - 0.1, 1.01, 0.009);
      }
    }
    const number = k.display(g, 0.24, -0.89, -0.412, 0.978);
    k.box(g, 0xf6f2e4, 0.17, 0.13, 0.025, 0.94, 0.09, -0.95);
    for (const off of [-0.03, 0.03]) k.cyl(g, k.ink, 0.012, 0.02, 0.94 + off, 0.09, -0.93).rotation.x = Math.PI / 2;
    if (i < 3) k.box(g, 0xa2b4cb, 0.009, 0.002, 2.08, 1.15, 0.001, 0);
    k.shadow(g, 3.2, 2.3, 0, 0.48, -1.452);
    return number;
  });
  const hemi = new T.HemisphereLight(0xfffcf4, 0xc3cdd6, 1.64);
  const sun = new T.DirectionalLight(0xfff7ee, 2.03);
  sun.position.set(-4.5, 7, 4.1);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 4, bottom: -4, near: 0.5, far: 20 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.004;
  const rim = new T.DirectionalLight(0xd0eeff, 1.35);
  rim.position.set(1, 4, -5);
  scene.add(hemi, sun, rim);
  wall.traverse(m => { m.castShadow = false; });
  return (section: number) => tags.forEach((draw, i) => draw('0' + (section * centers.length + i + 1)));
}
