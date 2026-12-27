/**
 * Standard 16-Section Academic Lesson Contract (Specification Section 5)
 * Used across Faculties 1–11 cleanly without duplicating UI renderers.
 */

export type LessonDiagramType =
  | 'statics_fbd_intro'
  | 'vector_parallelogram'
  | 'equilibrium_beam_fbd'
  | 'moment_varignon_couple'
  | 'truss_joint_section'
  | 'frame_two_force_member'
  | 'friction_incline_wedge'
  | 'statics_centroid_distributed'
  | 'statics_moment_inertia'
  | 'statics_virtual_work'
  | 'statics_load_path'
  | 'struct_determinacy'
  | 'struct_load_path'
  | 'struct_supports_dof'
  | 'struct_prereq_fbd_chain'
  | 'struct_det_beam_nvm'
  | 'struct_truss_joints_sections'
  | 'struct_det_frame_arch'
  | 'struct_force_method'
  | 'struct_disp_method'
  | 'struct_slope_deflection'
  | 'struct_moment_dist'
  | 'struct_frame_sway_compare'
  | 'struct_influence_line'
  | 'struct_energy_virtual_work'
  | 'struct_castigliano_potential'
  | 'struct_matrix_assembly'
  | 'struct_stiffness_conditioning'
  | 'struct_3d_space'
  | 'struct_moving_envelope'
  | 'struct_arch_cable_tall'
  | 'struct_buckling_pdelta'
  | 'struct_nonlinear_pushover'
  | 'struct_dynamics_sdof_mdof'
  | 'struct_seismic_spectrum_th'
  | 'struct_fem_mesh_conv'
  | 'struct_software_workflow'
  | 'struct_capstone_audit'
  | 'geo_phase_block'
  | 'geo_classification_chart'
  | 'geo_seepage_flownet'
  | 'geo_effective_stress'
  | 'geo_consolidation'
  | 'geo_lateral_pressure'
  | 'geo_bearing_failure'
  | 'geo_deep_piles'
  | 'geo_slope_stability'
  | 'geo_seismic_liquefaction'
  | 'geo_software_capstone'
  | 'hwy_functional_crosssection'
  | 'hwy_horizontal_curve'
  | 'hwy_vertical_sight'
  | 'hwy_pavement_layers'
  | 'hwy_traffic_greenshields'
  | 'hwy_drainage_ditch'
  | 'hwy_culvert_subsurface'
  | 'hwy_earthwork_masshaul'
  | 'hwy_maintenance_pci'
  | 'hwy_construction_fleet'
  | 'hwy_transit_brt'
  | 'hwy_railway_track'
  | 'hwy_its_v2x'
  | 'hwy_transport_cba'
  | 'hwy_noise_emissions'
  | 'hwy_green_resilience'
  | 'hwy_bim_workflow'
  | 'hwy_capstone_cycle'
  | 'hwy_intersection_interchange'
  | 'hwy_signal_queue'
  | 'hwy_rigid_slab'
  | 'hwy_pavement_distress'
  | 'hwy_cbr_gradation'
  | 'hwy_marshall_volumetrics'
  | 'hwy_four_step_planning'
  | 'hwy_user_equilibrium'
  | 'hwy_safety_eb_clearzone'
  | 'hwy_roadside_workzone'
  | 'conc_mix_volumes'
  | 'conc_cement_kiln_hydration'
  | 'conc_agg_gradation_ssd'
  | 'conc_water_quality'
  | 'conc_admixtures_scm'
  | 'conc_mix_flowchart'
  | 'conc_fresh_slump_bleed'
  | 'conc_microstructure_itz'
  | 'conc_hardened_stress_strain'
  | 'conc_lab_compression_ndt'
  | 'conc_batching_weather'
  | 'conc_vibration_curing'
  | 'conc_qc_control_chart'
  | 'conc_durability_tuutti'
  | 'conc_crack_pathology_atlas'
  | 'conc_scc_hpc_frc'
  | 'conc_special_mass_carbon'
  | 'conc_beam_flexure'
  | 'conc_shear_truss'
  | 'conc_column_pm'
  | 'conc_slab_two_way'
  | 'conc_footing_shear'
  | 'conc_anchorage_lap'
  | 'conc_rc_cracking_phi'
  | 'conc_serviceability_deflection'
  | 'conc_seismic_smf_wall'
  | 'conc_corbel_precast_stm'
  | 'conc_prestress_tendon'
  | 'conc_nonlinear_pushover'
  | 'conc_frp_retrofit_capstone'
  | 'steel_stress_curve'
  | 'steel_frame_anatomy_loadpath'
  | 'steel_temp_charpy_curve'
  | 'steel_section_plastic_compactness'
  | 'steel_lrfd_asd_reliability'
  | 'steel_tension_block'
  | 'steel_column_buckling'
  | 'steel_beam_ltb'
  | 'steel_beam_column_pm'
  | 'steel_plate_girder'
  | 'steel_bolted_conn'
  | 'steel_welded_conn'
  | 'steel_moment_panel_zone'
  | 'steel_frame_bracing'
  | 'steel_seismic_hysteresis_bracing'
  | 'steel_industrial_shed_girder'
  | 'steel_fabrication_durability'
  | 'steel_advanced_nonlinear_fem'
  | 'steel_software_workflow'
  | 'steel_capstone_synthesis'
  | 'seis_fault_waves'
  | 'seis_sdof_resonance'
  | 'seis_mdof_modes'
  | 'seis_design_spectrum'
  | 'seis_ductility_pushover'
  | 'seis_torsion_plan'
  | 'seis_base_isolation'
  | 'seis_capacity_design'
  | 'water_pipe_egl'
  | 'water_open_channel'
  | 'water_hydraulic_jump'
  | 'water_treatment_basin'
  | 'water_do_sag'
  | 'water_cycle_balance'
  | 'water_gvf_profile'
  | 'water_scs_hydrograph'
  | 'water_groundwater_well'
  | 'water_sewer_profile'
  | 'water_hardy_cross'
  | 'water_fm_ch01_continuum'
  | 'water_fm_ch02_viscosity'
  | 'water_fm_ch03_hydrostatics'
  | 'water_fm_ch04_kinematics'
  | 'surv_leveling_loop'
  | 'surv_traverse_compass'
  | 'surv_curve_layout'
  | 'surv_earthwork_prism'
  | 'surv_photogram_gnss'
  | 'const_cpm_network'
  | 'const_evm_scurve'
  | 'const_takeoff_frame'
  | 'const_fleet_cycle'
  | 'const_qc_hse_bell'
  | 'spec_bridge_hl93'
  | 'spec_tunnel_qsys'
  | 'spec_tall_wind'
  | 'spec_offshore_wave'
  | 'spec_shell_cable'
  | 'math_a_algebra_log'
  | 'math_a_trig_vectors'
  | 'math_a_functions_units'
  | 'math_b_limit_deriv'
  | 'math_b_extrema_beam'
  | 'math_b_integral_dam'
  | 'math_c_polar_surface'
  | 'math_c_gradient_seepage'
  | 'math_c_multiple_flux'
  | 'math_d_matrix_system'
  | 'math_d_rank_nullspace'
  | 'math_d_eigen_modes'
  | 'math_d_lu_least_squares'
  | 'math_e_slope_field'
  | 'math_e_damping_regimes'
  | 'math_e_bvp_laplace'
  | 'math_f_complex_phasor'
  | 'math_f_fourier_spectrum'
  | 'math_f_pde_civil'
  | 'math_g_error_conditioning'
  | 'math_g_root_quadrature'
  | 'math_g_ode_fdm'
  | 'math_j_algorithm_tools'
  | 'math_j_scientific_stack'
  | 'math_h_distributions'
  | 'math_h_ci_regression'
  | 'math_h_reliability_mc'
  | 'math_i_lp_feasible'
  | 'math_i_grad_kkt'
  | 'math_k_tensor_variational'
  | 'math_k_fem_buckingham';

import type {
  ConcreteModeId,
  ConstructionModeId,
  HighwayModeId,
  SeismicModeId,
  SpecialStructuresModeId,
  StaticsModeId,
  SteelModeId,
  SurveyingModeId,
  WaterEnvModeId,
} from '../contracts/calculator_modes';

export interface LessonDefinitionItem {
  termFa: string;
  termEn: string;
  defFa: string;
  defEn: string;
}

export interface LessonFormulaItem {
  nameFa: string;
  nameEn: string;
  latex: string;
  symbolsFa: string;
  symbolsEn: string;
}

export interface LessonUnitItem {
  quantityFa: string;
  quantityEn: string;
  siUnit: string;
  noteFa: string;
  noteEn: string;
}

export interface LessonWorkedStep {
  fa: string;
  en: string;
  latex?: string;
}

export interface LessonExerciseItem {
  id: string;
  questionFa: string;
  questionEn: string;
  solutionFa: string;
  solutionEn: string;
  solutionLatex?: string;
}

export interface LessonVisualFigure {
  src: string;
  titleFa: string;
  titleEn: string;
  captionFa: string;
  captionEn: string;
  kind?: 'field_photo' | 'cross_section' | 'lab_setup';
}

export interface AcademicBibliographyEntry {
  id: string;
  title: string;
  authorsOrOrg: string;
  publisher: string;
  year: string;
  edition: string;
  isbnOrDoi: string;
  language: 'EN' | 'FA' | 'EN/FA';
  level: 'Introductory' | 'Undergraduate' | 'Graduate / Code' | 'Reference Portal';
  topicsFa: string;
  topicsEn: string;
  sourceType: 'Textbook' | 'Design Code / Manual' | 'Official Agency Portal' | 'Open Courseware';
  accessType: 'Commercial Print/eBook' | 'Official Free / Open Access' | 'Subscription / Standards Body';
  officialUrl: string;
  verifiedDate: string;
}

export interface ReadinessCheckItem {
  id: string;
  qFa: string;
  qEn: string;
  optionsFa: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationFa: string;
  explanationEn: string;
}

export interface BeginnerOrientation11 {
  whatAndWhyFa: string;
  whatAndWhyEn: string;
  whatEngineerDoesFa: string;
  whatEngineerDoesEn: string;
  humanProblemSolvedFa: string;
  humanProblemSolvedEn: string;
  realProjectAppsFa: string[];
  realProjectAppsEn: string[];
  everydayExamplesFa: string[];
  everydayExamplesEn: string[];
  foundationalTerms: LessonDefinitionItem[];
  mathPhysicsPrereqsFa: string[];
  mathPhysicsPrereqsEn: string[];
  civilBranchesConnectionFa: string;
  civilBranchesConnectionEn: string;
  toolsAndSoftwareFa: string[];
  toolsAndSoftwareEn: string[];
  lessonRoadmapFa: string[];
  lessonRoadmapEn: string[];
  readinessQuestions: ReadinessCheckItem[];
}

export interface FormulaDeepDetail {
  formulaIndex: number;
  derivationFa: string;
  derivationEn: string;
  assumptionsFa: string[];
  assumptionsEn: string[];
  limitationsFa: string[];
  limitationsEn: string[];
  standardBasis: string;
}

export interface LeveledWorkedExample {
  level: 'basic' | 'intermediate' | 'advanced';
  levelFa: string;
  levelEn: string;
  standardBasisFa: string;
  standardBasisEn: string;
  titleFa: string;
  titleEn: string;
  givenFa: string;
  givenEn: string;
  assumptionsFa: string[];
  assumptionsEn: string[];
  steps: LessonWorkedStep[];
  answerFa: string;
  answerEn: string;
}

export interface EngineeringCaseStudy {
  id: string;
  titleFa: string;
  titleEn: string;
  contextFa: string;
  contextEn: string;
  isHypothetical: boolean;
  standardBasis: string;
  problemFa: string;
  problemEn: string;
  solutionSummaryFa: string;
  solutionSummaryEn: string;
  lessonsLearnedFa: string[];
  lessonsLearnedEn: string[];
}

export interface TieredPracticeItem {
  id: string;
  category: 'conceptual' | 'numerical' | 'combined' | 'quiz';
  categoryFa: string;
  categoryEn: string;
  questionFa: string;
  questionEn: string;
  optionsFa?: string[];
  optionsEn?: string[];
  correctIndex?: number;
  solutionFa: string;
  solutionEn: string;
  solutionLatex?: string;
}

export interface BeforeYouStartPrereq {
  id: string;
  conceptFa: string;
  conceptEn: string;
  quickCheckFa: string;
  quickCheckEn: string;
  remedialTitleFa: string;
  remedialTitleEn: string;
  remedialBodyFa: string;
  remedialBodyEn: string;
  remedialLatex?: string;
}

export interface InteractiveMisconceptionRule {
  matchValue?: number;
  matchRange?: [number, number];
  matchOptionIndex?: number;
  feedbackFa: string;
  feedbackEn: string;
}

export interface InteractiveWalkthroughStep {
  id: string;
  promptFa: string;
  promptEn: string;
  inputType: 'number' | 'choice';
  unit?: string;
  expectedNumber?: number;
  tolerance?: number;
  optionsFa?: string[];
  optionsEn?: string[];
  correctIndex?: number;
  hintFa: string;
  hintEn: string;
  simplerExampleFa: string;
  simplerExampleEn: string;
  deeperNoteFa: string;
  deeperNoteEn: string;
  remedialNoteFa: string;
  remedialNoteEn: string;
  misconceptions: InteractiveMisconceptionRule[];
  solutionFa: string;
  solutionEn: string;
  solutionLatex?: string;
}

export interface InteractiveWalkthroughProblem {
  id: string;
  level: 'basic' | 'intermediate' | 'advanced';
  titleFa: string;
  titleEn: string;
  contextFa: string;
  contextEn: string;
  steps: InteractiveWalkthroughStep[];
}

export interface AcademicModuleMetadata {
  lastReviewedDate: string;
  standardDisclaimerFa: string;
  standardDisclaimerEn: string;
  beginnerOrientation?: BeginnerOrientation11;
  beforeYouStartPrereqs?: BeforeYouStartPrereq[];
  interactiveSandboxType?:
    | 'support_dof_load'
    | 'determinate_beams_trusses'
    | 'indeterminate_classical'
    | 'energy_methods_lab'
    | 'matrix_stiffness_lab'
    | 'moving_special_lab'
    | 'stability_nonlinear_lab'
    | 'dynamics_seismic_lab'
    | 'fem_software_lab'
    | 'capstone_projects_lab'
    | 'steel_materials_intro_lab'
    | 'steel_sections_design_lab'
    | 'steel_members_design_lab'
    | 'steel_connections_design_lab'
    | 'steel_seismic_frames_lab'
    | 'steel_industrial_structures_lab'
    | 'steel_fabrication_durability_lab'
    | 'steel_advanced_analysis_lab'
    | 'steel_software_workflow_lab'
    | 'steel_capstone_projects_lab'
    | 'concrete_materials_lab'
    | 'concrete_mix_fresh_lab'
    | 'concrete_hardened_lab'
    | 'concrete_execution_qc_lab'
    | 'concrete_durability_special_lab'
    | 'concrete_rc_members_lab'
    | 'concrete_rc_advanced_lab'
    | 'concrete_advanced_studio'
    | 'math_calculus_lab'
    | 'math_linalg_lab'
    | 'math_ode_fourier_lab'
    | 'math_numerical_lab'
    | 'math_stats_lab'
    | 'math_optimization_lab'
    | 'special_bridge_lab'
    | 'special_bridge_design_lab'
    | 'special_tunnel_q_lab'
    | 'special_underground_station_lab'
    | 'special_tall_wind_lab'
    | 'special_crane_runway_lab'
    | 'special_offshore_morison_lab'
    | 'special_coastal_shoreline_lab'
    | 'special_shell_cable_lab'
    | 'math_civil_modeling_lab'
    | 'construction_foundations_lab'
    | 'construction_takeoff_lab'
    | 'construction_estimating_lab'
    | 'construction_pricelist_lab'
    | 'construction_escalation_lab'
    | 'construction_billing_lab'
    | 'construction_contracts_lab'
    | 'construction_planning_control_lab'
    | 'construction_site_execution_lab'
    | 'construction_cost_risk_safety_lab'
    | 'construction_bim_info_lab'
    | 'water_hydraulics_lab'
    | 'water_open_channel_lab'
    | 'water_hydrology_lab'
    | 'water_treatment_lab'
    | 'water_env_sim_lab';
  interactiveSandboxDefaultTab?:
    | 'beam_nvm'
    | 'truss_2d'
    | 'frame_arch'
    | 'force_method'
    | 'slope_deflection_sway'
    | 'hardy_cross_table'
    | 'unit_load_beam_frame'
    | 'truss_unit_load_least_work'
    | 'potential_energy_spring_beam'
    | 'element_transform'
    | 'global_assembly_solve'
    | 'conditioning_ill_diag'
    | 'moving_load_il'
    | 'truss_bridge_il'
    | 'arch_cable_3d'
    | 'buckling_euler'
    | 'p_delta_frame'
    | 'nonlinear_pushover'
    | 'sdof_freq_damping'
    | 'mdof_modal_rayleigh'
    | 'spectrum_newmark'
    | 'fem_bar_shapes'
    | 'fem_beam_convergence'
    | 'software_workflow_audit'
    | 'hand_vs_matrix_audit'
    | 'eleven_capstones_studio'
    | 'qa_report_builder'
    | 'stress_strain_grades'
    | 'temp_weldability'
    | 'frame_anatomy_lifecycle'
    | 'section_geometry'
    | 'compactness_classifier'
    | 'lrfd_asd_philosophy'
    | 'tension_net_block'
    | 'column_buckling_modes'
    | 'beam_ltb_shear'
    | 'beam_column_pm'
    | 'bolt_group_shear'
    | 'weld_throat_eccentric'
    | 'beam_col_panel_zone'
    | 'base_plate_details'
    | 'mrf_cbf_ebf_compare'
    | 'cyclic_hysteresis'
    | 'ebf_link_scwb'
    | 'stability_bracing_torsion'
    | 'plate_girder_tfa'
    | 'shed_snow_wind_purlin'
    | 'crane_runway_girder'
    | 'special_cfs_bridge'
    | 'erection_stability'
    | 'corrosion_decay'
    | 'fatigue_sn'
    | 'fire_ndt'
    | 'pdelta_imperfection'
    | 'plastic_pushover'
    | 'connection_fem'
    | 'analysis_hierarchy'
    | 'hand_vs_software'
    | 'global_model_audit'
    | 'software_ecosystem'
    | 'qa_checklist_report'
    | 'fourteen_capstones'
    | 'integrated_frame_shed'
    | 'triple_verification'
    | 'capstone_report_rubric'
    | 'gradation'
    | 'sg_moisture'
    | 'bogue_hydration'
    | 'mix_design_aci211'
    | 'slump_workability'
    | 'admixture_scm'
    | 'compression_c39'
    | 'stress_strain'
    | 'creep_ndt'
    | 'weather_evap'
    | 'curing_maturity'
    | 'qc_aci214'
    | 'durability_service_life'
    | 'scc_flow_lab9'
    | 'special_carbon_mass'
    | 'rc_flexure_lab11'
    | 'rc_shear_torsion_lab12'
    | 'rc_column_pm_lab13'
    | 'rc_slab_punching_lab14'
    | 'rc_anchorage_lab15'
    | 'rc_serviceability_lab16'
    | 'rc_footing_lab17'
    | 'rc_smf_joint_lab18'
    | 'rc_wall_boundary_lab18'
    | 'rc_corbel_precast_lab18'
    | 'rc_prestress_bridge_lab19'
    | 'rc_nonlinear_pushover'
    | 'rc_retrofit_frp_jacketing'
    | 'rc_software_audit'
    | 'rc_capstone_projects'
    | 'deriv_lab'
    | 'integral_lab'
    | 'multivar_lab'
    | 'matrix_transform_lab'
    | 'eigen_modal_lab'
    | 'ode_slope_lab'
    | 'vibration_ode_lab'
    | 'fourier_lab'
    | 'ode_numeric_lab'
    | 'numeric_error_lab'
    | 'stats_dist_lab'
    | 'montecarlo_lab'
    | 'regression_lab'
    | 'gd_contour_lab'
    | 'lp_simplex_lab'
    | 'beam_modeling'
    | 'channel_modeling'
    | 'consolidation_modeling'
    | 'lifecycle_actors'
    | 'wbs_raci_studio'
    | 'site_docs_typology'
    | 'blueprint_grid'
    | 'concrete_bbs_qto'
    | 'steel_arch_deductions'
    | 'infra_mep_qto'
    | 'aace_classes'
    | 'unit_rate_96'
    | 'overhead_cap'
    | 'sensitivity_tornado'
    | 'pl_explorer_1404'
    | 'pl_workshop2_boq'
    | 'pl_mismatch_audit'
    | 'pl_version_diff'
    | 'esc_rules_scope'
    | 'esc_workshop4_sheet'
    | 'esc_audit_traps'
    | 'esc_provisional_final'
    | 'bill_ipc_audit'
    | 'bill_workshop5_sheet'
    | 'bill_materials_retention'
    | 'bill_error_hunt'
    | 'con_delivery_tender'
    | 'con_4311_epc'
    | 'con_fidic_notices'
    | 'con_workshop8_claims'
    | 'plan_cpm_pert'
    | 'plan_baseline_level'
    | 'plan_workshop6_evm'
    | 'plan_audit_traps'
    | 'site_layout_fleet'
    | 'site_methods_pub55'
    | 'site_workshop9_lean'
    | 'site_commissioning_handover'
    | 'cost_cashflow_lcca'
    | 'risk_iso31000_mc'
    | 'quality_iso9001_aci214'
    | 'hse_code12_osha'
    | 'bim_cde_iso19650'
    | 'bim_clash_4d'
    | 'bim_5d_audit_ws10'
    | 'bim_tools_matrix'
    | 'water_pipe_network'
    | 'water_surge_hammer'
    | 'water_channel_gvf'
    | 'water_jump_basin'
    | 'water_hydro_scs'
    | 'water_well_aquifer'
    | 'water_clarifier_sor'
    | 'water_do_sag_curve'
    | 'water_sewer_code118';
  reviewStatus?: 'draft' | 'in_review' | 'published';
  version?: string;
  authorFa?: string;
  authorEn?: string;
  waterGroupId?: 'group_a' | 'group_b' | 'group_c' | 'group_d' | 'group_e' | 'group_f' | 'group_g' | 'msc';
  interactiveWalkthroughs?: InteractiveWalkthroughProblem[];
  physicalInterpretationFa?: string;
  physicalInterpretationEn?: string;
  methodComparisonFa?: string;
  methodComparisonEn?: string;
  formulaDetails?: FormulaDeepDetail[];
  tieredExamples?: LeveledWorkedExample[];
  caseStudies?: EngineeringCaseStudy[];
  tieredExercises?: TieredPracticeItem[];
  glossaryAdditions?: { termFa: string; termEn: string; symbol?: string; noteFa: string; noteEn: string }[];
  bibliographyIds?: string[];
  crossFacultyLinks?: {
    facultyId: string;
    lessonId: string;
    labelFa: string;
    labelEn: string;
    relationFa: string;
    relationEn: string;
    direction: 'prerequisite' | 'bidirectional' | 'application';
  }[];
  flashcards?: {
    id: string;
    category: 'conceptual' | 'formula' | 'definition' | 'comparison';
    frontFa: string;
    frontEn: string;
    backFa: string;
    backEn: string;
    latex?: string;
  }[];
  audioNarration?: {
    titleFa: string;
    titleEn: string;
    durationMin: number;
    scriptFa: string;
    audioUrl?: string;
  };
  chopraMeta?: {
    courseId: string;
    partId: 'part1_sdof' | 'part2_mdof' | 'part3_buildings' | 'appendices';
    chapterNumber: number | 'AppA' | 'AppB' | 'AppC';
    pages: string;
    chapterAppendix?: string;
    phaseStatus: 'structure_ready' | 'full_content';
    targetContentPhase: 3 | 4 | 5 | 6;
  };
  qualityRubric?: {
    depth25: number;
    fromZero20: number;
    examples15: number;
    practical15: number;
    refs10: number;
    practice10: number;
    ux5: number;
  };
}

export interface StandardUniversityLesson {
  subtopicId: string;
  facultyId: string;
  code: string;
  // 1. عنوان درس
  titleFa: string;
  titleEn: string;
  // 2. پیش‌نیازها
  prerequisitesFa: string[];
  prerequisitesEn: string[];
  // 3. اهداف یادگیری
  learningObjectivesFa: string[];
  learningObjectivesEn: string[];
  // 4. مقدمه و کاربرد مهندسی
  introductionFa: string;
  introductionEn: string;
  // 5. آموزش مفهومی
  conceptualExplanationFa: string[];
  conceptualExplanationEn: string[];
  // 6. تعاریف و اصطلاحات
  definitions: LessonDefinitionItem[];
  // 7. فرمول‌ها و تعریف نمادها
  formulas: LessonFormulaItem[];
  // 8. واحدهای اندازه‌گیری
  units: LessonUnitItem[];
  // 9. مثال حل‌شده مرحله‌به‌مرحله
  workedExample: {
    titleFa: string;
    titleEn: string;
    givenFa: string;
    givenEn: string;
    steps: LessonWorkedStep[];
    answerFa: string;
    answerEn: string;
  };
  // 10. شکل و نمودار آموزشی
  diagramType: LessonDiagramType;
  diagramCaptionFa: string;
  diagramCaptionEn: string;
  visualFigures?: LessonVisualFigure[];
  // 11. اشتباهات رایج
  commonMistakesFa: string[];
  commonMistakesEn: string[];
  // 12. نکات کاربردی
  practicalNotesFa: string[];
  practicalNotesEn: string[];
  // 13 & 14. تمرین‌های آموزشی + پاسخ تشریحی
  exercises: LessonExerciseItem[];
  // 15. خلاصه درس
  summaryFa: string;
  summaryEn: string;
  // 16. منابع معتبر
  references: string[];
  // اتصال اختیاری به ماشین‌حساب کانونیکال
  recommendedCalcId?: 'statics_lab' | 'structural_lab' | 'geotech_lab' | 'highway_lab' | 'concrete_lab' | 'steel_lab' | 'seismic_lab' | 'water_env_lab' | 'surveying_lab' | 'construction_lab' | 'special_structures_lab' | 'frame_2d' | 'stress_transform' | 'bending_stress';
  recommendedStaticsMode?: StaticsModeId;
  recommendedStructuralMode?: 'slope_deflection' | 'moment_dist' | 'influence_line';
  recommendedGeotechMode?: 'phase_uscs' | 'effective_stress' | 'consolidation' | 'lateral_earth' | 'bearing_capacity';
  recommendedHighwayMode?: HighwayModeId;
  recommendedConcreteMode?: ConcreteModeId;
  recommendedSteelMode?: SteelModeId;
  recommendedSeismicMode?: SeismicModeId;
  recommendedWaterMode?: WaterEnvModeId;
  recommendedSurveyingMode?: SurveyingModeId;
  recommendedConstructionMode?: ConstructionModeId;
  recommendedSpecialMode?: SpecialStructuresModeId;
  // افزونه استاندارد عمیق دانشگاهی (برای مراحل توسعه تخصصی)
  academicExt?: AcademicModuleMetadata;
}
