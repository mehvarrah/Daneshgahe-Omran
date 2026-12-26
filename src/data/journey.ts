export type Goal = 'exam' | 'engineer' | 'graduate';
export type Pair = [fa: string, en: string];
export type Stage = { title: Pair; ids: string[] };

export const goals: Record<Goal, { title: Pair; description: Pair }> = {
  exam: {
    title: ['کنکور ارشد عمران', 'Master’s entrance exam'],
    description: [
      'مسیر درس‌به‌درس + تمام ۱۵۶۰ سؤال واقعی دفترچه‌های کنکور ۱۳۹۴–۱۴۰۵ با پاسخ تشریحی، شکل رسمی و پیوند به دروس دانشگاه',
      'Guided subjects + all 1,560 official 1394–1405 Code 1264 exam questions with step-by-step solutions, figures & lesson links',
    ],
  },
  engineer: {
    title: ['از صفر تا مهندسی عمران', 'Civil engineering from scratch'],
    description: ['از شناخت نیروها تا اجرا و تحویل پروژه', 'From forces and drawings to construction and handover'],
  },
  graduate: {
    title: ['مطالعهٔ ارشد عمران', 'Graduate civil engineering'],
    description: ['تحلیل عددی، مدل‌سازی و پروژهٔ تخصصی', 'Numerical analysis, modeling and specialist projects'],
  },
};

const stage = (fa: string, en: string, ...ids: string[]): Stage => ({ title: [fa, en], ids });
const start = stage('اولین روز کارگاه', 'First day on site', 'volume', 'moment', 'stress');
const math = stage('زبان ریاضی', 'Math foundations', 'f12_a1', 'f12_a2', 'f12_a3', 'f12_a4');
const calculus = stage('حسابان و معادلات', 'Calculus & equations', 'f12_b1', 'f12_b2', 'f12_b5', 'f12_c2', 'f12_e1', 'f12_e2');
const statics = stage('ردیابی نیروها', 'Following the forces', 'f1_statics_basics', 'f1_vectors', 'f1_moments', 'f1_equilibrium', 'f1_trusses', 'f1_inertia');
const mechanics = stage('مقاومت مصالح', 'Mechanics of materials', 'strain', 'axial', 'torsion', 'bending');
const structures = stage('از تیر تا قاب', 'Beams to frames', 'f2_prereq_review', 'f2_det_beams_nvm', 'f2_truss_analysis', 'f2_frame_analysis', 'f2_energy_methods');
const english = stage('زبان تخصصی عمران', 'Engineering English', 'loads', 'materials', 'site');
const soil = stage('زیرِ ساختمان', 'Below ground', 'f3_phase', 'f3_classification', 'f3_permeability', 'f3_effective_stress', 'f3_consolidation', 'f3_shear_strength');
const foundation = stage('از خاک تا پی', 'Soil to foundation', 'f3_site_investigation', 'f3_lateral_pressure', 'f3_bearing', 'f3_deep_fdn', 'f3_slope_stability');
const water = stage('از قطره تا کانال', 'Flow & channels', 'f8_water_zero', 'f8_fluids', 'f8_hydraulics', 'f8_open_channel', 'f8_structures', 'f8_hydrology');
const concrete = stage('طراحی بتن‌آرمه', 'Reinforced concrete', 'f5_cement_agg', 'f5_mix_design', 'f5_rc_behavior', 'f5_beam_design', 'f5_shear_torsion', 'f5_col_design');
const steel = stage('برپایی اسکلت فولادی', 'Steel frame', 'f6_properties', 'f6_tension', 'f6_compression', 'f6_beams', 'f6_bolted', 'f6_welded');
const road = stage('راه و روسازی', 'Roads & pavement', 'f4_geometric', 'f4_curves', 'f4_sight', 'f4_flex_pave', 'f4_rigid_pave');
const dynamics = stage('سازه در زلزله', 'Seismic response', 'f7_seismology', 'f7_dynamics', 'f7_mdof', 'f7_spectrum', 'f7_modal_spec');
const advanced = stage('تحلیل پیشرفته', 'Advanced analysis', 'f2_matrix', 'f2_stiffness', 'f2_stability_buckling', 'f2_fem_basics', 'f2_nonlinear_analysis');

const konkoorStages: Stage[] = [
  stage('آزمون کنکور ۱۴۰۵ (کد 132A)', 'Konkoor 1405 (132A)', 'k1405_english', 'k1405_math', 'k1405_solids', 'k1405_geotech', 'k1405_fluids', 'k1405_design'),
  stage('آزمون کنکور ۱۴۰۴ (کد 332C)', 'Konkoor 1404 (332C)', 'k1404_english', 'k1404_math', 'k1404_solids', 'k1404_geotech', 'k1404_fluids', 'k1404_design'),
  stage('آزمون کنکور ۱۴۰۳ (کد 165C)', 'Konkoor 1403 (165C)', 'k1403_english', 'k1403_math', 'k1403_solids', 'k1403_geotech', 'k1403_fluids', 'k1403_design'),
  stage('آزمون کنکور ۱۴۰۲ (کد 935D)', 'Konkoor 1402 (935D)', 'k1402_english', 'k1402_math', 'k1402_solids', 'k1402_geotech', 'k1402_fluids', 'k1402_design'),
  stage('آزمون کنکور ۱۴۰۱ (کد 665C)', 'Konkoor 1401 (665C)', 'k1401_english', 'k1401_math', 'k1401_solids', 'k1401_geotech', 'k1401_fluids', 'k1401_design'),
  stage('آزمون کنکور ۱۴۰۰ (کد 834C)', 'Konkoor 1400 (834C)', 'k1400_english', 'k1400_math', 'k1400_solids', 'k1400_geotech', 'k1400_fluids', 'k1400_design'),
  stage('آزمون کنکور ۱۳۹۹ (کد 533B)', 'Konkoor 1399 (533B)', 'k1399_english', 'k1399_math', 'k1399_solids', 'k1399_geotech', 'k1399_fluids', 'k1399_design'),
  stage('آزمون کنکور ۱۳۹۸ (کد 933C)', 'Konkoor 1398 (933C)', 'k1398_english', 'k1398_math', 'k1398_solids', 'k1398_geotech', 'k1398_fluids', 'k1398_design'),
  stage('آزمون کنکور ۱۳۹۷ (کد 332B)', 'Konkoor 1397 (332B)', 'k1397_english', 'k1397_math', 'k1397_solids', 'k1397_geotech', 'k1397_fluids', 'k1397_design'),
  stage('آزمون کنکور ۱۳۹۶ (کد 320C)', 'Konkoor 1396 (320C)', 'k1396_english', 'k1396_math', 'k1396_solids', 'k1396_geotech', 'k1396_fluids', 'k1396_design'),
  stage('آزمون کنکور ۱۳۹۵ (کد 322A)', 'Konkoor 1395 (322A)', 'k1395_english', 'k1395_math', 'k1395_solids', 'k1395_geotech', 'k1395_fluids', 'k1395_design'),
  stage('آزمون کنکور ۱۳۹۴ (کد 209C)', 'Konkoor 1394 (209C)', 'k1394_english', 'k1394_math', 'k1394_solids', 'k1394_geotech', 'k1394_fluids', 'k1394_design'),
];

export const specialties = {
  structures: ['سازه و زلزله', 'Structures & earthquakes'],
  soil: ['ژئوتکنیک', 'Geotechnics'],
  water: ['آب و محیط زیست', 'Water & environment'],
  transport: ['راه و حمل‌ونقل', 'Transportation'],
  management: ['مدیریت ساخت', 'Construction management'],
};
export type Specialty = keyof typeof specialties;
const graduateCore = [start, math, calculus, statics, mechanics, structures, english,
    stage('جبر خطی و مدل‌سازی', 'Linear algebra', 'f12_d1', 'f12_d2', 'f12_d4', 'f12_d6', 'f12_e4'),
    stage('روش‌های عددی', 'Numerical methods', 'f12_g1', 'f12_g2', 'f12_g4', 'f12_g5', 'f12_k4'),
    stage('تحقیق و اعتبارسنجی', 'Research & validation', 'f12_h1', 'f12_h3', 'f12_h4', 'f12_h6', 'f12_j4'),
];
const branches: Record<Specialty, Stage[]> = {
  soil: [soil, foundation,
    stage('خاک در عمل', 'Ground engineering', 'f3_compaction', 'f3_excavation', 'f3_seismic_liquefaction', 'f3_software_capstone')],
  water: [water,
    stage('رودخانه و مدیریت منابع', 'River & water resources', 'f8_sediment_river', 'f8_groundwater_iwrm', 'flow'),
    stage('پروژهٔ محیط زیست', 'Environmental project', 'f8_water_treat', 'f8_ww_treat', 'f8_env_eco', 'f8_software_capstone')],
  transport: [road,
    stage('ترافیک و ایمنی', 'Traffic & safety', 'f4_traffic', 'f4_capacity', 'f4_signals', 'f4_planning', 'f4_safety'),
    stage('پروژهٔ حمل‌ونقل', 'Transport project', 'f4_transit_brt', 'f4_railway_eng', 'f4_its_smart', 'f4_econ_cba', 'f4_capstone_labs')],
  management: [
    stage('متره و هزینه', 'Quantities & cost', 'f10_pm', 'f10_takeoff', 'f10_cost', 'f10_value_lcca'),
    stage('قرارداد و ریسک', 'Contracts & risk', 'f10_tender_delivery', 'f10_fidic_claims', 'f10_risk_mgmt'),
    stage('کنترل و تحویل', 'Control & handover', 'f10_planning', 'f10_scheduling_baseline', 'f10_control', 'f10_bim_4d5d', 'f10_handover_dl')],
  structures: [
    advanced, dynamics,
    stage('تحلیل لرزه‌ای و بهسازی', 'Seismic analysis & retrofit', 'f2_structural_dynamics', 'f2_seismic_analysis', 'f7_isolators', 'f7_retrofit', 'f5_assessment_retrofit_capstone'),
    stage('پروژه و ارزیابی مدل', 'Capstone & model checks', 'f2_software_workflows', 'f2_capstone_projects', 'f12_k5', 'f6_capstone_projects')],
};

export function stagesFor(goal: Goal, specialty: Specialty = 'structures'): Stage[] {
  return goal === 'graduate' ? [...graduateCore, ...branches[specialty]] : paths[goal];
}

export const paths: Record<Goal, Stage[]> = {
  exam: [start, math, calculus, english, statics, mechanics, structures,
    stage('روش‌های تحلیل', 'Analysis methods', 'f2_det_indet', 'f2_force_method', 'f2_disp_method', 'f2_moment_dist', 'f2_influence_lines'),
    soil, foundation, water, concrete, steel, road,
    stage('جمع‌بندی محاسبات', 'Mixed calculations', 'reaction', 'pressure', 'flow'),
    ...konkoorStages],
  engineer: [start, math, statics, mechanics, structures,
    stage('برداشت زمین', 'Site survey', 'f9_basics', 'f9_leveling', 'f9_traversing', 'f9_volumes'),
    soil, foundation, concrete, steel, dynamics, water, road,
    stage('کارگاه و برآورد', 'Site & cost', 'f10_hse', 'f10_blueprints', 'f10_takeoff', 'f10_unit_rate', 'f10_planning', 'f10_qc'),
    stage('پروژهٔ پل', 'Bridge project', 'f11_bridges', 'f11_bridge_design', 'reaction', 'f10_execution_methods', 'f10_commissioning', 'f10_handover_dl')],
  graduate: [...graduateCore, ...branches.structures],
};
