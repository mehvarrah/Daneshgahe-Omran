/**
 * Canonical calculator, virtual lab mode, animation scene, and assignment tab identifiers.
 * Zero runtime dependencies — shared cleanly across data registries, pure solvers, and UI.
 */

export type CalculatorId =
  | 'axial_stress'
  | 'strain'
  | 'axial_deform'
  | 'torsion_angle'
  | 'torsion_shear'
  | 'section_inertia'
  | 'bending_stress'
  | 'transverse_shear'
  | 'beam_reactions'
  | 'beam_deflection'
  | 'stress_transform'
  | 'pressure_vessel'
  | 'combined_load'
  | 'factor_safety'
  | 'column_buckling'
  | 'frame_2d'
  | 'chopra_dynamics'
  | 'statics_lab'
  | 'structural_lab'
  | 'geotech_lab'
  | 'highway_lab'
  | 'concrete_lab'
  | 'steel_lab'
  | 'seismic_lab'
  | 'water_env_lab'
  | 'surveying_lab'
  | 'construction_lab'
  | 'special_structures_lab';

export type AnimationSceneId = 'tension_comp' | 'cantilever' | 'cross_section' | 'material_lab';

export type AssignmentTab = 'calendar' | 'exercises' | 'checkpoints' | 'finalexam' | 'solved';

export type StaticsModeId =
  | 'resultant'
  | 'moment_couple'
  | 'rigid_eq'
  | 'friction'
  | 'moment_3d'
  | 'composite_inertia'
  | 'truss_determinacy'
  | 'belt_friction'
  | 'virtual_work';

export type StructuralLabModeId = 'slope_deflection' | 'moment_dist' | 'influence_line';

export type GeotechModeId =
  | 'phase_uscs'
  | 'effective_stress'
  | 'consolidation'
  | 'lateral_earth'
  | 'bearing_capacity';

export type HighwayModeId =
  | 'horizontal_curve'
  | 'vertical_sight'
  | 'pavement_sn'
  | 'traffic_flow'
  | 'earthwork_drainage'
  | 'materials_lab'
  | 'planning_demand'
  | 'safety_audit'
  | 'drainage_culvert'
  | 'construction_maintenance'
  | 'transit_rail_its'
  | 'econ_env_resilience';

export type ConcreteModeId =
  | 'mix_design'
  | 'rc_beam_flexure'
  | 'rc_beam_shear'
  | 'rc_column_pm'
  | 'rc_anchorage_service';

export type SteelModeId =
  | 'tension_member'
  | 'compression_member'
  | 'beam_ltb'
  | 'bolted_weld'
  | 'composite_plate';

export type SeismicModeId =
  | 'sdof_vibration'
  | 'mdof_modal'
  | 'equiv_static'
  | 'ductility_torsion'
  | 'base_isolation_damping';

export type WaterEnvModeId =
  | 'pipe_hydraulics'
  | 'open_channel'
  | 'hydrology_structures'
  | 'water_treatment'
  | 'wastewater_bod'
  | 'gvf_specific_energy'
  | 'hardy_cross_network';

export type SurveyingModeId =
  | 'diff_leveling'
  | 'traverse_coords'
  | 'route_curves'
  | 'earthwork_volume'
  | 'gnss_photogram';

export type ConstructionModeId =
  | 'cpm_pert'
  | 'earned_value'
  | 'takeoff_concrete'
  | 'equipment_prod'
  | 'safety_qc';

export type SpecialStructuresModeId =
  | 'bridge_girder'
  | 'tunnel_rock_support'
  | 'tall_building_wind'
  | 'offshore_coastal'
  | 'shell_cable_spatial';
