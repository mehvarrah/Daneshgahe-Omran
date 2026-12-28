import { profileFor, sectionProfile } from '../../../data/chapters/section_profile';
import { beamAt, gearMotion, rotatePlane, type Inputs } from '../../../lib/mechanics/lesson_motion';
import type { DiagramType } from '../../../data/module_specs';

export function readingFor(diagram: DiagramType, p: Inputs, phase: number, key: string) {
  const fmt = (n: number, d = 1) => Number(n.toFixed(d));
  switch (diagram) {
    case 'axial_bar':
      return `P = ${fmt(p.P * phase)} kN · σ = ${fmt((p.P * phase * 1000) / (p.b * p.t))} MPa`;
    case 'beam_diagrams': {
      const { moment, shear, x } = beamAt(p, phase);
      return `x = ${fmt(x, 2)} m · V = ${fmt(shear)} kN · M = ${fmt(moment)} kN·m`;
    }
    case 'mohr_circle':
    case 'stress_element': {
      const s = rotatePlane(p.sx, p.sy, p.txy, phase * Math.PI);
      return `θ = ${fmt(phase * 180)}° · σ′ = ${fmt(s.normal)} · τ′ = ${fmt(s.shear)} MPa`;
    }
    case 'gear_train': {
      const { input, output } = gearMotion(p.ratio, phase);
      return `θ₁ = ${fmt((input * 180) / Math.PI)}° · θ₂ = ${fmt((output * 180) / Math.PI)}° · r₂/r₁ = ${p.ratio}`;
    }
    case 'torsion_shaft':
      return `T = ${fmt(p.T * phase)} N·m · φ = ${fmt(p.angle * phase, 2)}°`;
    case 'beam_deflection':
      return `δ₁ = ${fmt(p.simple * phase, 2)} mm · δ₂ = ${fmt(p.cant * phase, 2)} mm`;
    case 'beam_flexure':
    case 'transverse_shear': {
      const profile = sectionProfile(p, profileFor(key)),
        z = p.h * (1 - phase),
        shear = diagram === 'transverse_shear';
      return `y = ${fmt(z - profile.centroid)} mm · ${shear ? 'τ' : 'σ'} = ${fmt(p.peak * profile.ratio(z, shear), 2)} MPa`;
    }
    default:
      return null;
  }
}
