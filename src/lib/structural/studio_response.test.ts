import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advance,
  axial,
  beamBasis,
  criticalKN,
  criticalMM,
  materials,
  maxLoad,
  section,
  span,
} from './studio_response';

function close(value: number, expected: number) {
  assert.ok(Math.abs(value - expected) < 1e-6, `${value} should equal ${expected}`);
}

test('Studio frame FEM: point-load solutions satisfy the support, the free end and both sides of the load', () => {
  const EI = 20000;
  for (const ratio of [0.25, 0.5, 0.85, 0.975, 1]) {
    const b = beamBasis(ratio),
      a = span * ratio;
    close(b.moment(0), -maxLoad * a);
    close(b.shear(0), maxLoad);
    close(b.moment(a), 0);
    close(b.shear(a), 0);
    for (const x of [0, a / 2, a, span]) {
      const u = Math.min(a, x);
      close(b.deflection(x), (-1000 * maxLoad * u * u * (3 * Math.max(x, a) - u)) / (6 * EI));
      close(b.rotation(x), (-1000 * maxLoad * u * (2 * a - u)) / (2 * EI));
    }
  }
});

test('Euler model conserves shortening through the transition into the first mode', () => {
  close(criticalKN, 8 * Math.PI ** 2);
  close(axial(criticalMM / 1.2).amplitude, 0);
  for (const p of [0, 0.12, 0.29, 0.85, 1]) {
    const a = axial(p);
    close(a.displacement, a.compression / 240 + (Math.PI ** 2 * a.amplitude ** 2) / 4000);
    close(a.tension, a.displacement * 240);
  }
});

test('Rectangular stress readouts follow the chosen load and scale with the timeline', () => {
  close(section(0.5, 180, 140).sigma, 16.875);
  close(section(1, 180, 140).tau, 2.625);
  close(section(0, 180, 140).tau, 0);
});

test('Distinct material curves meet yield, peak and softening points', () => {
  close(materials(0.2).steel, 250);
  close(materials(0.75).steel, 410);
  close(materials(0.75).steelStrain, 0.12);
  close(materials(4 / 7).concrete, 32);
  close(materials(1).concreteStrain, 0.0035);
  assert.ok(materials(1).concrete < materials(0.6).concrete);
  assert.ok(materials(1).steel < materials(0.75).steel);
});

test('Resuming from a scrubbed point advances from that point and holds at the end', () => {
  close(advance(0.45, 0, 1.8), 0.45);
  close(advance(0.65, 0.9, 0.5), 0.7);
  close(advance(0.96, 1, 1.8), 1);
});
