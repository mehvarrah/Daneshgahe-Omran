import type { MomentUnit } from '../../../data/faculties/fac01/moment_reading';
import { coupleMoment, pointMoment, spatialMoment } from '../../../lib/mechanics/moment_lesson';

export type Translate = (fa: string, en: string) => string;
export type Scene =
  | { mode: 'plane'; x: number; y: number; fx: number; fy: number; view: 'arm' | 'components' | 'force' }
  | { mode: 'couple'; topFx: number; gap: number; middle: boolean }
  | { mode: 'shift'; offset: number; load: number; moved: boolean }
  | { mode: 'space'; x: number; y: number; fz: number; reverse: boolean; axis: boolean };

export function preset(id: MomentUnit['id'], state = 0): Scene {
  const alt = state === 1;
  switch (id) {
    case 'lever': return { mode: 'plane', x: alt ? 2 : 1, y: 0, fx: 0, fy: 4, view: 'arm' };
    case 'sign': return { mode: 'plane', x: 2, y: 0, fx: 0, fy: alt ? 4 : -4, view: 'force' };
    case 'line': return { mode: 'plane', x: 3, y: 2, fx: 6, fy: alt ? 0 : 4, view: 'arm' };
    case 'varignon': return { mode: 'plane', x: 3, y: 1.5, fx: 12, fy: -20, view: alt ? 'components' : 'force' };
    case 'arm': return { mode: 'plane', x: 3, y: 1.5, fx: alt ? 6 : 12, fy: alt ? -10 : -20, view: 'arm' };
    case 'couple': return { mode: 'couple', topFx: -15, gap: .8, middle: alt };
    case 'shift': return { mode: 'shift', offset: 2, load: 12, moved: alt };
    case 'cross': return { mode: 'space', x: 2, y: 1, fz: alt ? 6 : -6, reverse: false, axis: false };
    case 'axis': return { mode: 'space', x: 2, y: 1, fz: -6, reverse: alt, axis: true };
  }
}

export const fmt = (n: number) => String(+n.toFixed(3)).replace('-', '−');
const vector = (v: number[]) => '(' + v.map(fmt).join(', ') + ')';
export function results(s: Scene) {
  switch (s.mode) {
    case 'plane': {
      const m = pointMoment(s.x, s.y, s.fx, s.fy);
      return {
        label: 'Mₒ', value: m.moment, arm: m.distance,
        details: ['F = ' + vector([s.fx, s.fy]) + ' kN', 'x Fᵧ = ' + fmt(m.vertical) + ' kN·m', '−y Fₓ = ' + fmt(m.horizontal) + ' kN·m'],
      };
    }
    case 'couple': {
      const m = coupleMoment(s.topFx, s.gap, s.middle ? s.gap / 2 : 0);
      return { label: 'Mc', value: m.moment, details: [
        'ΣF = 0 kN', 'M₁ = ' + fmt(m.top) + ' kN·m', 'M₂ = ' + fmt(m.bottom) + ' kN·m',
      ] };
    }
    case 'shift': {
      const m = pointMoment(s.offset, 0, 0, -s.load);
      return { label: 'Mₒ', value: m.moment, details: [
        'Rᵧ = ' + fmt(-s.load) + ' kN', 'M(F) = ' + fmt(s.moved ? 0 : m.moment) + ' kN·m',
        'Mc = ' + fmt(s.moved ? m.moment : 0) + ' kN·m',
      ] };
    }
    case 'space': {
      const axis: [number, number, number] = s.reverse ? [-3, -4, 0] : [3, 4, 0];
      const m = spatialMoment([s.x, s.y, 0], [0, 0, s.fz], axis);
      return { label: s.axis ? 'Mᵤ' : '|M|', value: s.axis ? m.projection! : m.magnitude,
        details: ['r = ' + vector([s.x, s.y, 0]) + ' m', 'M = ' + vector(m.moment) + ' kN·m',
          s.axis ? 'u = ' + vector(axis) + ' / 5' : 'F = ' + vector([0, 0, s.fz]) + ' kN'] };
    }
  }
}
