/** Four equal teaching segments. Coordinates and timing describe a model, not OEM operating limits. */
export const duration = 16;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const ramp = (step: number, start: number, end: number) => {
  const x = clamp((step - start) / (end - start));
  return x * x * (3 - 2 * x);
};
export const angle = (degrees: number) => (degrees * Math.PI) / 180;
export const phaseAt = (step: number) => Math.min(3, Math.floor(4 * clamp(step / 4)));
export const travel = (step: number) => 4 * (ramp(step, 0, 4) - 0.5);

export function dig(step: number) {
  const reach = ramp(step, 0, 0.56);
  const scoop = ramp(step, 0.48, 1);
  const lift = ramp(step, 1, 1.95);
  const slew = ramp(step, 2, 2.98);
  const release = ramp(step, 3.04, 3.61);
  return {
    boom: angle(47 - 14 * reach + 1 * scoop + 44 * lift),
    stick: angle(-74 + 10 * reach - 40 * scoop + 73 * lift),
    bucket: angle(30 - 92 * scoop + 125 * release),
    slew: angle(64 * slew),
    load: ramp(step, 0.57, 0.98) * (1 - ramp(step, 3.27, 3.76)),
    discharge: ramp(step, 3.27, 3.76),
  };
}
export function tip(step: number) {
  const lift = ramp(step, 1, 2.55) - ramp(step, 3, 4);
  return {
    x: 1.35 * (1 - ramp(step, 0, 1)),
    tilt: angle(42 * lift),
    door: angle(55 * (ramp(step, 0.98, 1.8) - ramp(step, 3.23, 4))),
    discharge: ramp(step, 1.94, 2.82),
  };
}
