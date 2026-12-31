// Geometry in metres. Deck joints come first, from pin to roller.
// Each bar lists its endpoints and the two Bow regions to its left and right
// when walking from u to v. Uppercase letters label the exterior load line.
export type Point = { x: number; y: number };
export type Joint = Point & { name: string };
export type Member = { u: number; v: number; left: string; right: string; name: string };
export interface Truss {
  fa: string;
  en: string;
  nodes: Joint[];
  members: Member[];
  order: number[];
  cuts: number[];
  defaults: number[];
  roller: number;
  span: number;
}

function model(
  fa: string, en: string, defaults: number[], top: [number, number][],
  bars: [number, number, string][], order: number[], cuts: number[], labels?: string,
): Truss {
  const roller = defaults.length + 1;
  const span = 12;
  const nodes = [
    ...Array.from({ length: roller + 1 }, (_, i) => ({ x: i * span / roller, y: 0, name: labels?.[i] ?? 'B' + i })),
    ...top.map(([x, y], i) => ({ x, y, name: labels?.[roller + i + 1] ?? 'T' + (i + 1) })),
  ];
  const members = bars.map(([u, v, [left, right]]) => ({
    u, v, left, right, name: nodes[u].name + (labels ? '' : '–') + nodes[v].name,
  }));
  return { fa, en, defaults, roller, span, nodes, members, order, cuts };
}

function warren(arched: boolean) {
  const [h, H] = arched ? [2.25, 2.64] : [2.55, 2.55];
  return model(arched ? 'پل قوسی' : 'وارن', arched ? 'Arched' : 'Warren', [40, 40, 40],
    [[1.5, h], [4.5, H], [7.5, H], [10.5, h]],
    [
      [0, 5, 'A1'], [0, 1, '1E'], [5, 6, 'A2'], [5, 1, '21'], [1, 6, '23'],
      [1, 2, '3D'], [6, 7, 'A4'], [6, 2, '43'], [2, 7, '45'], [2, 3, '5C'],
      [7, 8, 'A6'], [7, 3, '65'], [3, 8, '67'], [3, 4, '7B'], [8, 4, 'A7'],
    ],
    [0, 5, 1, 6, 2, 7, 3, 8, 4], [2.25, 3.75, 5.25],
  );
}

export const trusses = {
  lesson: model('مثال درس', 'Lesson bridge', [36, 18], [[4, 3], [8, 3]],
    [
      [0, 4, 'A1'], [0, 1, '1D'], [1, 4, '12'], [4, 5, 'A2'], [1, 5, '23'],
      [1, 2, '3C'], [2, 5, '34'], [2, 3, '4B'], [3, 5, '4A'],
    ],
    [0, 4, 1, 3, 2, 5], [6], 'ABCDEF',
  ),
  arched: warren(true),
  pratt: model('پرات', 'Pratt', [40, 40, 40], [[3, 2.7], [6, 2.7], [9, 2.7]],
    [
      [0, 5, 'A1'], [0, 1, '1E'], [1, 5, '12'], [1, 2, '2D'], [5, 6, 'A3'],
      [5, 2, '32'], [6, 7, 'A4'], [6, 2, '43'], [2, 7, '45'], [2, 3, '5C'],
      [3, 7, '56'], [3, 4, '6B'], [7, 4, 'A6'],
    ],
    [0, 1, 5, 6, 2, 3, 7, 4], [4.5, 7.5],
  ),
  warren: warren(false),
  roof: model('سقفی', 'Roof', [50, 50], [[3, 1.95], [6, 3.9], [9, 1.95]],
    [
      [0, 4, 'A1'], [0, 1, '1D'], [4, 5, 'A2'], [4, 1, '21'], [1, 5, '23'],
      [1, 2, '3C'], [5, 6, 'A4'], [5, 2, '43'], [2, 6, '45'], [2, 3, '5B'], [6, 3, 'A5'],
    ],
    [0, 4, 1, 5, 2, 6, 3], [3.5, 5],
  ),
};
