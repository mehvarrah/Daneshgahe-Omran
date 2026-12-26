import { computeSimplySupportedBeam } from './interactive_engine';

export type Ordinates = [number, number, number];
export function beamTargets(position: number): Ordinates {
  const beam = computeSimplySupportedBeam(6, 12, position);
  return [beam.vLeftKN, beam.vRightKN, beam.mMaxKNm];
}

// All masses include the same container. The dry soil mass excludes the tare.
export function moisturePercent(tare: number, wet: number, dry: number) {
  if (![tare, wet, dry].every(Number.isFinite) || tare < 0 || dry <= tare || wet < dry) {
    throw new RangeError('Invalid mass readings');
  }
  return 100 * (wet - dry) / (dry - tare);
}
