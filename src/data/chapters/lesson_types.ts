export type AnimSceneKind =
  | 'overview'
  | 'fbd_forces'
  | 'explode_load'
  | 'cut_gross'
  | 'cut_net'
  | 'shear_cut'
  | 'bearing_proj'
  | 'wedge_fbd'
  | 'curve_trace'
  | 'torsion_twist'
  | 'beam_sweep'
  | 'centroid_build'
  | 'shear_slip'
  | 'elastic_super'
  | 'mohr_build'
  | 'vessel_cut'
  | 'stress_profile'
  | 'elastic_unload'
  | 'live_lab';

export interface LessonSlide {
  id: string;
  animScene: AnimSceneKind;
  titleFa: string;
  titleEn: string;
  narrationFa: string;
  narrationEn: string;
  calloutFa: string;
  calloutEn: string;
  eq?: string;
}

// The same model must drive the prompt, storyboard, preview and live stage.
export function elementModel(key: string) {
  if (key.includes('m01_03')) return 'direct_shear';
  if (key.includes('m14_01')) return 'spherical_vessel';
  return undefined;
}
