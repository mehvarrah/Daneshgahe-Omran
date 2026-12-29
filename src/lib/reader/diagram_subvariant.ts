import { elementModel } from '../../data/chapters/lesson_types';
import type { DiagramType } from '../../data/module_specs';

export type DiagramSubVariant =
  | 'pin_single'
  | 'pin_double'
  | 'shear_key_gear'
  | 'two_bar_truss'
  | 'direct_shear'
  | 'axial_basic'
  | 'bolted_flange'
  | 'bolted_splice'
  | 'punch_shear'
  | 'inclined_plane'
  | 'strain_bars'
  | 'strain_truss'
  | 'rotating_mechanism'
  | 'shear_strain_plate'
  | 'tension_test'
  | 'hooke_poisson'
  | 'beam_strut_fs'
  | 'compound_axial'
  | 'rod_and_post'
  | 'misfit_bar'
  | 'three_bar_truss'
  | 'coaxial_axial'
  | 'rigid_bar_rods'
  | 'rigid_bar_opposing'
  | 'right_angle_bar'
  | 'thermal_axial'
  | 'torsion_solid'
  | 'pipe_torsion'
  | 'compound_torsion'
  | 'power_shaft'
  | 'gear_train_2'
  | 'gear_train_3'
  | 'coaxial_torsion'
  | 'beam_diagrams'
  | 'centroid_t'
  | 'centroid_u'
  | 'beam_flexure_rect'
  | 'beam_flexure_w'
  | 'composite_beam'
  | 'c_clamp'
  | 'corbel_bracket'
  | 'tree_bending'
  | 'jib_crane'
  | 'transverse_shear_rect'
  | 'transverse_shear_tee'
  | 'box_beam_nails'
  | 'u_beam_nails'
  | 'back_channels'
  | 'cantilever_deflection'
  | 'overhang_deflection'
  | 'simple_deflection'
  | 'indeterminate_beam'
  | 'stress_element'
  | 'mohr_circle'
  | 'strain_rosette_arms'
  | 'strain_mohr'
  | 'spherical_vessel'
  | 'cylindrical_vessel'
  | 'helical_weld'
  | 'tank_strain_gage'
  | 'combined_cyl_shaft'
  | 'combined_t_beam'
  | 'combined_rect_tube'
  | 'combined_w_beam'
  | 'combined_periscope'
  | 'inertia_mohr';

export function resolveSubVariant(diagram: DiagramType, modKey?: string): DiagramSubVariant {
  const k = (modKey || '').toLowerCase();

  if (diagram === 'double_shear') return 'pin_double';
  if (diagram === 'pin_clevis') return 'pin_single';
  if (diagram === 'punch_shear') return 'punch_shear';
  if (diagram === 'inclined_plane') return 'inclined_plane';
  if (diagram === 'shear_strain_plate') return 'shear_strain_plate';
  if (diagram === 'tension_test') return 'tension_test';
  if (diagram === 'hooke_poisson') return 'hooke_poisson';
  if (diagram === 'beam_strut_fs') return 'beam_strut_fs';
  if (diagram === 'three_bar_truss') return 'three_bar_truss';
  if (diagram === 'coaxial_axial') return 'coaxial_axial';
  if (diagram === 'thermal_axial') return 'thermal_axial';
  if (diagram === 'beam_diagrams') return 'beam_diagrams';
  if (diagram === 'indeterminate_beam') return 'indeterminate_beam';
  if (diagram === 'inertia_mohr') return 'inertia_mohr';

  if (diagram === 'axial_bar') {
    if (elementModel(k) === 'direct_shear') return 'direct_shear';
    if (k.includes('m01_09')) return 'shear_key_gear';
    if (k.includes('m01_04')) return 'two_bar_truss';
    return 'axial_basic';
  }
  if (diagram === 'bolted_flange') {
    if (k.includes('m04_02')) return 'bolted_splice';
    return 'bolted_flange';
  }
  if (diagram === 'strain_linkage') {
    if (k.includes('m02_04')) return 'rotating_mechanism';
    return 'strain_truss';
  }
  if (diagram === 'strain_bars') return 'strain_bars';

  if (diagram === 'compound_axial') {
    if (k.includes('m05_05')) return 'rod_and_post';
    if (k.includes('m05_10')) return 'misfit_bar';
    return 'compound_axial';
  }
  if (diagram === 'rigid_bar_rods') {
    if (k.includes('m05_08')) return 'rigid_bar_opposing';
    if (k.includes('m05_09')) return 'right_angle_bar';
    return 'rigid_bar_rods';
  }

  if (diagram === 'torsion_shaft') {
    if (k.includes('m06_04')) return 'pipe_torsion';
    if (k.includes('m06_06') || k.includes('m06_07') || k.includes('m06_20')) return 'compound_torsion';
    if (k.includes('m06_16') || k.includes('m06_17')) return 'power_shaft';
    return 'torsion_solid';
  }
  if (diagram === 'gear_train') {
    if (k.includes('m06_11') || k.includes('m06_15')) return 'gear_train_3';
    if (k.includes('m06_14')) return 'power_shaft';
    return 'gear_train_2';
  }
  if (diagram === 'coaxial_torsion') return 'coaxial_torsion';

  if (diagram === 'centroid_t_u') {
    if (k.includes('m08_06') || k.includes('m16_03')) return 'centroid_u';
    return 'centroid_t';
  }
  if (diagram === 'beam_flexure') {
    if (k.includes('m08_11')) return 'beam_flexure_w';
    if (k.includes('m08_13')) return 'centroid_u';
    if (k.includes('m08_12')) return 'centroid_t';
    return 'beam_flexure_rect';
  }
  if (diagram === 'composite_beam') return 'composite_beam';
  if (diagram === 'eccentric_c_clamp') {
    if (k.includes('m08_21')) return 'corbel_bracket';
    if (k.includes('m08_22')) return 'tree_bending';
    if (k.includes('m08_23')) return 'jib_crane';
    return 'c_clamp';
  }

  if (diagram === 'transverse_shear') {
    if (k.includes('m09_04') || k.includes('m09_05') || k.includes('m09_06')) return 'transverse_shear_tee';
    return 'transverse_shear_rect';
  }
  if (diagram === 'fastener_shear_flow') {
    if (k.includes('m09_10')) return 'u_beam_nails';
    if (k.includes('m09_12')) return 'back_channels';
    return 'box_beam_nails';
  }

  if (diagram === 'beam_deflection') {
    if (k.includes('m10_08') || k.includes('m10_09') || k.includes('m10_12')) return 'cantilever_deflection';
    if (k.includes('m10_10') || k.includes('m10_11')) return 'overhang_deflection';
    return 'simple_deflection';
  }

  if (diagram === 'stress_element') return 'stress_element';
  if (diagram === 'mohr_circle') return 'mohr_circle';
  if (diagram === 'strain_rosette') {
    if (k.includes('m13_05') || k.includes('m13_06') || k.includes('m13_07')) return 'strain_rosette_arms';
    return 'strain_mohr';
  }

  if (diagram === 'pressure_vessel') {
    if (elementModel(k) === 'spherical_vessel') return 'spherical_vessel';
    if (k.includes('m14_03')) return 'helical_weld';
    if (k.includes('m14_04') || k.includes('m14_05')) return 'tank_strain_gage';
    return 'cylindrical_vessel';
  }

  if (diagram === 'combined_3d') {
    if (k.includes('m15_02')) return 'combined_t_beam';
    if (k.includes('m15_03')) return 'combined_rect_tube';
    if (k.includes('m15_04') || k.includes('m15_05')) return 'combined_w_beam';
    if (k.includes('m15_06')) return 'combined_periscope';
    return 'combined_cyl_shaft';
  }

  return 'axial_basic';
}
