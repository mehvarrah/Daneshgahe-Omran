import type { VectorUnit } from '../../../data/faculties/fac01/vector_reading';
import type { Pull, Triple } from '../../../lib/mechanics/vector_lesson';

export type Translate = (fa: string, en: string) => string;
export type Mode = 'resolve' | 'sum' | 'joint' | 'space';
export type Scene = {
  mode: Mode;
  forces: Pull[];
  vertical?: boolean;
  triangle?: boolean;
  balance?: boolean;
  reverseRail?: boolean;
  projection?: boolean;
  offset: Triple;
  tension: number;
};

const pull = (magnitude: number, angle: number) => ({ magnitude, angle });
const defaults: Scene = { mode: 'resolve', forces: [], offset: [2, -3, 6], tension: 14 };
export function sceneFor(id: VectorUnit['id'], state = 0): Scene {
  const alt = state === 1;
  switch (id) {
    case 'sense': return { ...defaults, forces: [pull(10, alt ? 180 : 0)] };
    case 'sum': return { ...defaults, mode: 'sum', forces: [pull(6, 0), pull(8, 90)], triangle: alt };
    case 'angle': return { ...defaults, mode: 'sum', forces: [pull(6, 0), pull(6, [60, 120, 180][state])] };
    case 'resolve': return { ...defaults, forces: [pull(10, 30)], vertical: alt };
    case 'sign': return { ...defaults, forces: [pull(10, alt ? 210 : 150)] };
    case 'joint':
    case 'balance': return { ...defaults, mode: 'joint',
      forces: [pull(6, 0), pull(8, 90), pull(id === 'joint' && alt ? 6 : 12, 180)],
      balance: id === 'balance' && alt };
    case 'cable': return { ...defaults, mode: 'space', offset: alt ? [-2, 3, -6] : defaults.offset };
    case 'project': return { ...defaults, mode: 'space', projection: true, reverseRail: alt };
  }
}

export function format(n: number) {
  return String(Number(n.toFixed(2))).replace('-', '−');
}
export const tuple = (values: number[]) => '(' + values.map(format).join(', ') + ')';
