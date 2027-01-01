import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  FAC03_GEOTECH_INTRO_PODCAST,
  FAC03_GEOTECH_WATER_PODCAST,
  FAC04_HIGHWAY_INTRO_PODCAST,
  FAC06_STEEL_DESIGN_PODCAST,
  FAC06_STEEL_INTRO_PODCAST,
  FAC07_EARTHQUAKE_INTRO_PODCAST,
  FAC11_SPECIAL_INTRO_PODCAST,
  FAC12_MATH_INTRO_PODCAST,
  FAC02_STRUCTURAL_INTRO_PODCAST,
  FAC05_CONCRETE_INTRO_PODCAST,
  FAC08_WATER_INTRO_PODCAST,
  FAC09_SURVEYING_INTRO_PODCAST,
  FAC09_SURVEYING_LIDAR_PODCAST,
  FAC10_CONSTRUCTION_INTRO_PODCAST,
  FAC10_CONSTRUCTION_ROADMAP_PODCAST,
  FAC14_BASIC_SCIENCES_INTRO_PODCAST,
  FAC13_ENGLISH_INTRO_PODCAST,
  FAC13_ENGLISH_TERMS_PODCAST,
  FAC12_MATH_DERIVATIVE_PODCAST,
  FAC01_TRUSSES_PODCAST,
  FAC02_NVM_BEAMS_PODCAST,
  FAC03_GEOTECH_SHEAR_PODCAST,
  FAC04_FLEXIBLE_PAVEMENT_PODCAST,
  FAC05_RC_BEAM_FLEXURE_PODCAST,
  FAC12_MATH_DEFINITE_INTEGRAL_PODCAST,
  FAC01_BEAM_BENDING_PODCAST,
  FAC02_SLOPE_DEFLECTION_PODCAST,
  FAC06_STEEL_BUCKLING_PODCAST,
  FAC08_FLUID_BERNOULLI_PODCAST,
  FAC11_BRIDGES_PODCAST,
  FAC03_GEOTECH_BEARING_PODCAST,
  FAC04_GEOMETRIC_DESIGN_PODCAST,
  FAC05_RC_SHEAR_TORSION_PODCAST,
  FAC10_CPM_PERT_PODCAST,
  FAC09_LEVELING_PODCAST,
  FAC12_MATH_ODE_PODCAST,
  FAC01_EQUILIBRIUM_PODCAST,
  FAC02_INFLUENCE_LINES_PODCAST,
  FAC03_GEOTECH_CONSOLIDATION_PODCAST,
  FAC04_TRAFFIC_FLOW_PODCAST,
  FAC06_STEEL_TENSION_PODCAST,
  FAC08_HYDROLOGY_PODCAST,
  FAC05_RC_COLUMN_PM_PODCAST,
  FAC07_RESPONSE_SPECTRUM_PODCAST,
  FAC09_TRAVERSING_PODCAST,
  FAC10_EVM_CONTROL_PODCAST,
  FAC11_COASTAL_PODCAST,
  FAC14_PHYSICS_NEWTON_PODCAST,
  FAC01_STRESS_STRAIN_PODCAST,
  FAC02_MATRIX_ANALYSIS_PODCAST,
  FAC03_LATERAL_EARTH_PRESSURE_PODCAST,
  FAC05_RC_SLAB_PUNCHING_PODCAST,
  FAC06_STEEL_BEAM_LTB_PODCAST,
  FAC08_OPEN_CHANNEL_PODCAST,
  FAC04_RIGID_PAVEMENT_PODCAST,
  FAC11_TUNNELS_PODCAST,
  FAC09_GNSS_RTK_PODCAST,
  FAC12_MATH_ODE_SECOND_ORDER_PODCAST,
  FAC01_TORSION_PODCAST,
  FAC10_COST_CASHFLOW_PODCAST,
  FAC06_STEEL_CONNECTIONS_PODCAST,
  FAC03_SLOPE_STABILITY_PODCAST,
  FAC02_ENERGY_VIRTUAL_WORK_PODCAST,
  FAC07_DUCTILITY_R_PODCAST,
  FAC12_LINEAR_SYSTEMS_PODCAST,
  FAC08_PIPE_HYDRAULICS_PODCAST,
  FAC01_MOHR_CIRCLE_PODCAST,
  FAC05_RC_FOOTING_PODCAST,
  FAC05_PRESTRESSED_PODCAST,
  FAC10_CONTRACTS_4311_PODCAST,
  FAC01_BEAM_DEFLECTION_PODCAST,
  FAC02_MOMENT_DISTRIBUTION_PODCAST,
  FAC03_PERMEABILITY_PODCAST,
  FAC05_CONCRETE_DURABILITY_PODCAST,
  FAC08_WASTEWATER_TREATMENT_PODCAST,
  FAC03_DEEP_FOUNDATIONS_PILES_PODCAST,
  FAC04_MARSHALL_ASPHALT_MIX_PODCAST,
  FAC12_FOURIER_LAPLACE_PODCAST,
  FAC02_PORTAL_CANTILEVER_FRAME_PODCAST,
  FACULTY_INTRO_PODCASTS,
  facultyIntroPodcasts,
  facultyPodcastForLesson,
} from './faculty_podcasts';

test('faculty intro podcasts sit at the top of each faculty page', () => {
  assert.deepEqual(facultyIntroPodcasts('fac12'), [FAC12_MATH_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac03'), [FAC03_GEOTECH_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac04'), [FAC04_HIGHWAY_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac06'), [FAC06_STEEL_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac07'), [FAC07_EARTHQUAKE_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac11'), [FAC11_SPECIAL_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac02'), [FAC02_STRUCTURAL_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac05'), [FAC05_CONCRETE_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac08'), [FAC08_WATER_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac09'), [FAC09_SURVEYING_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac10'), [FAC10_CONSTRUCTION_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac14'), [FAC14_BASIC_SCIENCES_INTRO_PODCAST]);
  assert.deepEqual(facultyIntroPodcasts('fac13'), [FAC13_ENGLISH_INTRO_PODCAST]);
  assert.equal(Object.keys(FACULTY_INTRO_PODCASTS).length, 13);
  assert.deepEqual(facultyIntroPodcasts('fac01'), []);
});

test('intro podcasts are removed from first lessons; topic episodes stay', () => {
  for (const lessonId of [
    'f12_b1', 'f3_phase', 'f4_intro', 'f6_intro_fundamentals', 'f7_seismology',
    'f11_tall', 'f2_intro_foundations', 'f5_cement_agg', 'f8_water_zero',
    'f9_basics', 'f10_execution', 'f12_physics1', 'eng_g_pre_a1_01',
    'f1_statics_basics', 'f7_ch01',
  ]) {
    assert.equal(facultyPodcastForLesson(lessonId), null, lessonId);
  }
  assert.equal(facultyPodcastForLesson('f3_effective_stress'), FAC03_GEOTECH_WATER_PODCAST);
  assert.equal(facultyPodcastForLesson('f6_design_philosophy'), FAC06_STEEL_DESIGN_PODCAST);
  assert.equal(facultyPodcastForLesson('f9_photogram'), FAC09_SURVEYING_LIDAR_PODCAST);
  assert.equal(facultyPodcastForLesson('f10_planning'), FAC10_CONSTRUCTION_ROADMAP_PODCAST);
  assert.equal(facultyPodcastForLesson('eng_esp_str_01'), FAC13_ENGLISH_TERMS_PODCAST);
  assert.equal(facultyPodcastForLesson('f12_b2'), FAC12_MATH_DERIVATIVE_PODCAST);
  assert.equal(facultyPodcastForLesson('f1_trusses'), FAC01_TRUSSES_PODCAST);
  assert.equal(facultyPodcastForLesson('f2_det_beams_nvm'), FAC02_NVM_BEAMS_PODCAST);
  assert.equal(facultyPodcastForLesson('f3_shear_strength'), FAC03_GEOTECH_SHEAR_PODCAST);
  assert.equal(facultyPodcastForLesson('f4_flex_pave'), FAC04_FLEXIBLE_PAVEMENT_PODCAST);
  assert.equal(facultyPodcastForLesson('f5_beam_design'), FAC05_RC_BEAM_FLEXURE_PODCAST);
  assert.equal(facultyPodcastForLesson('f12_b5'), FAC12_MATH_DEFINITE_INTEGRAL_PODCAST);
  assert.equal(facultyPodcastForLesson('f1_bending'), FAC01_BEAM_BENDING_PODCAST);
  assert.equal(facultyPodcastForLesson('f2_slope_deflection'), FAC02_SLOPE_DEFLECTION_PODCAST);
  assert.equal(facultyPodcastForLesson('f6_compression'), FAC06_STEEL_BUCKLING_PODCAST);
  assert.equal(facultyPodcastForLesson('f8_fluids'), FAC08_FLUID_BERNOULLI_PODCAST);
  assert.equal(facultyPodcastForLesson('f11_bridges'), FAC11_BRIDGES_PODCAST);
  assert.equal(facultyPodcastForLesson('f3_bearing'), FAC03_GEOTECH_BEARING_PODCAST);
  assert.equal(facultyPodcastForLesson('f4_geometric'), FAC04_GEOMETRIC_DESIGN_PODCAST);
  assert.equal(facultyPodcastForLesson('f5_shear_torsion'), FAC05_RC_SHEAR_TORSION_PODCAST);
  assert.equal(facultyPodcastForLesson('f10_cpm_pert'), FAC10_CPM_PERT_PODCAST);
  assert.equal(facultyPodcastForLesson('f9_leveling'), FAC09_LEVELING_PODCAST);
  assert.equal(facultyPodcastForLesson('f12_e1'), FAC12_MATH_ODE_PODCAST);
  assert.equal(facultyPodcastForLesson('f1_equilibrium'), FAC01_EQUILIBRIUM_PODCAST);
  assert.equal(facultyPodcastForLesson('f2_influence_lines'), FAC02_INFLUENCE_LINES_PODCAST);
  assert.equal(facultyPodcastForLesson('f3_consolidation'), FAC03_GEOTECH_CONSOLIDATION_PODCAST);
  assert.equal(facultyPodcastForLesson('f4_traffic'), FAC04_TRAFFIC_FLOW_PODCAST);
  assert.equal(facultyPodcastForLesson('f6_tension'), FAC06_STEEL_TENSION_PODCAST);
  assert.equal(facultyPodcastForLesson('f8_hydrology'), FAC08_HYDROLOGY_PODCAST);
});

test('faculty podcasts stream from the media repo with raw fallback', () => {
  for (const [episode, path] of [
    [FAC12_MATH_INTRO_PODCAST, 'audio/fac12-math/fac12-math-faculty-intro-ep01.m4a'],
    [FAC03_GEOTECH_INTRO_PODCAST, 'audio/fac03-geotech/fac03-geotech-intro-ep01.m4a'],
    [FAC03_GEOTECH_WATER_PODCAST, 'audio/fac03-geotech/fac03-geotech-water-ep02.m4a'],
    [FAC04_HIGHWAY_INTRO_PODCAST, 'audio/fac04-highway-transport/fac04-highway-intro-ep01.m4a'],
    [FAC06_STEEL_INTRO_PODCAST, 'audio/fac06-steel/fac06-steel-intro-ep01.m4a'],
    [FAC06_STEEL_DESIGN_PODCAST, 'audio/fac06-steel/fac06-steel-design-ep02.m4a'],
    [FAC07_EARTHQUAKE_INTRO_PODCAST, 'audio/fac07-earthquake/fac07-earthquake-intro-ep01.m4a'],
    [FAC11_SPECIAL_INTRO_PODCAST, 'audio/fac11-special-structures/fac11-special-intro-ep01.m4a'],
    [FAC02_STRUCTURAL_INTRO_PODCAST, 'audio/fac02-structural-analysis/fac02-structural-intro-ep01.m4a'],
    [FAC05_CONCRETE_INTRO_PODCAST, 'audio/fac05-concrete/fac05-concrete-intro-ep01.m4a'],
    [FAC08_WATER_INTRO_PODCAST, 'audio/fac08-water-environment/fac08-water-intro-ep01.m4a'],
    [FAC09_SURVEYING_INTRO_PODCAST, 'audio/fac09-surveying/fac09-surveying-intro-ep01.m4a'],
    [FAC09_SURVEYING_LIDAR_PODCAST, 'audio/fac09-surveying/fac09-surveying-lidar-ep02.m4a'],
    [FAC10_CONSTRUCTION_INTRO_PODCAST, 'audio/fac10-construction/fac10-construction-intro-ep01.m4a'],
    [FAC10_CONSTRUCTION_ROADMAP_PODCAST, 'audio/fac10-construction/fac10-construction-roadmap-ep02.m4a'],
    [FAC14_BASIC_SCIENCES_INTRO_PODCAST, 'audio/fac14-basic-sciences/fac14-basic-sciences-intro-ep01.m4a'],
    [FAC13_ENGLISH_INTRO_PODCAST, 'audio/fac13-english/fac13-english-intro-ep01.m4a'],
    [FAC13_ENGLISH_TERMS_PODCAST, 'audio/fac13-english/fac13-english-terms-ep02.m4a'],
    [FAC12_MATH_DERIVATIVE_PODCAST, 'audio/fac12-math/fac12-math-derivative-ep02.m4a'],
    [FAC01_TRUSSES_PODCAST, 'audio/fac01-statics/fac01-trusses-ep03.m4a'],
    [FAC02_NVM_BEAMS_PODCAST, 'audio/fac02-structural-analysis/fac02-nvm-beams-ep02.m4a'],
    [FAC03_GEOTECH_SHEAR_PODCAST, 'audio/fac03-geotech/fac03-geotech-shear-ep03.m4a'],
    [FAC04_FLEXIBLE_PAVEMENT_PODCAST, 'audio/fac04-highway-transport/fac04-flexible-pavement-ep02.m4a'],
    [FAC05_RC_BEAM_FLEXURE_PODCAST, 'audio/fac05-concrete/fac05-rc-beam-flexure-ep02.m4a'],
    [FAC12_MATH_DEFINITE_INTEGRAL_PODCAST, 'audio/fac12-math/fac12-math-definite-integral-ep03.m4a'],
    [FAC01_BEAM_BENDING_PODCAST, 'audio/fac01-statics/fac01-beam-bending-ep04.m4a'],
    [FAC02_SLOPE_DEFLECTION_PODCAST, 'audio/fac02-structural-analysis/fac02-slope-deflection-ep03.m4a'],
    [FAC06_STEEL_BUCKLING_PODCAST, 'audio/fac06-steel/fac06-steel-buckling-ep03.m4a'],
    [FAC08_FLUID_BERNOULLI_PODCAST, 'audio/fac08-water-environment/fac08-fluid-mechanics-bernoulli-ep02.m4a'],
    [FAC11_BRIDGES_PODCAST, 'audio/fac11-special-structures/fac11-bridges-ep02.m4a'],
    [FAC03_GEOTECH_BEARING_PODCAST, 'audio/fac03-geotech/fac03-geotech-bearing-capacity-ep04.m4a'],
    [FAC04_GEOMETRIC_DESIGN_PODCAST, 'audio/fac04-highway-transport/fac04-geometric-design-ep03.m4a'],
    [FAC05_RC_SHEAR_TORSION_PODCAST, 'audio/fac05-concrete/fac05-rc-shear-torsion-ep03.m4a'],
    [FAC10_CPM_PERT_PODCAST, 'audio/fac10-construction/fac10-cpm-pert-ep03.m4a'],
    [FAC09_LEVELING_PODCAST, 'audio/fac09-surveying/fac09-leveling-ep03.m4a'],
    [FAC12_MATH_ODE_PODCAST, 'audio/fac12-math/fac12-math-ode-first-order-ep04.m4a'],
    [FAC01_EQUILIBRIUM_PODCAST, 'audio/fac01-statics/fac01-equilibrium-ep05.m4a'],
    [FAC02_INFLUENCE_LINES_PODCAST, 'audio/fac02-structural-analysis/fac02-influence-lines-ep04.m4a'],
    [FAC03_GEOTECH_CONSOLIDATION_PODCAST, 'audio/fac03-geotech/fac03-geotech-consolidation-ep05.m4a'],
    [FAC04_TRAFFIC_FLOW_PODCAST, 'audio/fac04-highway-transport/fac04-traffic-flow-ep04.m4a'],
    [FAC06_STEEL_TENSION_PODCAST, 'audio/fac06-steel/fac06-steel-tension-ep04.m4a'],
    [FAC08_HYDROLOGY_PODCAST, 'audio/fac08-water-environment/fac08-hydrology-ep03.m4a'],
  ] as const) {
    assert.ok(episode.audioUrl.includes('cdn.jsdelivr.net'), episode.audioUrl);
    assert.ok(episode.audioUrl.endsWith(path), episode.audioUrl);
    assert.ok(episode.fallbackAudioUrl?.includes('raw.githubusercontent.com'));
    assert.ok(episode.fallbackAudioUrl?.endsWith(path));
    assert.equal(episode.downloadName, path.split('/').pop());
  }
});

test('faculty podcast titles and durations match the NotebookLM episodes', () => {
  assert.equal(FAC12_MATH_INTRO_PODCAST.titleFa, 'ریاضیاتی که هر مهندس عمران باید بداند');
  assert.equal(FAC12_MATH_INTRO_PODCAST.defaultDurationSec, 15 * 60 + 56);
  assert.equal(FAC03_GEOTECH_INTRO_PODCAST.titleFa, 'چگونه خاک بار سازه‌ها را تحمل می‌کند');
  assert.equal(FAC03_GEOTECH_INTRO_PODCAST.defaultDurationSec, 21 * 60 + 35);
  assert.equal(FAC03_GEOTECH_WATER_PODCAST.titleFa, 'تأثیر آب بر مقاومت و نشست خاک');
  assert.equal(FAC03_GEOTECH_WATER_PODCAST.defaultDurationSec, 25 * 60 + 49);
  assert.equal(FAC04_HIGHWAY_INTRO_PODCAST.titleFa, 'رازهای مهندسی زیر آسفالت جاده‌ها');
  assert.equal(FAC04_HIGHWAY_INTRO_PODCAST.defaultDurationSec, 23 * 60 + 40);
  assert.equal(FAC06_STEEL_INTRO_PODCAST.titleFa, 'نبرد پنهان نیروها در اسکلت‌های فولادی');
  assert.equal(FAC06_STEEL_INTRO_PODCAST.defaultDurationSec, 23 * 60 + 19);
  assert.equal(FAC06_STEEL_DESIGN_PODCAST.titleFa, 'منطق رفتار و طراحی سازه‌های فولادی');
  assert.equal(FAC06_STEEL_DESIGN_PODCAST.defaultDurationSec, 12 * 60 + 44);
  assert.equal(FAC07_EARTHQUAKE_INTRO_PODCAST.titleFa, 'چرا برخی ساختمان‌ها در زلزله فرونمی‌ریزند');
  assert.equal(FAC07_EARTHQUAKE_INTRO_PODCAST.defaultDurationSec, 19 * 60 + 11);
  assert.equal(FAC11_SPECIAL_INTRO_PODCAST.titleFa, 'چرا برج‌های چهل طبقه فرو نمی‌ریزند');
  assert.equal(FAC11_SPECIAL_INTRO_PODCAST.defaultDurationSec, 20 * 60 + 1);
  assert.equal(FAC02_STRUCTURAL_INTRO_PODCAST.titleFa, 'مسیر نیروهای نامرئی از سازه تا زمین');
  assert.equal(FAC02_STRUCTURAL_INTRO_PODCAST.defaultDurationSec, 25 * 60 + 10);
  assert.equal(FAC05_CONCRETE_INTRO_PODCAST.titleFa, 'نبرد بتن و فولاد با جاذبه');
  assert.equal(FAC05_CONCRETE_INTRO_PODCAST.defaultDurationSec, 20 * 60 + 19);
  assert.equal(FAC08_WATER_INTRO_PODCAST.titleFa, 'نبرد فیزیکی آب از لوله تا فاضلاب');
  assert.equal(FAC08_WATER_INTRO_PODCAST.defaultDurationSec, 22 * 60 + 8);
  assert.equal(FAC09_SURVEYING_INTRO_PODCAST.titleFa, 'چالش‌های واقعی نقشه‌برداری و طراحی مسیر');
  assert.equal(FAC09_SURVEYING_INTRO_PODCAST.defaultDurationSec, 26 * 60 + 10);
  assert.equal(FAC09_SURVEYING_LIDAR_PODCAST.titleFa, 'نقشه‌برداری عمران از مثلث فیثاغورس تا لایدار');
  assert.equal(FAC09_SURVEYING_LIDAR_PODCAST.defaultDurationSec, 17 * 60 + 36);
  assert.equal(FAC10_CONSTRUCTION_INTRO_PODCAST.titleFa, 'انفجار هزینه در پروژه‌های عمرانی');
  assert.equal(FAC10_CONSTRUCTION_INTRO_PODCAST.defaultDurationSec, 23 * 60 + 32);
  assert.equal(FAC10_CONSTRUCTION_ROADMAP_PODCAST.titleFa, 'نقشه راه مدیریت ساخت در عمران');
  assert.equal(FAC10_CONSTRUCTION_ROADMAP_PODCAST.defaultDurationSec, 16 * 60 + 20);
  assert.equal(FAC14_BASIC_SCIENCES_INTRO_PODCAST.titleFa, 'جنگ پنهان نیروهای طبیعت درون سازه‌ها');
  assert.equal(FAC14_BASIC_SCIENCES_INTRO_PODCAST.defaultDurationSec, 24 * 60 + 54);
  assert.equal(FAC13_ENGLISH_INTRO_PODCAST.titleFa, 'از توربین بادی ویلیام تا مهندسی عمران');
  assert.equal(FAC13_ENGLISH_INTRO_PODCAST.defaultDurationSec, 15 * 60 + 20);
  assert.equal(FAC13_ENGLISH_TERMS_PODCAST.titleFa, 'کلماتی که مانع فروپاشی سازه‌ها می‌شوند');
  assert.equal(FAC13_ENGLISH_TERMS_PODCAST.defaultDurationSec, 12 * 60 + 37);
  assert.equal(FAC12_MATH_DERIVATIVE_PODCAST.titleFa, 'راز مشتق از کدو تنبل تا زلزله');
  assert.equal(FAC12_MATH_DERIVATIVE_PODCAST.defaultDurationSec, 25 * 60 + 36);
  assert.equal(FAC01_TRUSSES_PODCAST.defaultDurationSec, 24 * 60 + 43);
  assert.equal(FAC02_NVM_BEAMS_PODCAST.defaultDurationSec, 15 * 60 + 55);
  assert.equal(FAC03_GEOTECH_SHEAR_PODCAST.defaultDurationSec, 23 * 60 + 4);
  assert.equal(FAC04_FLEXIBLE_PAVEMENT_PODCAST.defaultDurationSec, 24 * 60 + 44);
  assert.equal(FAC05_RC_BEAM_FLEXURE_PODCAST.defaultDurationSec, 18 * 60 + 38);
  assert.equal(FAC12_MATH_DEFINITE_INTEGRAL_PODCAST.titleFa, 'مهار فشار سد با انتگرال معین');
  assert.equal(FAC12_MATH_DEFINITE_INTEGRAL_PODCAST.defaultDurationSec, 27 * 60 + 23);
  assert.equal(FAC01_BEAM_BENDING_PODCAST.defaultDurationSec, 19 * 60 + 13);
  assert.equal(FAC02_SLOPE_DEFLECTION_PODCAST.defaultDurationSec, 15 * 60 + 46);
  assert.equal(FAC06_STEEL_BUCKLING_PODCAST.defaultDurationSec, 13 * 60 + 52);
  assert.equal(FAC08_FLUID_BERNOULLI_PODCAST.defaultDurationSec, 26 * 60 + 29);
  assert.equal(FAC11_BRIDGES_PODCAST.defaultDurationSec, 12 * 60 + 24);
  assert.equal(FAC01_EQUILIBRIUM_PODCAST.titleFa, 'از نمودار جسم آزاد تا تعادل گشتاورها');
  assert.equal(FAC01_EQUILIBRIUM_PODCAST.defaultDurationSec, 21 * 60 + 22);
  assert.equal(FAC02_INFLUENCE_LINES_PODCAST.titleFa, 'خط تأثیر و بارهای متحرک پل');
  assert.equal(FAC02_INFLUENCE_LINES_PODCAST.defaultDurationSec, 22 * 60 + 14);
  assert.equal(FAC03_GEOTECH_CONSOLIDATION_PODCAST.titleFa, 'راز نشست تدریجی خاکهای رسی');
  assert.equal(FAC03_GEOTECH_CONSOLIDATION_PODCAST.defaultDurationSec, 21 * 60 + 2);
  assert.equal(FAC04_TRAFFIC_FLOW_PODCAST.titleFa, 'فیزیک موج شوک و ترافیک ارواح');
  assert.equal(FAC04_TRAFFIC_FLOW_PODCAST.defaultDurationSec, 15 * 60 + 21);
  assert.equal(FAC06_STEEL_TENSION_PODCAST.titleFa, 'پاشنه آشیل اعضای کششی سازههای فولادی');
  assert.equal(FAC06_STEEL_TENSION_PODCAST.defaultDurationSec, 23 * 60 + 3);
  assert.equal(FAC08_HYDROLOGY_PODCAST.titleFa, 'هیدرولوژی مهندسی و مهار سیلهای شهری');
  assert.equal(FAC08_HYDROLOGY_PODCAST.defaultDurationSec, 16 * 60 + 28);
  assert.equal(FAC05_RC_COLUMN_PM_PODCAST.titleFa, 'افسانه نیروی فشاری خالص در ستون بتنی');
  assert.equal(FAC05_RC_COLUMN_PM_PODCAST.defaultDurationSec, 17 * 60 + 45);
  assert.equal(facultyPodcastForLesson('f5_col_design'), FAC05_RC_COLUMN_PM_PODCAST);
  assert.equal(FAC07_RESPONSE_SPECTRUM_PODCAST.titleFa, 'طیف پاسخ و رفتار غیرالاستیک سازه');
  assert.equal(FAC07_RESPONSE_SPECTRUM_PODCAST.defaultDurationSec, 26 * 60 + 3);
  assert.equal(facultyPodcastForLesson('f7_spectrum'), FAC07_RESPONSE_SPECTRUM_PODCAST);
  assert.equal(FAC09_TRAVERSING_PODCAST.titleFa, 'مهار خطای پیمایش و تعدیل مختصات');
  assert.equal(FAC09_TRAVERSING_PODCAST.defaultDurationSec, 23 * 60 + 28);
  assert.equal(facultyPodcastForLesson('f9_traversing'), FAC09_TRAVERSING_PODCAST);
  assert.equal(FAC10_EVM_CONTROL_PODCAST.titleFa, 'کنترل تأخیر و هزینهٔ پروژه با EVM');
  assert.equal(FAC10_EVM_CONTROL_PODCAST.defaultDurationSec, 21 * 60 + 58);
  assert.equal(facultyPodcastForLesson('f10_control'), FAC10_EVM_CONTROL_PODCAST);
  assert.equal(FAC11_COASTAL_PODCAST.titleFa, 'راز فیزیک امواج و مهندسی سواحل');
  assert.equal(FAC11_COASTAL_PODCAST.defaultDurationSec, 16 * 60 + 11);
  assert.equal(facultyPodcastForLesson('f11_coastal'), FAC11_COASTAL_PODCAST);
  assert.equal(FAC14_PHYSICS_NEWTON_PODCAST.titleFa, 'راز تعادل سازه‌ها در قوانین نیوتون');
  assert.equal(FAC14_PHYSICS_NEWTON_PODCAST.defaultDurationSec, 26 * 60 + 21);
  assert.equal(facultyPodcastForLesson('f12_physics1_newton'), FAC14_PHYSICS_NEWTON_PODCAST);
  assert.equal(FAC01_STRESS_STRAIN_PODCAST.titleFa, 'درک تنش و کرنش در مقاومت مصالح');
  assert.equal(FAC01_STRESS_STRAIN_PODCAST.defaultDurationSec, 26 * 60 + 39);
  assert.equal(facultyPodcastForLesson('f1_stress_strain'), FAC01_STRESS_STRAIN_PODCAST);
  assert.equal(FAC02_MATRIX_ANALYSIS_PODCAST.titleFa, 'راز محاسبات تحلیل ماتریسی سازهها در ایتبس');
  assert.equal(FAC02_MATRIX_ANALYSIS_PODCAST.defaultDurationSec, 23 * 60 + 14);
  assert.equal(facultyPodcastForLesson('f2_matrix'), FAC02_MATRIX_ANALYSIS_PODCAST);
  assert.equal(FAC03_LATERAL_EARTH_PRESSURE_PODCAST.titleFa, 'نیروهای پنهان خاک و دیوارهای حائل');
  assert.equal(FAC03_LATERAL_EARTH_PRESSURE_PODCAST.defaultDurationSec, 23 * 60 + 39);
  assert.equal(facultyPodcastForLesson('f3_lateral_pressure'), FAC03_LATERAL_EARTH_PRESSURE_PODCAST);
  assert.equal(FAC05_RC_SLAB_PUNCHING_PODCAST.titleFa, 'برش پانچ قاتل خاموش دال تخت');
  assert.equal(FAC05_RC_SLAB_PUNCHING_PODCAST.defaultDurationSec, 24 * 60 + 23);
  assert.equal(facultyPodcastForLesson('f5_slab_design'), FAC05_RC_SLAB_PUNCHING_PODCAST);
  assert.equal(FAC06_STEEL_BEAM_LTB_PODCAST.titleFa, 'علت کمانش جانبی پیچشی تیرهای فولادی');
  assert.equal(FAC06_STEEL_BEAM_LTB_PODCAST.defaultDurationSec, 28 * 60 + 54);
  assert.equal(facultyPodcastForLesson('f6_beams'), FAC06_STEEL_BEAM_LTB_PODCAST);
  assert.equal(FAC08_OPEN_CHANNEL_PODCAST.titleFa, 'از معادله مانینگ تا پرش هیدرولیکی');
  assert.equal(FAC08_OPEN_CHANNEL_PODCAST.defaultDurationSec, 19 * 60 + 57);
  assert.equal(facultyPodcastForLesson('f8_open_channel'), FAC08_OPEN_CHANNEL_PODCAST);
  assert.equal(FAC04_RIGID_PAVEMENT_PODCAST.titleFa, 'چرا جاده‌های بتنی را تکه‌تکه می‌سازند');
  assert.equal(FAC04_RIGID_PAVEMENT_PODCAST.defaultDurationSec, 24 * 60 + 22);
  assert.equal(facultyPodcastForLesson('f4_rigid_pave'), FAC04_RIGID_PAVEMENT_PODCAST);
  assert.equal(FAC11_TUNNELS_PODCAST.titleFa, 'چالش‌های کارگاهی حفاری و ایمنی تونل');
  assert.equal(FAC11_TUNNELS_PODCAST.defaultDurationSec, 21 * 60 + 54);
  assert.equal(facultyPodcastForLesson('f11_tunnels'), FAC11_TUNNELS_PODCAST);
  assert.equal(FAC09_GNSS_RTK_PODCAST.titleFa, 'چگونه خطای دو متری جی‌پی‌اس میلی‌متری می‌شود');
  assert.equal(FAC09_GNSS_RTK_PODCAST.defaultDurationSec, 23 * 60 + 22);
  assert.equal(facultyPodcastForLesson('f9_gnss'), FAC09_GNSS_RTK_PODCAST);
  assert.equal(FAC12_MATH_ODE_SECOND_ORDER_PODCAST.titleFa, 'نجات برج سیتی‌کورپ با معادله دیفرانسیل');
  assert.equal(FAC12_MATH_ODE_SECOND_ORDER_PODCAST.defaultDurationSec, 13 * 60 + 25);
  assert.equal(facultyPodcastForLesson('f12_e2'), FAC12_MATH_ODE_SECOND_ORDER_PODCAST);
  assert.equal(FAC01_TORSION_PODCAST.titleFa, 'فیزیک پیچش در شفت‌ها و تیرآهن‌ها');
  assert.equal(FAC01_TORSION_PODCAST.defaultDurationSec, 17 * 60 + 28);
  assert.equal(facultyPodcastForLesson('f1_torsion'), FAC01_TORSION_PODCAST);
  assert.equal(FAC10_COST_CASHFLOW_PODCAST.titleFa, 'چرا پروژه‌های پرسود عمرانی ورشکست می‌شوند');
  assert.equal(FAC10_COST_CASHFLOW_PODCAST.defaultDurationSec, 21 * 60 + 54);
  assert.equal(facultyPodcastForLesson('f10_cost'), FAC10_COST_CASHFLOW_PODCAST);
  assert.equal(FAC06_STEEL_CONNECTIONS_PODCAST.titleFa, 'فیزیک انتقال بار در اتصالات فولادی');
  assert.equal(FAC06_STEEL_CONNECTIONS_PODCAST.defaultDurationSec, 15 * 60 + 45);
  assert.equal(facultyPodcastForLesson('f6_connections'), FAC06_STEEL_CONNECTIONS_PODCAST);
  assert.equal(FAC03_SLOPE_STABILITY_PODCAST.titleFa, 'مهار کوه با لوله‌های پلاستیکی دو اینچی');
  assert.equal(FAC03_SLOPE_STABILITY_PODCAST.defaultDurationSec, 15 * 60 + 7);
  assert.equal(facultyPodcastForLesson('f3_slope_stability'), FAC03_SLOPE_STABILITY_PODCAST);
  assert.equal(FAC02_ENERGY_VIRTUAL_WORK_PODCAST.titleFa, 'محاسبه جابه‌جایی واقعی سازه با نیروی مجازی');
  assert.equal(FAC02_ENERGY_VIRTUAL_WORK_PODCAST.defaultDurationSec, 22 * 60 + 17);
  assert.equal(facultyPodcastForLesson('f2_energy_methods'), FAC02_ENERGY_VIRTUAL_WORK_PODCAST);
  assert.equal(FAC07_DUCTILITY_R_PODCAST.titleFa, 'چرا ساختمان‌ها باید شبیه گیره کاغذ باشند');
  assert.equal(FAC07_DUCTILITY_R_PODCAST.defaultDurationSec, 26 * 60 + 46);
  assert.equal(facultyPodcastForLesson('f7_ductility'), FAC07_DUCTILITY_R_PODCAST);
  assert.equal(FAC12_LINEAR_SYSTEMS_PODCAST.titleFa, 'ماتریس‌هایی که آسمان‌خراش‌ها را سرپا نگه می‌دارند');
  assert.equal(FAC12_LINEAR_SYSTEMS_PODCAST.defaultDurationSec, 18 * 60 + 7);
  assert.equal(facultyPodcastForLesson('f12_d1'), FAC12_LINEAR_SYSTEMS_PODCAST);
  assert.equal(FAC08_PIPE_HYDRAULICS_PODCAST.titleFa, 'افت فشار لوله‌ها و کاویتاسیون پمپ‌ها');
  assert.equal(FAC08_PIPE_HYDRAULICS_PODCAST.defaultDurationSec, 27 * 60 + 52);
  assert.equal(facultyPodcastForLesson('f8_hydraulics'), FAC08_PIPE_HYDRAULICS_PODCAST);
  assert.equal(FAC01_MOHR_CIRCLE_PODCAST.titleFa, 'پیش‌بینی شکست سازه‌ها با دایرهٔ موهر');
  assert.equal(FAC01_MOHR_CIRCLE_PODCAST.defaultDurationSec, 14 * 60);
  assert.equal(facultyPodcastForLesson('f1_mohr'), FAC01_MOHR_CIRCLE_PODCAST);
  assert.equal(FAC05_RC_FOOTING_PODCAST.titleFa, 'راهنمای کاربردی طراحی پی بتن‌آرمه');
  assert.equal(FAC05_RC_FOOTING_PODCAST.defaultDurationSec, 17 * 60 + 7);
  assert.equal(facultyPodcastForLesson('f5_footing'), FAC05_RC_FOOTING_PODCAST);
  assert.equal(FAC05_PRESTRESSED_PODCAST.titleFa, 'بتن پیش‌تنیده از تئوری تا اجرا');
  assert.equal(FAC05_PRESTRESSED_PODCAST.defaultDurationSec, 21 * 60 + 2);
  assert.equal(facultyPodcastForLesson('f5_prestressed'), FAC05_PRESTRESSED_PODCAST);
  assert.equal(FAC10_CONTRACTS_4311_PODCAST.titleFa, 'نشریه ۴۳۱۱ سپر حقوقی مهندسان عمران');
  assert.equal(FAC10_CONTRACTS_4311_PODCAST.defaultDurationSec, 15 * 60 + 21);
  assert.equal(facultyPodcastForLesson('f10_contracts_4311'), FAC10_CONTRACTS_4311_PODCAST);
  assert.equal(FAC01_BEAM_DEFLECTION_PODCAST.titleFa, 'مفاهیم و روش‌های محاسبهٔ خیز تیرها');
  assert.equal(FAC01_BEAM_DEFLECTION_PODCAST.defaultDurationSec, 15 * 60 + 33);
  assert.equal(facultyPodcastForLesson('f1_deflection'), FAC01_BEAM_DEFLECTION_PODCAST);
  assert.equal(FAC02_MOMENT_DISTRIBUTION_PODCAST.titleFa, 'منطق توزیع لنگر به روش هاردی کراس');
  assert.equal(FAC02_MOMENT_DISTRIBUTION_PODCAST.defaultDurationSec, 22 * 60 + 29);
  assert.equal(facultyPodcastForLesson('f2_moment_dist'), FAC02_MOMENT_DISTRIBUTION_PODCAST);
  assert.equal(FAC03_PERMEABILITY_PODCAST.titleFa, 'از قانون دارسی تا جوشش خاک');
  assert.equal(FAC03_PERMEABILITY_PODCAST.defaultDurationSec, 17 * 60 + 15);
  assert.equal(facultyPodcastForLesson('f3_permeability'), FAC03_PERMEABILITY_PODCAST);
  assert.equal(FAC05_CONCRETE_DURABILITY_PODCAST.titleFa, 'چرا بتن‌های قوی زودتر متلاشی می‌شوند');
  assert.equal(FAC05_CONCRETE_DURABILITY_PODCAST.defaultDurationSec, 25 * 60 + 21);
  assert.equal(facultyPodcastForLesson('f5_durability'), FAC05_CONCRETE_DURABILITY_PODCAST);
  assert.equal(FAC08_WASTEWATER_TREATMENT_PODCAST.titleFa, 'نکات طلایی طراحی تصفیه‌خانه فاضلاب');
  assert.equal(FAC08_WASTEWATER_TREATMENT_PODCAST.defaultDurationSec, 13 * 60 + 37);
  assert.equal(facultyPodcastForLesson('f8_ww_treat'), FAC08_WASTEWATER_TREATMENT_PODCAST);
  assert.equal(FAC03_DEEP_FOUNDATIONS_PILES_PODCAST.titleFa, 'ظرفیت باربری و اصطکاک منفی شمع‌ها');
  assert.equal(FAC03_DEEP_FOUNDATIONS_PILES_PODCAST.defaultDurationSec, 12 * 60 + 14);
  assert.ok(FAC03_DEEP_FOUNDATIONS_PILES_PODCAST.audioUrl.endsWith('audio/fac03-geotech/fac03-deep-foundations-piles-ep08.m4a'));
  assert.equal(facultyPodcastForLesson('f3_deep_fdn'), FAC03_DEEP_FOUNDATIONS_PILES_PODCAST);
  assert.equal(FAC04_MARSHALL_ASPHALT_MIX_PODCAST.titleFa, 'راز آسفالت مقاوم با روش مارشال');
  assert.equal(FAC04_MARSHALL_ASPHALT_MIX_PODCAST.defaultDurationSec, 20 * 60 + 34);
  assert.ok(FAC04_MARSHALL_ASPHALT_MIX_PODCAST.audioUrl.endsWith('audio/fac04-highway-transport/fac04-marshall-asphalt-mix-ep06.m4a'));
  assert.equal(facultyPodcastForLesson('f4_mix_lab'), FAC04_MARSHALL_ASPHALT_MIX_PODCAST);
  assert.equal(FAC12_FOURIER_LAPLACE_PODCAST.titleFa, 'مهندسی سازه با فرکانس و لاپلاس');
  assert.equal(FAC12_FOURIER_LAPLACE_PODCAST.defaultDurationSec, 22 * 60 + 22);
  assert.ok(FAC12_FOURIER_LAPLACE_PODCAST.audioUrl.endsWith('audio/fac12-math/fac12-fourier-laplace-ep07.m4a'));
  assert.equal(facultyPodcastForLesson('f12_f3'), FAC12_FOURIER_LAPLACE_PODCAST);
  assert.equal(FAC02_PORTAL_CANTILEVER_FRAME_PODCAST.titleFa, 'کنترل دستی قابها و روش کانتیلور');
  assert.equal(FAC02_PORTAL_CANTILEVER_FRAME_PODCAST.defaultDurationSec, 16 * 60 + 9);
  assert.ok(FAC02_PORTAL_CANTILEVER_FRAME_PODCAST.audioUrl.endsWith('audio/fac02-structural-analysis/fac02-portal-cantilever-frame-ep07.m4a'));
  assert.equal(facultyPodcastForLesson('f2_frame_analysis'), FAC02_PORTAL_CANTILEVER_FRAME_PODCAST);
});

test('faculty page renders intro podcast at top; lessons keep topic podcasts', () => {
  const portal = readFileSync(
    new URL('../../components/faculty/FacultiesPortalView.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(portal.includes('<FacultyIntroPodcast facultyId={activeFaculty.id}'));
  assert.ok(
    portal.indexOf('<FacultyOverviewHeader') <
      portal.indexOf('<FacultyIntroPodcast facultyId={activeFaculty.id}')
  );
  assert.ok(
    portal.indexOf('<FacultyIntroPodcast facultyId={activeFaculty.id}') <
      portal.indexOf('id="faculty-syllabus-section"')
  );
  const introWrapper = readFileSync(
    new URL('../../components/faculty/FacultyIntroPodcast.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(introWrapper.includes('ChopraChapterAudioPlayer'));
  assert.ok(introWrapper.includes('facultyIntroPodcasts(facultyId)'));

  const view = readFileSync(
    new URL('../../components/lesson/UniversityLessonView.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(view.includes('FacultyLessonPodcastPlayer'));
  assert.ok(view.includes('facultyPodcastForLesson(lesson.subtopicId)'));
  const wrapper = readFileSync(
    new URL('../../components/lesson/FacultyPodcastPlayer.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(wrapper.includes('ChopraChapterAudioPlayer'));
  const englishReader = readFileSync(
    new URL('../../components/english/EnglishLessonReader.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(englishReader.includes('FacultyLessonPodcastPlayer'));
  assert.ok(englishReader.includes('facultyPodcastForLesson(lesson.id)'));
});
