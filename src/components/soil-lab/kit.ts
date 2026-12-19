import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Run } from '../../lib/soil_lab/experiments';

export type Point = [number, number, number];
type Surface = T.Material | number;
export interface Rig {
  root: T.Group;
  pins: T.Object3D[];
  pose: (run: Run, progress: number) => void;
}
export function assembly(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const group = new T.Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}
export function component(root: T.Object3D, pins: T.Object3D[], ...at: Point) {
  const part = assembly(root);
  part.userData.tool = pins.length;
  pins.push(assembly(part, ...at));
  return part;
}
export function random(seed: number) {
  let n = seed;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  return canvas;
}

// A small studio reflection map keeps the brass mesh and machined steel legible
// even on devices without the budget for a real-time environment capture.
function reflections() {
  const faces = Array.from({ length: 6 }, (_, index) => paint(128, 128, ctx => {
    const sky = ctx.createLinearGradient(0, 0, 0, 128);
    sky.addColorStop(0, '#fffdf8');
    sky.addColorStop(0.35, '#d4eef6');
    sky.addColorStop(0.59, '#40505a');
    sky.addColorStop(1, '#bec5c3');
    ctx.fillStyle = index === 2 ? '#f5ffff' : index === 3 ? '#777779' : sky;
    ctx.fillRect(0, 0, 128, 128);
    if (index !== 2 && index !== 3) {
      ctx.fillStyle = '#ffffff';
      for (const x of [8, 24, 40, 96]) ctx.fillRect(x, 12, 12, 82);
      ctx.fillStyle = '#293442';
      ctx.fillRect(58, 0, 8, 128);
    }
  }));
  const env = new T.CubeTexture(faces);
  env.colorSpace = T.SRGBColorSpace;
  env.needsUpdate = true;
  return env;
}

export class Kit {
  private env = reflections();
  private materials = new Map<number, T.MeshPhongMaterial>();
  private geometries = new Map<string, T.BufferGeometry>();
  steel = this.metal(0xc3cdd1, 0.63);
  darkSteel = this.metal(0x46525c, 0.35);
  brass = this.metal(0xe4a348, 0.5);
  gold = this.metal(0xffcc74, 0.42);
  glass = new T.MeshPhongMaterial({ color: 0xbde9f0, opacity: 0.22, transparent: true, depthWrite: false, shininess: 90 });
  water = new T.MeshPhongMaterial({ color: 0x4ab7d7, opacity: 0.42, transparent: true, depthWrite: false });
  ink = 0x173b59;
  enamel = 0x1178e2;
  shell = 0xe5edfa;
  rubber = 0x252e3b;
  sand = this.grit(0xc3955e, 22);
  loam = this.grit(0x93603c, 37);
  clay = this.grit(0xbf7850, 45);
  basalt = this.grit(0x827875, 57);
  private shade = this.texture(128, 128, c => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(24,18,14,0.64)');
    g.addColorStop(0.56, 'rgba(32,27,22,0.27)');
    g.addColorStop(1, 'rgba(38,30,22,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  private shadowMat = new T.MeshBasicMaterial({ map: this.shade, transparent: true, depthWrite: false });
  private metal(color: number, reflectivity: number) {
    return new T.MeshPhongMaterial({ color, specular: 0x909090, shininess: 52, envMap: this.env, reflectivity });
  }
  texture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
    const map = new T.CanvasTexture(paint(w, h, draw));
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }
  private grit(color: number, seed: number) {
    const rng = random(seed);
    const map = this.texture(256, 256, c => {
      c.fillStyle = '#d9d4ca';
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 14500; i++) {
        const v = 78 + rng() * 178;
        c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
        c.fillRect(256 * rng(), 256 * rng(), 1 + 3 * rng(), 1 + 2 * rng());
      }
    });
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(2, 1);
    return new T.MeshLambertMaterial({ map, color });
  }
  material(surface: Surface) {
    if (typeof surface !== 'number') return surface;
    let mat = this.materials.get(surface);
    if (!mat) {
      mat = new T.MeshPhongMaterial({ color: surface, shininess: 18, specular: 0x171717 });
      this.materials.set(surface, mat);
    }
    return mat;
  }
  geometry(key: string, create: () => T.BufferGeometry) {
    if (!this.geometries.has(key)) this.geometries.set(key, create());
    return this.geometries.get(key)!;
  }
  mesh(parent: T.Object3D, geo: T.BufferGeometry, surface: Surface, x: number, y: number, z: number) {
    const m = new T.Mesh(geo, this.material(surface));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = !m.material.transparent && !(m.material instanceof T.MeshBasicMaterial);
    parent.add(m);
    return m;
  }
  box(parent: T.Object3D, mat: Surface, w: number, h: number, d: number, x: number, y: number, z: number, radius = 0) {
    const geo = radius
      ? this.geometry([w, h, d, radius].join('/'), () => new RoundedBoxGeometry(w, h, d, 2, radius))
      : this.geometry('box', () => new T.BoxGeometry());
    const m = this.mesh(parent, geo, mat, x, y, z);
    if (!radius) m.scale.set(w, h, d);
    return m;
  }
  cyl(parent: T.Object3D, mat: Surface, r: number, h: number, x: number, y: number, z: number, top = 1, n = 48) {
    const geo = this.geometry('c' + top + '/' + n, () => new T.CylinderGeometry(top, 1, 1, n));
    const m = this.mesh(parent, geo, mat, x, y, z);
    m.scale.set(r, h, r);
    return m;
  }
  ring(parent: T.Object3D, mat: Surface, r: number, h: number, x: number, y: number, z: number, thickness = 0.014, cut = 0) {
    const geo = this.geometry(['ring', r, h, thickness, cut].join('/'), () => {
      const wall = new T.Shape();
      wall.absarc(0, 0, r, cut / 2, 2 * Math.PI - cut / 2, false);
      if (cut === 0) {
        const hole = new T.Path();
        hole.absarc(0, 0, r - thickness, 0, 2 * Math.PI, true);
        wall.holes.push(hole);
      } else {
        wall.absarc(0, 0, r - thickness, 2 * Math.PI - cut / 2, cut / 2, true);
        wall.closePath();
      }
      const g = new T.ExtrudeGeometry(wall, { depth: h, bevelEnabled: false, curveSegments: 32 });
      return g.translate(0, 0, -h / 2).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2);
    });
    return this.mesh(parent, geo, mat, x, y, z);
  }
  plate(parent: T.Object3D, mat: T.Material, w: number, h: number, x: number, y: number, z: number) {
    const m = this.mesh(parent, this.geometry('plane', () => new T.PlaneGeometry()), mat, x, y, z);
    m.scale.set(w, h, 1);
    m.castShadow = false;
    return m;
  }
  print(parent: T.Object3D, text: string, w: number, h: number, x: number, y: number, z: number,
    bg = '#173b59', fg = '#f8fbff') {
    const map = this.texture(512, 128, c => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 512, 128);
      c.fillStyle = fg;
      c.font = 'bold 78px sans-serif';
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.fillText(text, 256, 70, 480);
    });
    return this.plate(parent, new T.MeshBasicMaterial({ map }), w, h, x, y, z);
  }
  display(parent: T.Object3D, w: number, x: number, y: number, z: number) {
    const screen = this.print(parent, '', w, w / 3.9, x, y, z);
    const map = (screen.material as T.MeshBasicMaterial).map!;
    const c = (map.image as HTMLCanvasElement).getContext('2d')!;
    let last = '';
    return (value: string) => {
      if (last === value) return;
      last = value;
      c.fillStyle = '#081e38';
      c.fillRect(0, 0, 512, 128);
      c.fillStyle = '#8cdaff';
      c.font = 'bold 92px monospace';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(value, 256, 70, 486);
      map.needsUpdate = true;
    };
  }
  shadow(parent: T.Object3D, w: number, d: number, x = 0, z = 0, y = 0.006) {
    const m = this.plate(parent, this.shadowMat, w, d, x, y, z);
    m.rotation.x = -Math.PI / 2;
    m.userData.passThrough = true;
  }
  soil(parent: T.Object3D, mat: T.Material, radius: number, y: number, n = 150) {
    const pile = assembly(parent, 0, y, 0);
    this.cyl(pile, mat, radius, radius * 0.45, 0, radius * 0.22, 0, 0.18);
    const rng = random(n);
    const bits = new T.InstancedMesh(this.geometry('gravel', () => new T.DodecahedronGeometry(1, 0)), mat, n);
    const dummy = new T.Object3D();
    for (let i = 0; i < n; i++) {
      const theta = rng() * 2 * Math.PI, r = Math.sqrt(rng());
      dummy.position.set(Math.cos(theta) * radius * r, radius * 0.46 * (1 - r), Math.sin(theta) * radius * r);
      dummy.rotation.set(i, theta, i / 3);
      dummy.scale.setScalar(radius * (0.036 + rng() * 0.055));
      dummy.updateMatrix();
      bits.setMatrixAt(i, dummy.matrix);
    }
    pile.add(bits);
    return pile;
  }
  balance(parent: T.Object3D, x: number, z: number) {
    const b = assembly(parent, x, 0, z);
    this.shadow(b, 1.07, 0.93);
    this.box(b, this.ink, 0.7, 0.16, 0.62, 0, 0.11, 0, 0.044);
    this.box(b, this.shell, 0.72, 0.065, 0.64, 0, 0.192, 0, 0.023);
    this.cyl(b, this.steel, 0.263, 0.04, 0, 0.25, -0.02);
    this.box(b, 0xf0af45, 0.074, 0.055, 0.019, 0.26, 0.115, 0.315, 0.007);
    return this.display(b, 0.4, -0.04, 0.11, 0.312);
  }
  dispose(scene: T.Scene) {
    const materials = new Set<T.Material>();
    const geometries = new Set<T.BufferGeometry>(this.geometries.values());
    scene.traverse(o => {
      if (o instanceof T.Mesh) {
        materials.add(o.material);
        geometries.add(o.geometry);
        if (o instanceof T.InstancedMesh) o.dispose();
      }
    });
    materials.forEach(m => {
      if ('map' in m && m.map instanceof T.Texture) m.map.dispose();
      m.dispose();
    });
    geometries.forEach(g => g.dispose());
    this.env.dispose();
  }
}
