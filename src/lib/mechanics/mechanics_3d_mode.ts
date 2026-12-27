import type { DiagramType } from '../../data/module_specs';
import { resolveSubVariant } from '../reader/diagram_subvariant';

export type Mode3D =
  | 'beam'
  | 'torsion'
  | 'axial'
  | 'vessel'
  | 'stress_cube'
  | 'pin_clevis'
  | 'punch_shear'
  | 'shear_key'
  | 'inclined_cut'
  | 'truss'
  | 'lever_rods'
  | 'gear_train'
  | 'eccentric_frame'
  | 'combined_3d';

export function mapDiagramTo3DMode(diagram: DiagramType, modKey?: string): Mode3D {
  const sv = resolveSubVariant(diagram, modKey);
  if (sv === 'pin_single' || sv === 'pin_double' || sv === 'bolted_flange' || sv === 'bolted_splice') {
    return 'pin_clevis';
  }
  if (sv === 'punch_shear') return 'punch_shear';
  if (sv === 'shear_key_gear') return 'shear_key';
  if (sv === 'inclined_plane') return 'inclined_cut';
  if (
    sv === 'two_bar_truss' ||
    sv === 'three_bar_truss' ||
    sv === 'beam_strut_fs' ||
    sv === 'strain_truss' ||
    sv === 'strain_bars' ||
    sv === 'rotating_mechanism'
  ) {
    return 'truss';
  }
  if (sv === 'rigid_bar_rods' || sv === 'rigid_bar_opposing' || sv === 'right_angle_bar') {
    return 'lever_rods';
  }
  if (sv === 'gear_train_2' || sv === 'gear_train_3') return 'gear_train';
  if (
    sv === 'torsion_solid' ||
    sv === 'pipe_torsion' ||
    sv === 'compound_torsion' ||
    sv === 'power_shaft' ||
    sv === 'coaxial_torsion'
  ) {
    return 'torsion';
  }
  if (sv === 'c_clamp' || sv === 'corbel_bracket' || sv === 'tree_bending' || sv === 'jib_crane') {
    return 'eccentric_frame';
  }
  if (
    sv === 'beam_diagrams' ||
    sv === 'centroid_t' ||
    sv === 'centroid_u' ||
    sv === 'beam_flexure_rect' ||
    sv === 'beam_flexure_w' ||
    sv === 'composite_beam' ||
    sv === 'transverse_shear_rect' ||
    sv === 'transverse_shear_tee' ||
    sv === 'box_beam_nails' ||
    sv === 'u_beam_nails' ||
    sv === 'back_channels' ||
    sv === 'cantilever_deflection' ||
    sv === 'overhang_deflection' ||
    sv === 'simple_deflection' ||
    sv === 'indeterminate_beam'
  ) {
    return 'beam';
  }
  if (
    sv === 'spherical_vessel' ||
    sv === 'cylindrical_vessel' ||
    sv === 'helical_weld' ||
    sv === 'tank_strain_gage'
  ) {
    return 'vessel';
  }
  if (
    sv === 'stress_element' ||
    sv === 'mohr_circle' ||
    sv === 'strain_rosette_arms' ||
    sv === 'strain_mohr' ||
    sv === 'shear_strain_plate' ||
    sv === 'inertia_mohr'
  ) {
    return 'stress_cube';
  }
  if (
    sv === 'combined_cyl_shaft' ||
    sv === 'combined_t_beam' ||
    sv === 'combined_rect_tube' ||
    sv === 'combined_w_beam' ||
    sv === 'combined_periscope'
  ) {
    return 'combined_3d';
  }
  return 'axial';
}
