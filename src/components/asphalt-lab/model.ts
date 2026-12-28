import * as T from 'three';
import { group, type XYZ } from '../road-lab/parts';
import { stations, type View, type Station } from '../../lib/asphalt_lab/plant';
import { feeders, dryer, collector } from './feed';
import { binder, lift, loadout, mixer, screens, weigh } from './tower';
import { weld, type Tick } from './kit';
import { yard } from './yard';

// Orthographic camera fits the same teaching target on short and tall screens.
export const views: Record<View, { target: XYZ; angle: XYZ; width: number; height: number }> = {
  all: { target: [0, 3.8, 0], angle: [0.41, 0.56, 1], width: 26.8, height: 17.2 },
  feed: { target: [-7, 1.79, 1.63], angle: [-0.32, 0.68, 1], width: 8.7, height: 6.3 },
  dryer: { target: [-1.08, 1.83, 1.6], angle: [0.22, 0.31, 1], width: 7.6, height: 4.7 },
  filter: { target: [-5.06, 3.65, -2.62], angle: [0.35, 0.35, -1], width: 10.1, height: 10.4 },
  lift: { target: [1.99, 4.97, 1.56], angle: [-0.2, 0.22, 1], width: 7.9, height: 12.45 },
  screen: { target: [4.54, 7.56, 1.57], angle: [0.32, 0.56, 1], width: 6.63, height: 5.84 },
  weigh: { target: [3, 4.65, -1.2], angle: [0.67, 0.33, -1], width: 10.3, height: 9.9 },
  binder: { target: [7.48, 2.96, -1.15], angle: [0.8, 0.4, 0.71], width: 9.56, height: 8.61 },
  mix: { target: [4.53, 3.82, 1.66], angle: [0.2, 0.18, 1], width: 5.45, height: 3.58 },
  truck: { target: [5.05, 1.85, 1.68], angle: [0.55, 0.18, 1], width: 7.2, height: 4.7 },
};
export const anchors: Record<Station, XYZ> = {
  feed: [-8, 3.19, 1.6],
  dryer: [-1.32, 2.35, 2.25],
  filter: [-5.6, 4.64, -2.24],
  lift: [1.86, 8.35, 1.92],
  screen: [4.64, 9.24, 1.73],
  weigh: [1.7, 7.82, -2.55],
  binder: [8.65, 4.66, -2.15],
  mix: [4.54, 4.06, 2.64],
  truck: [6.5, 2, 2.36],
};
export function buildPlant(scene: T.Scene) {
  const covers: T.Group[] = [],
    inside: T.Group[] = [];
  const animate: Tick[] = [],
    units: T.Group[] = [];
  const builders = {
    feed: feeders,
    dryer,
    filter: collector,
    lift,
    screen: screens,
    weigh,
    binder,
    mix: mixer,
    truck: loadout,
  };
  const site = group(scene);
  yard(site);
  for (const key of stations) {
    const part = group(scene);
    part.name = key;
    animate.push(builders[key](part, covers, inside));
    weld(part);
    units.push(part);
  }
  const access = scene.getObjectByName('access');
  return {
    units,
    section(cut: boolean, isolate?: Station) {
      site.visible = !isolate;
      if (access) access.visible = !isolate;
      units.forEach(
        (unit) =>
          (unit.visible =
            !isolate ||
            unit.name === isolate ||
            (isolate === 'mix' && unit.name === 'binder') ||
            (isolate === 'truck' && unit.name === 'mix')),
      );
      covers.forEach((p) => (p.visible = !cut));
      inside.forEach((p) => (p.visible = cut));
    },
    tick(time: number) {
      for (const update of animate) update(time);
    },
  };
}
