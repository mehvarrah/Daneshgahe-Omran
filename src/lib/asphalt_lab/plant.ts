/** A virgin-aggregate batch plant. No RAP, additives, carryover or retained water.
 * Binder is % of total mix, added filler % of dry mineral mass, and moisture
 * % of oven-dry cold feed. Dust return is assumed to balance dust collection. */
export function batchBalance(mixKg: number, binderPct: number, moisturePct: number, fillerPct = 4) {
  if (
    ![mixKg, binderPct, moisturePct, fillerPct].every(Number.isFinite) ||
    mixKg <= 0 ||
    binderPct < 0 ||
    binderPct >= 100 ||
    moisturePct < 0 ||
    fillerPct < 0 ||
    fillerPct > 100
  )
    throw new RangeError('Check batch mass and percentage bases');
  const binder = (mixKg * binderPct) / 100;
  const minerals = mixKg - binder;
  const filler = (minerals * fillerPct) / 100;
  const dryFeed = minerals - filler;
  const water = (dryFeed * moisturePct) / 100;
  return { binder, minerals, filler, dryFeed, water, wetFeed: dryFeed + water };
}

export const stations = [
  'feed',
  'dryer',
  'filter',
  'lift',
  'screen',
  'weigh',
  'binder',
  'mix',
  'truck',
] as const;
export type Station = (typeof stations)[number];
export type View = 'all' | Station;
export const tourSeconds = 10;

// One compressed repeating cycle. Upstream feed can run while the mixer batches.
// The separate gates never open together. Scrubbing needs no previous frame.
export function plantCycle(seconds: number) {
  const phase = seconds % 10;
  const ramp = (start: number, end: number) => Math.min(1, Math.max(0, (phase - start) / (end - start)));
  const charging = ramp(0, 0.35) - ramp(1.7, 2);
  const injecting = ramp(2, 2.3) - ramp(4.5, 4.8);
  const discharge = ramp(6.7, 7) - ramp(8.7, 9);
  return {
    phase,
    charging,
    injecting,
    discharge,
    mixLevel: ramp(0, 2) - ramp(6.7, 9),
    coating: ramp(2, 5.8),
    load: ramp(6.85, 9.15),
    weighLevel: 1 - ramp(0, 2) + ramp(4, 8),
  };
}
