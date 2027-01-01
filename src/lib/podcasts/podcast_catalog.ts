import {
  CHOPRA_ALL_AUDIO_EPISODES,
  formatAudioTime,
  type ChopraAudioEpisode,
} from '../chopra/chopra_ch01_audio';
import {
  FAC01_STATICS_INTRO_PODCAST,
  FAC01_STRENGTH_INTRO_PODCAST,
} from '../mechanics/fac01_podcasts';
import {
  FAC02_STRUCTURAL_INTRO_PODCAST,
  FAC03_GEOTECH_INTRO_PODCAST,
  FAC03_GEOTECH_WATER_PODCAST,
  FAC04_HIGHWAY_INTRO_PODCAST,
  FAC05_CONCRETE_INTRO_PODCAST,
  FAC06_STEEL_DESIGN_PODCAST,
  FAC06_STEEL_INTRO_PODCAST,
  FAC07_EARTHQUAKE_INTRO_PODCAST,
  FAC08_WATER_INTRO_PODCAST,
  FAC09_SURVEYING_INTRO_PODCAST,
  FAC09_SURVEYING_LIDAR_PODCAST,
  FAC10_CONSTRUCTION_INTRO_PODCAST,
  FAC10_CONSTRUCTION_ROADMAP_PODCAST,
  FAC11_SPECIAL_INTRO_PODCAST,
  FAC12_MATH_INTRO_PODCAST,
  FAC13_ENGLISH_INTRO_PODCAST,
  FAC13_ENGLISH_TERMS_PODCAST,
  FAC14_BASIC_SCIENCES_INTRO_PODCAST,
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
} from './faculty_podcasts';

export type PodcastSeries = 'faculties' | 'chopra';
export type PodcastFilterTab = 'all' | 'faculties' | 'chopra' | 'saved' | 'listened';

export interface PodcastFacultyMeta {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  order: number;
}

export interface PodcastCatalogEntry {
  id: string;
  episode: ChopraAudioEpisode;
  series: PodcastSeries;
  facultyId: string;
  facultyCode: string;
  facultyTitleFa: string;
  facultyTitleEn: string;
  lessonId: string;
  lessonTitleFa: string;
  lessonTitleEn: string;
  episodeLabel: string;
  durationSec: number;
  durationText: string;
  chapterCount: number;
  hasApproximateChapters: boolean;
  order: number;
  searchText: string;
}

export interface PodcastLibraryState {
  lastEpisodeId: string | null;
  listenedIds: string[];
  savedIds: string[];
}

export const PODCAST_LIBRARY_STORAGE_KEY = 'omran_podcast_library_v1';

export const PODCAST_FACULTIES: readonly PodcastFacultyMeta[] = [
  { id: 'fac14', code: 'CE-050', titleFa: 'علوم پایه و مکانیک مهندسی', titleEn: 'Basic Sciences & Mechanics', order: 1 },
  { id: 'fac12', code: 'CE-000', titleFa: 'ریاضیات و محاسبات مهندسی', titleEn: 'Engineering Mathematics', order: 2 },
  { id: 'fac01', code: 'CE-100', titleFa: 'استاتیک و مقاومت مصالح', titleEn: 'Statics & Mechanics of Materials', order: 3 },
  { id: 'fac02', code: 'CE-200', titleFa: 'تحلیل سازه', titleEn: 'Structural Analysis', order: 4 },
  { id: 'fac03', code: 'CE-300', titleFa: 'مکانیک خاک و مهندسی پی', titleEn: 'Soil Mechanics & Foundations', order: 5 },
  { id: 'fac04', code: 'CE-400', titleFa: 'راهسازی و حمل‌ونقل', titleEn: 'Highway & Transportation', order: 6 },
  { id: 'fac05', code: 'CE-500', titleFa: 'مهندسی بتن و بتن‌آرمه', titleEn: 'Concrete & Reinforced Concrete', order: 7 },
  { id: 'fac06', code: 'CE-600', titleFa: 'مهندسی فولاد', titleEn: 'Structural Steel Design', order: 8 },
  { id: 'fac07', code: 'CE-700', titleFa: 'زلزله و دینامیک سازه', titleEn: 'Earthquake & Structural Dynamics', order: 9 },
  { id: 'fac08', code: 'CE-800', titleFa: 'مهندسی آب و محیط‌زیست', titleEn: 'Water & Environmental Eng.', order: 10 },
  { id: 'fac09', code: 'CE-900', titleFa: 'نقشه‌برداری و ژئوماتیک', titleEn: 'Surveying & Geomatics', order: 11 },
  { id: 'fac10', code: 'CE-950', titleFa: 'مدیریت ساخت و اجرا', titleEn: 'Construction Management', order: 12 },
  { id: 'fac11', code: 'CE-990', titleFa: 'سازه‌های خاص', titleEn: 'Special Structures', order: 13 },
  { id: 'fac13', code: 'ENG-000', titleFa: 'زبان انگلیسی عمران', titleEn: 'English for Civil Engineers', order: 14 },
] as const;

const FACULTY_META_MAP = new Map<string, PodcastFacultyMeta>(
  PODCAST_FACULTIES.map((fac) => [fac.id, fac])
);

function buildSearchText(
  episode: ChopraAudioEpisode,
  fac: PodcastFacultyMeta,
  lessonTitleFa: string,
  lessonTitleEn: string,
  episodeLabel: string
): string {
  const chaptersText = episode.chapters
    .map((ch) => `${ch.sectionRef} ${ch.titleFa} ${ch.titleEn}`)
    .join(' ');
  return [
    episode.id,
    episodeLabel,
    episode.kickerFa,
    episode.kickerEn,
    episode.titleFa,
    episode.titleEn,
    episode.subtitleFaPrefix,
    episode.subtitleFaCode,
    episode.subtitleFaSuffix,
    episode.subtitleEn,
    fac.code,
    fac.titleFa,
    fac.titleEn,
    lessonTitleFa,
    lessonTitleEn,
    chaptersText,
  ]
    .join(' ')
    .toLowerCase();
}

function makeFacultyEntry(
  episode: ChopraAudioEpisode,
  facultyId: string,
  lessonId: string,
  lessonTitleFa: string,
  lessonTitleEn: string,
  order: number
): PodcastCatalogEntry {
  const fac = FACULTY_META_MAP.get(facultyId)!;
  return {
    id: episode.id,
    episode,
    series: 'faculties',
    facultyId: fac.id,
    facultyCode: fac.code,
    facultyTitleFa: fac.titleFa,
    facultyTitleEn: fac.titleEn,
    lessonId,
    lessonTitleFa,
    lessonTitleEn,
    episodeLabel: episode.chapterBadge,
    durationSec: episode.defaultDurationSec,
    durationText: formatAudioTime(episode.defaultDurationSec),
    chapterCount: episode.chapters.length,
    hasApproximateChapters: Boolean(episode.approximateChapters),
    order,
    searchText: buildSearchText(episode, fac, lessonTitleFa, lessonTitleEn, episode.chapterBadge),
  };
}

const FACULTY_INTRO_ENTRIES: readonly PodcastCatalogEntry[] = [
  makeFacultyEntry(
    FAC14_BASIC_SCIENCES_INTRO_PODCAST,
    'fac14',
    'f12_physics1',
    'فیزیک ۱ (۱ از ۵): اندازه‌گیری، بردارها و حرکت',
    'Physics I (1 of 5): Measurement, Vectors & Motion',
    1
  ),
  makeFacultyEntry(
    FAC12_MATH_INTRO_PODCAST,
    'fac12',
    'f12_b1',
    'B1 · توابع مهندسی، حد و پیوستگی',
    'B1 · Engineering Functions, Limits & Continuity',
    2
  ),
  makeFacultyEntry(
    FAC01_STATICS_INTRO_PODCAST,
    'fac01',
    'f1_statics_basics',
    'مبانی استاتیک',
    'Statics Fundamentals',
    3
  ),
  makeFacultyEntry(
    FAC01_STRENGTH_INTRO_PODCAST,
    'fac01',
    'f1_stress_strain',
    'تنش و کرنش',
    'Stress & Strain',
    4
  ),
  makeFacultyEntry(
    FAC02_STRUCTURAL_INTRO_PODCAST,
    'fac02',
    'f2_intro_foundations',
    'مبانی تحلیل سازه از صفر: مسیر بار، بارها و تکیه‌گاه‌ها',
    'Intro from Zero: Load Paths, Loads & Supports',
    5
  ),
  makeFacultyEntry(
    FAC03_GEOTECH_INTRO_PODCAST,
    'fac03',
    'f3_phase',
    'مشخصات فیزیکی خاک',
    'Phase Relationships & Index Properties',
    6
  ),
  makeFacultyEntry(
    FAC03_GEOTECH_WATER_PODCAST,
    'fac03',
    'f3_effective_stress',
    'تنش مؤثر',
    'Effective Stress Principle',
    7
  ),
  makeFacultyEntry(
    FAC04_HIGHWAY_INTRO_PODCAST,
    'fac04',
    'f4_intro',
    'مبانی راهسازی',
    'Highway Engineering Basics',
    8
  ),
  makeFacultyEntry(
    FAC05_CONCRETE_INTRO_PODCAST,
    'fac05',
    'f5_cement_agg',
    'مبانی بتن، تولید سیمان و تیپ‌های سیمان',
    'Concrete Fundamentals, Cement & Types',
    9
  ),
  makeFacultyEntry(
    FAC06_STEEL_INTRO_PODCAST,
    'fac06',
    'f6_intro_fundamentals',
    'مبانی سازه‌های فولادی، مسیر بار و نقشه‌خوانی',
    'Steel Structures Fundamentals, Load Path & Drawings',
    10
  ),
  makeFacultyEntry(
    FAC06_STEEL_DESIGN_PODCAST,
    'fac06',
    'f6_design_philosophy',
    'فلسفه طراحی، حالات حدی و LRFD در برابر ASD',
    'Design Philosophy, Limit States & LRFD vs. ASD',
    11
  ),
  makeFacultyEntry(
    FAC07_EARTHQUAKE_INTRO_PODCAST,
    'fac07',
    'f7_seismology',
    'مبانی زلزله‌شناسی',
    'Fundamentals of Seismology',
    12
  ),
  makeFacultyEntry(
    FAC08_WATER_INTRO_PODCAST,
    'fac08',
    'f8_water_zero',
    'فیزیک و شیمی آب از صفر و زبان واحدها',
    'Water Physics/Chemistry from Zero & Units',
    13
  ),
  makeFacultyEntry(
    FAC09_SURVEYING_INTRO_PODCAST,
    'fac09',
    'f9_basics',
    'مبانی نقشه‌برداری',
    'Surveying Fundamentals & Error Theory',
    14
  ),
  makeFacultyEntry(
    FAC09_SURVEYING_LIDAR_PODCAST,
    'fac09',
    'f9_photogram',
    'فتوگرامتری',
    'Photogrammetry & UAV Mapping',
    15
  ),
  makeFacultyEntry(
    FAC10_CONSTRUCTION_INTRO_PODCAST,
    'fac10',
    'f10_execution',
    'نظام فنی و اجرایی و مبانی مدیریت ساخت',
    'Construction Lifecycle, Actors & Delivery Models',
    16
  ),
  makeFacultyEntry(
    FAC10_CONSTRUCTION_ROADMAP_PODCAST,
    'fac10',
    'f10_planning',
    'شبکه PDM/AON، تقویم، گذرهای CPM و ریسک PERT',
    'PDM/AON Networks, Calendars, CPM Float & PERT',
    17
  ),
  makeFacultyEntry(
    FAC11_SPECIAL_INTRO_PODCAST,
    'fac11',
    'f11_tall',
    'سازه‌های بلند',
    'Tall Buildings & Lateral Systems',
    18
  ),
  makeFacultyEntry(
    FAC13_ENGLISH_INTRO_PODCAST,
    'fac13',
    'eng_g_pre_a1_01',
    'بنیادهای انگلیسی: آواشناسی IPA و ارتباط پایه',
    'Foundations: IPA Sounds, Verb "to be" & Campus Survival',
    19
  ),
  makeFacultyEntry(
    FAC13_ENGLISH_TERMS_PODCAST,
    'fac13',
    'eng_esp_str_01',
    'انگلیسی تخصصی سازه، بتن‌آرمه، فولاد و زلزله',
    'Structural Mechanics, RC/Steel & Seismic English',
    20
  ),

  makeFacultyEntry(FAC12_MATH_DERIVATIVE_PODCAST, 'fac12', 'f12_b2', 'B2 · مشتق، قواعد مشتق‌گیری و مشتق ضمنی/مراتب بالا', 'B2 · Derivatives, Rules & Higher-Order', 21),
  makeFacultyEntry(FAC01_TRUSSES_PODCAST, 'fac01', 'f1_trusses', 'خرپاها', 'Trusses', 22),
  makeFacultyEntry(FAC02_NVM_BEAMS_PODCAST, 'fac02', 'f2_det_beams_nvm', 'تیرهای معین، گربر و نمودارهای N-V-M و تغییرشکل', 'Determinate Beams, Gerber & N-V-M / Deflection', 23),
  makeFacultyEntry(FAC03_GEOTECH_SHEAR_PODCAST, 'fac03', 'f3_shear_strength', 'مقاومت برشی خاک', 'Shear Strength & Mohr-Coulomb', 24),
  makeFacultyEntry(FAC04_FLEXIBLE_PAVEMENT_PODCAST, 'fac04', 'f4_flex_pave', 'روسازی انعطاف‌پذیر', 'Flexible Pavement Design', 25),
  makeFacultyEntry(FAC05_RC_BEAM_FLEXURE_PODCAST, 'fac05', 'f5_beam_design', 'تحلیل و طراحی خمشی تیر (مستطیلی، T و دوبل‌آرماتوره)', 'RC Beam Flexural Design (Rect, T-Beam & Doubly Reinforced)', 26),
  makeFacultyEntry(FAC12_MATH_DEFINITE_INTEGRAL_PODCAST, 'fac12', 'f12_b5', 'B5 · انتگرال معین، قضیه بنیادی و کاربردهای تجمعی', 'B5 · Definite Integrals & Civil Applications', 27),
  makeFacultyEntry(FAC01_BEAM_BENDING_PODCAST, 'fac01', 'f1_bending', 'خمش تیرها', 'Beam Bending', 28),
  makeFacultyEntry(FAC02_SLOPE_DEFLECTION_PODCAST, 'fac02', 'f2_slope_deflection', 'روش شیب و افت', 'Slope-Deflection Method', 29),
  makeFacultyEntry(FAC06_STEEL_BUCKLING_PODCAST, 'fac06', 'f6_compression', 'اعضای فشاری و کمانش کلی و موضعی', 'Compression Members & Buckling', 30),
  makeFacultyEntry(FAC08_FLUID_BERNOULLI_PODCAST, 'fac08', 'f8_fluids', 'مکانیک سیالات', 'Fluid Mechanics', 31),
  makeFacultyEntry(FAC11_BRIDGES_PODCAST, 'fac11', 'f11_bridges', 'پل‌سازی', 'Bridge Engineering Systems', 32),
  makeFacultyEntry(FAC03_GEOTECH_BEARING_PODCAST, 'fac03', 'f3_bearing', 'ظرفیت باربری پی', 'Bearing Capacity of Foundations', 33),
  makeFacultyEntry(FAC04_GEOMETRIC_DESIGN_PODCAST, 'fac04', 'f4_geometric', 'طراحی هندسی راه', 'Geometric Design of Highways', 34),
  makeFacultyEntry(FAC05_RC_SHEAR_TORSION_PODCAST, 'fac05', 'f5_shear_torsion', 'برش و پیچش تیر بتن‌آرمه', 'Shear and Torsion in RC Beams', 35),
  makeFacultyEntry(FAC10_CPM_PERT_PODCAST, 'fac10', 'f10_cpm_pert', 'برنامه‌ریزی CPM و PERT', 'CPM and PERT Scheduling', 36),
  makeFacultyEntry(FAC09_LEVELING_PODCAST, 'fac09', 'f9_leveling', 'ترازیابی', 'Leveling', 37),
  makeFacultyEntry(FAC12_MATH_ODE_PODCAST, 'fac12', 'f12_e1', 'E1 · مدل‌سازی با ODE و معادلات مرتبه اول', 'E1 · ODE Modeling & First-Order ODEs', 38),
  makeFacultyEntry(FAC01_EQUILIBRIUM_PODCAST, 'fac01', 'f1_equilibrium', 'تعادل ذرات و اجسام صلب', 'Equilibrium of Particles & Rigid Bodies', 39),
  makeFacultyEntry(FAC02_INFLUENCE_LINES_PODCAST, 'fac02', 'f2_influence_lines', 'خطوط تأثیر، مولر–برسلو و بارهای متحرک پل', 'Influence Lines, Müller–Breslau & Moving Loads', 40),
  makeFacultyEntry(FAC03_GEOTECH_CONSOLIDATION_PODCAST, 'fac03', 'f3_consolidation', 'تحکیم', '1D Consolidation', 41),
  makeFacultyEntry(FAC04_TRAFFIC_FLOW_PODCAST, 'fac04', 'f4_traffic', 'مهندسی ترافیک', 'Traffic Flow Theory', 42),
  makeFacultyEntry(FAC06_STEEL_TENSION_PODCAST, 'fac06', 'f6_tension', 'اعضای کششی', 'Tension Members & Net Area', 43),
  makeFacultyEntry(FAC08_HYDROLOGY_PODCAST, 'fac08', 'f8_hydrology', 'هیدرولوژی', 'Engineering Hydrology', 44),
  makeFacultyEntry(FAC05_RC_COLUMN_PM_PODCAST, 'fac05', 'f5_col_design', 'طراحی ستون کوتاه/لاغر، پوش P–M و خمش دومحوره', 'Short/Slender RC Columns & P–M Envelope', 45),
  makeFacultyEntry(FAC07_RESPONSE_SPECTRUM_PODCAST, 'fac07', 'f7_spectrum', 'طیف پاسخ', 'Elastic & Inelastic Response Spectra', 46),
  makeFacultyEntry(FAC09_TRAVERSING_PODCAST, 'fac09', 'f9_traversing', 'پیمایش', 'Traversing & Coordinate Adjustment', 47),
  makeFacultyEntry(FAC10_EVM_CONTROL_PODCAST, 'fac10', 'f10_control', 'ارزش کسب‌شده (EVM) و کنترل پروژه', 'EVM Control & Delay Analysis', 48),
  makeFacultyEntry(FAC11_COASTAL_PODCAST, 'fac11', 'f11_coastal', 'مهندسی سواحل', 'Coastal Engineering', 49),
  makeFacultyEntry(FAC14_PHYSICS_NEWTON_PODCAST, 'fac14', 'f12_physics1_newton', 'فیزیک ۱: قوانین نیوتن، اصطکاک و تعادل', 'Physics I: Newton’s Laws, Friction & Equilibrium', 50),
  makeFacultyEntry(FAC01_STRESS_STRAIN_PODCAST, 'fac01', 'f1_stress_strain', 'تنش و کرنش', 'Stress & Strain', 51),
  makeFacultyEntry(FAC02_MATRIX_ANALYSIS_PODCAST, 'fac02', 'f2_matrix', 'تحلیل ماتریسی سازه‌ها', 'Matrix Structural Analysis', 52),
  makeFacultyEntry(FAC03_LATERAL_EARTH_PRESSURE_PODCAST, 'fac03', 'f3_lateral_pressure', 'فشار جانبی خاک و دیوار حائل', 'Lateral Earth Pressure & Retaining Walls', 53),
  makeFacultyEntry(FAC05_RC_SLAB_PUNCHING_PODCAST, 'fac05', 'f5_slab_design', 'دال یک‌طرفه/دوطرفه، دال تخت و برش پانچ', 'RC Slabs, Flat Plate & Punching Shear', 54),
  makeFacultyEntry(FAC06_STEEL_BEAM_LTB_PODCAST, 'fac06', 'f6_beams', 'طراحی تیر فولادی و کمانش جانبی-پیچشی', 'Steel Beam Design & Lateral-Torsional Buckling', 55),
  makeFacultyEntry(FAC08_OPEN_CHANNEL_PODCAST, 'fac08', 'f8_open_channel', 'جریان در کانال‌ها', 'Open Channel Flow', 56),
  makeFacultyEntry(FAC04_RIGID_PAVEMENT_PODCAST, 'fac04', 'f4_rigid_pave', 'روسازی صلب', 'Rigid Concrete Pavement', 57),
  makeFacultyEntry(FAC11_TUNNELS_PODCAST, 'fac11', 'f11_tunnels', 'تونل', 'Tunnel Engineering', 58),
  makeFacultyEntry(FAC09_GNSS_RTK_PODCAST, 'fac09', 'f9_gnss', 'GPS و GNSS', 'GPS / GNSS & RTK Positioning', 59),
  makeFacultyEntry(FAC12_MATH_ODE_SECOND_ORDER_PODCAST, 'fac12', 'f12_e2', 'E2 · معادلات دیفرانسیل مرتبه دوم با ضرایب ثابت و تشدید', 'E2 · Second-Order ODEs, Damping & Resonance', 60),
  makeFacultyEntry(FAC01_TORSION_PODCAST, 'fac01', 'f1_torsion', 'پیچش', 'Torsion', 61),
  makeFacultyEntry(FAC10_COST_CASHFLOW_PODCAST, 'fac10', 'f10_cost', 'بودجه، جریان نقدی، تعهدات و کنترل انحرافات', 'Budgeting, Cash Flow, Commitments & Variances', 62),
  makeFacultyEntry(FAC06_STEEL_CONNECTIONS_PODCAST, 'fac06', 'f6_connections', 'اتصالات پیچ و جوش سازه‌های فولادی', 'Bolted & Welded Steel Connections', 63),
  makeFacultyEntry(FAC03_SLOPE_STABILITY_PODCAST, 'fac03', 'f3_slope_stability', 'پایداری شیب', 'Slope Stability', 64),
  makeFacultyEntry(FAC02_ENERGY_VIRTUAL_WORK_PODCAST, 'fac02', 'f2_energy_methods', 'روش‌های انرژی و کار مجازی', 'Energy Methods & Virtual Work', 65),
  makeFacultyEntry(FAC07_DUCTILITY_R_PODCAST, 'fac07', 'f7_ductility', 'رفتار غیرخطی، شکل‌پذیری (μ) و مبانی ضریب رفتار (R) در طراحی لرزه‌ای', 'Nonlinear Behaviour, Ductility (μ) & Response Modification Factor (R)', 66),
  makeFacultyEntry(FAC12_LINEAR_SYSTEMS_PODCAST, 'fac12', 'f12_d1', 'دستگاه معادلات خطی و ماتریس‌ها', 'Linear Systems & Matrices', 67),
  makeFacultyEntry(FAC08_PIPE_HYDRAULICS_PODCAST, 'fac08', 'f8_hydraulics', 'هیدرولیک', 'Hydraulics', 68),
  makeFacultyEntry(FAC01_MOHR_CIRCLE_PODCAST, 'fac01', 'f1_mohr', 'دایره مور', 'Mohr’s Circle (Stress & Strain)', 69),
  makeFacultyEntry(FAC05_RC_FOOTING_PODCAST, 'fac05', 'f5_footing', 'طراحی سازه‌ای پی‌های بتن‌آرمه (منفرد، نواری، گسترده و سرشمع)', 'RC Foundations & Footings (Isolated, Strip, Mat & Pile Caps)', 70),
  makeFacultyEntry(FAC05_PRESTRESSED_PODCAST, 'fac05', 'f5_prestressed', 'بتن پیش‌تنیده و پس‌کشیده، افت‌ها، متعادل‌سازی بار و پل‌های بتنی', 'Prestressed & Post-Tensioned Concrete, Losses & Bridges', 71),
  makeFacultyEntry(FAC10_CONTRACTS_4311_PODCAST, 'fac10', 'f10_contracts_4311', 'شرایط عمومی نشریه ۴۳۱۱ و همسان جدید EPC (۱۴۰۳/۳۷۰۳۰۹)', 'Pub. 4311 General Conditions & Updated EPC (1403/370309)', 72),
  makeFacultyEntry(FAC01_BEAM_DEFLECTION_PODCAST, 'fac01', 'f1_deflection', 'تغییرشکل تیرها', 'Beam Deflections', 73),
  makeFacultyEntry(FAC02_MOMENT_DISTRIBUTION_PODCAST, 'fac02', 'f2_moment_dist', 'روش توزیع لنگر', 'Moment Distribution (Hardy Cross)', 74),
  makeFacultyEntry(FAC03_PERMEABILITY_PODCAST, 'fac03', 'f3_permeability', 'نفوذپذیری', 'Permeability & Darcy Law', 75),
  makeFacultyEntry(FAC05_CONCRETE_DURABILITY_PODCAST, 'fac05', 'f5_durability', 'دوام و آسیب‌شناسی بتن', 'Concrete Durability & Pathology', 76),
  makeFacultyEntry(FAC08_WASTEWATER_TREATMENT_PODCAST, 'fac08', 'f8_ww_treat', 'تصفیه فاضلاب', 'Wastewater Treatment', 77),
  makeFacultyEntry(FAC03_DEEP_FOUNDATIONS_PILES_PODCAST, 'fac03', 'f3_deep_fdn', 'پی‌های عمیق، شمع‌های تکی و گروه شمع', 'Deep Foundations, Single Piles & Pile Groups', 78),
  makeFacultyEntry(FAC04_MARSHALL_ASPHALT_MIX_PODCAST, 'fac04', 'f4_mix_lab', 'آزمایشگاه آسفالت (مارشال/سوپرپیو)، بتن روسازی، CBR و NDT', 'HMA Mix Design (Marshall/Superpave), PCC, CBR & NDT Lab', 79),
  makeFacultyEntry(FAC12_FOURIER_LAPLACE_PODCAST, 'fac12', 'f12_f3', 'F3 · تبدیل فوریه، طیف فرکانسی زلزله و لاپلاس پیشرفته', 'F3 · Fourier Transform, Seismic Spectra & Advanced Laplace', 80),
  makeFacultyEntry(FAC02_PORTAL_CANTILEVER_FRAME_PODCAST, 'fac02', 'f2_frame_analysis', 'تحلیل قاب معین و قوس سه‌مفصلی (مرتبه اول)', 'Determinate Frames & 3-Hinged Arches (1st Order)', 81),
];

const FAC07_META = FACULTY_META_MAP.get('fac07')!;

const CHOPRA_ENTRIES: readonly PodcastCatalogEntry[] = CHOPRA_ALL_AUDIO_EPISODES.map((episode, idx) => {
  const chNum = idx + 1;
  const padded = String(chNum).padStart(2, '0');
  const lessonId = `f7_ch${padded}`;
  const lessonTitleFa = `دینامیک سازه چوپرا · فصل ${chNum.toLocaleString('fa-IR')}`;
  const lessonTitleEn = `Chopra Dynamics · Chapter ${chNum}`;
  const episodeLabel = `Ch. ${padded}`;
  return {
    id: episode.id,
    episode,
    series: 'chopra' as const,
    facultyId: FAC07_META.id,
    facultyCode: FAC07_META.code,
    facultyTitleFa: FAC07_META.titleFa,
    facultyTitleEn: FAC07_META.titleEn,
    lessonId,
    lessonTitleFa,
    lessonTitleEn,
    episodeLabel,
    durationSec: episode.defaultDurationSec,
    durationText: formatAudioTime(episode.defaultDurationSec),
    chapterCount: episode.chapters.length,
    hasApproximateChapters: Boolean(episode.approximateChapters),
    order: 100 + chNum,
    searchText: buildSearchText(episode, FAC07_META, lessonTitleFa, lessonTitleEn, episodeLabel),
  };
});

export const PODCAST_CATALOG: readonly PodcastCatalogEntry[] = [
  ...FACULTY_INTRO_ENTRIES,
  ...CHOPRA_ENTRIES,
];

export const PODCAST_TOTAL_COUNT = PODCAST_CATALOG.length;
export const PODCAST_FACULTIES_SERIES_COUNT = FACULTY_INTRO_ENTRIES.length;
export const PODCAST_CHOPRA_SERIES_COUNT = CHOPRA_ENTRIES.length;

export const PODCAST_TOTAL_DURATION_SEC = PODCAST_CATALOG.reduce(
  (sum, item) => sum + item.durationSec,
  0
);

export function getPodcastById(id: string | null | undefined): PodcastCatalogEntry | null {
  if (!id) return null;
  return PODCAST_CATALOG.find((item) => item.id === id) ?? null;
}

export function formatTotalListeningDuration(totalSec: number, isFa: boolean): string {
  const safe = Number.isFinite(totalSec) && totalSec > 0 ? Math.round(totalSec) : 0;
  const totalMins = Math.round(safe / 60);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (isFa) {
    if (hours === 0) return `${mins.toLocaleString('fa-IR')} دقیقه`;
    if (mins === 0) return `${hours.toLocaleString('fa-IR')} ساعت`;
    return `${hours.toLocaleString('fa-IR')} ساعت و ${mins.toLocaleString('fa-IR')} دقیقه`;
  }
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export interface PodcastFilterCriteria {
  query: string;
  tab: PodcastFilterTab;
  facultyId: string;
  savedIds: ReadonlySet<string>;
  listenedIds: ReadonlySet<string>;
}

export function filterPodcastCatalog(
  items: readonly PodcastCatalogEntry[],
  criteria: PodcastFilterCriteria
): PodcastCatalogEntry[] {
  const tokens = criteria.query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  return items.filter((item) => {
    if (criteria.tab === 'faculties' && item.series !== 'faculties') return false;
    if (criteria.tab === 'chopra' && item.series !== 'chopra') return false;
    if (criteria.tab === 'saved' && !criteria.savedIds.has(item.id)) return false;
    if (criteria.tab === 'listened' && !criteria.listenedIds.has(item.id)) return false;
    if (criteria.facultyId !== 'all' && item.facultyId !== criteria.facultyId) return false;
    if (tokens.length > 0 && !tokens.every((tok) => item.searchText.includes(tok))) return false;
    return true;
  });
}

export function getAdjacentPodcasts(
  list: readonly PodcastCatalogEntry[],
  currentId: string
): { prev: PodcastCatalogEntry | null; next: PodcastCatalogEntry | null } {
  const idx = list.findIndex((item) => item.id === currentId);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? list[idx - 1] : null,
    next: idx < list.length - 1 ? list[idx + 1] : null,
  };
}

export function normalizePodcastLibraryState(raw: unknown): PodcastLibraryState {
  const validIds = new Set(PODCAST_CATALOG.map((item) => item.id));
  if (!raw || typeof raw !== 'object') {
    return { lastEpisodeId: null, listenedIds: [], savedIds: [] };
  }
  const obj = raw as Record<string, unknown>;
  const lastEpisodeId =
    typeof obj.lastEpisodeId === 'string' && validIds.has(obj.lastEpisodeId)
      ? obj.lastEpisodeId
      : null;
  const toUniqueValid = (value: unknown): string[] => {
    if (!Array.isArray(value)) return [];
    const out = new Set<string>();
    for (const entry of value) {
      if (typeof entry === 'string' && validIds.has(entry)) out.add(entry);
    }
    return [...out];
  };
  return {
    lastEpisodeId,
    listenedIds: toUniqueValid(obj.listenedIds),
    savedIds: toUniqueValid(obj.savedIds),
  };
}
