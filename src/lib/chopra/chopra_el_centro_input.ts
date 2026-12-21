import { EL_CENTRO_DT, elCentroNS, sampleAcceleration } from './chopra_el_centro_record';
import { GRAVITY } from './chopra_dynamics_engine';

// Linear interpolation gives at least 50 Newmark steps per cycle at the shortest period.
const subdivisions = 10;
export const dt = EL_CENTRO_DT / subdivisions;
export const endTime = (elCentroNS.length - 1) * EL_CENTRO_DT;
export const acceleration = Array.from(
  { length: (elCentroNS.length - 1) * subdivisions + 1 },
  (_, i) => sampleAcceleration(i * dt, elCentroNS) * GRAVITY
);
