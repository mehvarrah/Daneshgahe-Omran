/**
 * Civil Engineering Digital University — 14-Faculty Structural Registry
 *
 * Pure architectural catalog separating faculty/subtopic hierarchy from UI components.
 * Links existing MecMovies 4.1 modules, calculators, 3D labs, and appendices canonically
 * without duplicating any component or altering existing module IDs / routes.
 */

import type {
  AnimationSceneId,
  AssignmentTab,
  CalculatorId,
  ConcreteModeId,
  ConstructionModeId,
  GeotechModeId,
  HighwayModeId,
  SeismicModeId,
  SpecialStructuresModeId,
  StaticsModeId,
  SteelModeId,
  StructuralLabModeId,
  SurveyingModeId,
  WaterEnvModeId,
} from '../contracts/calculator_modes';

export type FacultyId =
  | 'fac01'
  | 'fac02'
  | 'fac03'
  | 'fac04'
  | 'fac05'
  | 'fac06'
  | 'fac07'
  | 'fac08'
  | 'fac09'
  | 'fac10'
  | 'fac11'
  | 'fac12'
  | 'fac13'
  | 'fac14';

export type AppendixTabId =
  | 'deflections'
  | 'centroids'
  | 'inertia'
  | 'composite'
  | 'steel_shapes'
  | 'materials'
  | 'equations';

export type FacultyAssetTarget =
  | { kind: 'intro' }
  | { kind: 'chapter'; chapterId: string }
  | { kind: 'calculator'; calcId: CalculatorId; staticsMode?: StaticsModeId; structuralMode?: StructuralLabModeId; geotechMode?: GeotechModeId; highwayMode?: HighwayModeId; concreteMode?: ConcreteModeId; steelMode?: SteelModeId; seismicMode?: SeismicModeId; waterMode?: WaterEnvModeId; surveyingMode?: SurveyingModeId; constructionMode?: ConstructionModeId; specialMode?: SpecialStructuresModeId }
  | { kind: 'advanced'; topicId: string }
  | { kind: 'appendix'; tab: AppendixTabId }
  | { kind: 'animation'; sceneId: AnimationSceneId }
  | { kind: 'assignments'; tab: AssignmentTab }
  | {
      kind: 'english_lab';
      tab:
        | 'smart_coach'
        | 'glossary'
        | 'review_studio'
        | 'msc_1264'
        | 'placement'
        | 'library'
        | 'skill_tree';
    };

export interface FacultyAssetLink {
  id: string;
  labelFa: string;
  labelEn: string;
  badge: string;
  isPrimaryHome?: boolean;
  target: FacultyAssetTarget;
}

export interface FacultySubtopic {
  id: string;
  titleFa: string;
  titleEn: string;
  status: 'active' | 'shared_tool' | 'upcoming';
  targetPhase: number;
  linkedAssetId?: string;
  hasLesson?: boolean;
  lessonId?: string;
  track?:
    | 'concrete_tech'
    | 'rc_design'
    | 'chopra_part1'
    | 'chopra_part2'
    | 'chopra_part3'
    | 'chopra_appendices'
    | 'applied_seismic'
    | 'legacy_bridge'
    | 'math_track_a'
    | 'math_track_b'
    | 'math_track_c'
    | 'math_track_d'
    | 'math_track_e'
    | 'math_track_f'
    | 'math_track_g'
    | 'math_track_h'
    | 'math_track_i'
    | 'math_track_j'
    | 'math_track_k'
    | 'eng_general'
    | 'eng_esp'
    | 'eng_msc'
    | 'water_group_a'
    | 'water_group_b'
    | 'water_group_c'
    | 'water_group_d'
    | 'water_group_e'
    | 'water_group_f'
    | 'water_group_g'
    | 'msc_graduate';
}

export type FacultyReadiness = 'active' | 'partial' | 'roadmap';

export interface UniversityFaculty {
  id: FacultyId;
  num: number;
  code: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  accentColor: 'teal' | 'sky' | 'amber' | 'emerald' | 'violet' | 'cyan' | 'rose' | 'indigo' | 'slate';
  readiness: FacultyReadiness;
  targetPhase: number;
  subtopics: FacultySubtopic[];
  canonicalAssets: FacultyAssetLink[];
}

export const UNIVERSITY_FACULTIES: UniversityFaculty[] = [
  {
    id: 'fac01',
    num: 1,
    code: 'CE-100',
    titleFa: 'استاتیک و مقاومت مصالح',
    titleEn: 'Statics & Mechanics of Materials',
    summaryFa:
      'پایه علمی تحلیل تنش، کرنش، پیچش، خمش، برش، تغییرشکل تیرها، دایره مور و معیارهای شکست (شامل تمام ۱۶ فصل و ۱۶۴ ماژول تعاملی پایه).',
    summaryEn:
      'Core foundation covering equilibrium, stress, strain, torsion, bending, shear, beam deflections, Mohr’s circle, and failure criteria (all 16 foundation chapters & 164 interactive modules).',
    accentColor: 'teal',
    readiness: 'active',
    targetPhase: 2,
    subtopics: [
      { id: 'f1_statics_basics', titleFa: 'مبانی استاتیک', titleEn: 'Statics Fundamentals', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_statics', hasLesson: true },
      { id: 'f1_vectors', titleFa: 'بردارها و تجزیه نیروها', titleEn: 'Vectors & Force Resolution', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_statics', hasLesson: true },
      { id: 'f1_moments', titleFa: 'گشتاور و زوج نیرو', titleEn: 'Moments & Force Couples', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_statics_mom', hasLesson: true },
      { id: 'f1_equilibrium', titleFa: 'تعادل ذرات و اجسام صلب', titleEn: 'Equilibrium of Particles & Rigid Bodies', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_statics_eq', hasLesson: true },
      { id: 'f1_trusses', titleFa: 'خرپاها', titleEn: 'Trusses', status: 'active', targetPhase: 2, linkedAssetId: 'f1_frame2d', hasLesson: true },
      { id: 'f1_frames_machines', titleFa: 'قاب‌ها و ماشین‌ها', titleEn: 'Frames & Machines', status: 'active', targetPhase: 2, linkedAssetId: 'f1_frame2d', hasLesson: true },
      { id: 'f1_friction', titleFa: 'اصطکاک', titleEn: 'Friction', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_statics_fric', hasLesson: true },
      { id: 'f1_centroid', titleFa: 'مرکز سطح و مرکز جرم', titleEn: 'Centroid & Center of Mass', status: 'active', targetPhase: 2, linkedAssetId: 'f1_app_centroids', hasLesson: true },
      { id: 'f1_inertia', titleFa: 'ممان اینرسی سطح', titleEn: 'Moment of Inertia of Area', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_inertia', hasLesson: true },
      { id: 'f1_virtual_work', titleFa: 'کار مجازی و پایداری تعادل', titleEn: 'Virtual Work & Equilibrium Stability', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_statics_eq', hasLesson: true },
      { id: 'f1_load_path', titleFa: 'مسیر انتقال بار و مطالعات موردی', titleEn: 'Structural Load Path & Case Studies', status: 'active', targetPhase: 2, linkedAssetId: 'f1_frame2d', hasLesson: true },
      { id: 'f1_stress_strain', titleFa: 'تنش و کرنش', titleEn: 'Stress & Strain', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch01' },
      { id: 'f1_hooke', titleFa: 'قانون هوک', titleEn: "Hooke's Law & Material Properties", status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch03' },
      { id: 'f1_axial', titleFa: 'بارگذاری محوری', titleEn: 'Axial Loading & Deformation', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch05' },
      { id: 'f1_torsion', titleFa: 'پیچش', titleEn: 'Torsion', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch06' },
      { id: 'f1_bending', titleFa: 'خمش تیرها', titleEn: 'Beam Bending', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch08' },
      { id: 'f1_vm', titleFa: 'نیروی برشی و لنگر خمشی', titleEn: 'Shear Force & Bending Moment', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch07' },
      { id: 'f1_deflection', titleFa: 'تغییرشکل تیرها', titleEn: 'Beam Deflections', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch10' },
      { id: 'f1_buckling', titleFa: 'کمانش ستون‌ها', titleEn: 'Column Buckling', status: 'active', targetPhase: 2, linkedAssetId: 'f1_adv_buckling' },
      { id: 'f1_mohr', titleFa: 'دایره مور', titleEn: "Mohr's Circle (Stress & Strain)", status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch12' },
      { id: 'f1_failure', titleFa: 'معیارهای شکست', titleEn: 'Failure & Yield Criteria', status: 'active', targetPhase: 2, linkedAssetId: 'f1_adv_failure' },
    ],
    canonicalAssets: [
      { id: 'f1_calc_statics', labelFa: 'آزمایشگاه استاتیک: برآیند بردارهای نیرو', labelEn: 'Statics Lab: 2D Force Resultants', badge: 'Statics Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'statics_lab', staticsMode: 'resultant' } },
      { id: 'f1_calc_statics_mom', labelFa: 'آزمایشگاه استاتیک: گشتاور وارینیون و زوج نیرو', labelEn: 'Statics Lab: Moment & Force Couple', badge: 'Statics Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'statics_lab', staticsMode: 'moment_couple' } },
      { id: 'f1_calc_statics_eq', labelFa: 'آزمایشگاه استاتیک: تعادل جسم صلب و واکنش تکیه‌گاه', labelEn: 'Statics Lab: Rigid-Body Equilibrium', badge: 'Statics Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'statics_lab', staticsMode: 'rigid_eq' } },
      { id: 'f1_calc_statics_fric', labelFa: 'آزمایشگاه استاتیک: اصطکاک خشک کولمب روی سطح شیب‌دار', labelEn: 'Statics Lab: Coulomb Dry Friction', badge: 'Statics Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'statics_lab', staticsMode: 'friction' } },
      { id: 'f1_intro', labelFa: 'مقدمه: مقاومت مصالح چیست؟', labelEn: 'Ch. 0: What Is Mechanics of Materials?', badge: 'Ch.0', isPrimaryHome: true, target: { kind: 'intro' } },
      { id: 'f1_ch01', labelFa: 'فصل ۱: تنش (۱۳ ماژول)', labelEn: 'Ch. 1: Stress (13 Modules)', badge: 'Ch.1', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch01' } },
      { id: 'f1_ch02', labelFa: 'فصل ۲: کرنش (۵ ماژول)', labelEn: 'Ch. 2: Strain (5 Modules)', badge: 'Ch.2', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch02' } },
      { id: 'f1_ch03', labelFa: 'فصل ۳: خواص مکانیکی مصالح و آزمایش کشش', labelEn: 'Ch. 3: Mechanical Properties & Tensile Lab', badge: 'Ch.3', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch03' } },
      { id: 'f1_ch04', labelFa: 'فصل ۴: مفاهیم طراحی و ضریب اطمینان', labelEn: 'Ch. 4: Design Concepts & Factor of Safety', badge: 'Ch.4', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch04' } },
      { id: 'f1_ch05', labelFa: 'فصل ۵: تغییرشکل محوری و حرارتی (۱۵ ماژول)', labelEn: 'Ch. 5: Axial Deformation (15 Modules)', badge: 'Ch.5', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch05' } },
      { id: 'f1_ch06', labelFa: 'فصل ۶: پیچش شفت‌ها (۲۴ ماژول)', labelEn: 'Ch. 6: Torsion (24 Modules)', badge: 'Ch.6', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch06' } },
      { id: 'f1_ch07', labelFa: 'فصل ۷: تعادل تیرها و کاتالوگ ۴۸ تیر', labelEn: 'Ch. 7: Equilibrium of Beams & 48 Beams', badge: 'Ch.7', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch07' } },
      { id: 'f1_ch08', labelFa: 'فصل ۸: خمش خالص و مرکب (۲۳ ماژول)', labelEn: 'Ch. 8: Bending (23 Modules)', badge: 'Ch.8', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch08' } },
      { id: 'f1_ch09', labelFa: 'فصل ۹: تنش برشی عرضی و شار برشی (۱۳ ماژول)', labelEn: 'Ch. 9: Transverse Shear Stress (13 Modules)', badge: 'Ch.9', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch09' } },
      { id: 'f1_ch10', labelFa: 'فصل ۱۰: خیز و تغییرشکل تیرها (۱۴ ماژول)', labelEn: 'Ch. 10: Beam Deflections (14 Modules)', badge: 'Ch.10', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch10' } },
      { id: 'f1_ch11', labelFa: 'فصل ۱۱: تیرهای نامعین استاتیکی (۴ ماژول)', labelEn: 'Ch. 11: Statically Indeterminate Beams (4 Modules)', badge: 'Ch.11', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch11' } },
      { id: 'f1_ch12', labelFa: 'فصل ۱۲: تبدیل تنش و دایره مور (۱۹ ماژول)', labelEn: 'Ch. 12: Stress Transformations (19 Modules)', badge: 'Ch.12', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch12' } },
      { id: 'f1_ch13', labelFa: 'فصل ۱۳: تبدیل کرنش و رُزت‌ها (۷ ماژول)', labelEn: 'Ch. 13: Strain Transformations (7 Modules)', badge: 'Ch.13', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch13' } },
      { id: 'f1_ch14', labelFa: 'فصل ۱۴: مخازن تحت فشار جدارنازک (۵ ماژول)', labelEn: 'Ch. 14: Thin-Walled Pressure Vessels (5 Modules)', badge: 'Ch.14', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch14' } },
      { id: 'f1_ch15', labelFa: 'فصل ۱۵: بارگذاری ترکیبی (۷ ماژول)', labelEn: 'Ch. 15: Combined Loads (7 Modules)', badge: 'Ch.15', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch15' } },
      { id: 'f1_ch16', labelFa: 'فصل ۱۶: پیوست‌های مرکز سطح و ممان اینرسی', labelEn: 'Ch. 16: Appendices Modules (6 Modules)', badge: 'Ch.16', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch16' } },
      { id: 'f1_calc_axial', labelFa: 'ماشین‌حساب تنش محوری، کرنش و پیچش', labelEn: 'Axial, Strain & Torsion Calculators', badge: 'SI Solvers', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'axial_stress' } },
      { id: 'f1_calc_inertia', labelFa: 'محاسبه‌گر ممان اینرسی و مدول مقطع', labelEn: 'Moment of Inertia & Section Calculator', badge: 'Section Props', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'section_inertia' } },
      { id: 'f1_calc_mohr', labelFa: 'ماشین‌حساب تبدیل تنش و دایره مور', labelEn: "Mohr's Circle Calculator", badge: 'Mohr Circle', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'stress_transform' } },
      { id: 'f1_adv_buckling', labelFa: 'مبحث پیشرفته: کمانش ستون‌ها و فرمول سکانت', labelEn: 'Advanced: Column Buckling & Secant Formula', badge: 'Adv.01', isPrimaryHome: true, target: { kind: 'advanced', topicId: 'buckling_columns' } },
      { id: 'f1_adv_failure', labelFa: 'مبحث پیشرفته: تئوری‌های گسیختگی و شکست', labelEn: 'Advanced: Failure Theories & Fracture', badge: 'Adv.07', isPrimaryHome: true, target: { kind: 'advanced', topicId: 'failure_theories' } },
      { id: 'f1_app_centroids', labelFa: 'ضمائم A–E و سازنده مقطع مرکب', labelEn: 'Appendices A–E & Composite Builder', badge: 'App.A–E', isPrimaryHome: true, target: { kind: 'appendix', tab: 'centroids' } },
      { id: 'f1_anim_studio', labelFa: 'استودیو سه‌بعدی آزمایش کشش و تغییرشکل', labelEn: '3D Tension & Material Lab Studio', badge: '3D Lab', isPrimaryHome: true, target: { kind: 'animation', sceneId: 'material_lab' } },
      { id: 'f1_frame2d', labelFa: 'تحلیلگر قاب و خرپای دوبعدی (ابزار مشترک)', labelEn: '2D Frame & Truss Analyzer (Shared)', badge: 'Shared FEM', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'frame_2d' } },
      { id: 'f1_solved', labelFa: 'بانک ۳۴ مسئله حل‌شده و ۲۲ سوال آزمون', labelEn: '34 Solved Problems & 22 Exam Questions', badge: 'Practice', isPrimaryHome: true, target: { kind: 'assignments', tab: 'solved' } },
    ],
  },
  {
    id: 'fac02',
    num: 2,
    code: 'CE-200',
    titleFa: 'تحلیل سازه',
    titleEn: 'Structural Analysis',
    summaryFa:
      'تحلیل سازه‌های معین و نامعین استاتیکی، خرپا و قاب، روش‌های انرژی و کار مجازی، تحلیل ماتریسی، مبانی اجزای محدود و تحلیل مرتبه دوم P-Δ.',
    summaryEn:
      'Determinate & indeterminate structures, trusses, frames, energy & virtual work methods, matrix stiffness analysis, FEM basics, and 2nd-order P-Δ analysis.',
    accentColor: 'sky',
    readiness: 'active',
    targetPhase: 3,
    subtopics: [
      { id: 'f2_intro_foundations', titleFa: 'مبانی تحلیل سازه از صفر: مسیر بار، بارها و تکیه‌گاه‌ها', titleEn: 'Intro from Zero: Load Paths, Loads & Supports (SA-101)', status: 'active', targetPhase: 3, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_prereq_review', titleFa: 'مرور یکپارچه پیش‌نیازها (بردار، FBD، هوک، دیفرانسیل، ماتریس)', titleEn: 'Integrated Prerequisites Review (SA-102)', status: 'active', targetPhase: 3, linkedAssetId: 'f2_ch07_shared', hasLesson: true },
      { id: 'f2_det_indet', titleFa: 'سازه‌های معین و نامعین', titleEn: 'Determinate & Indeterminate Structures', status: 'active', targetPhase: 3, linkedAssetId: 'f2_ch11', hasLesson: true },
      { id: 'f2_det_beams_nvm', titleFa: 'تیرهای معین، گربر و نمودارهای N-V-M و تغییرشکل', titleEn: 'Determinate Beams, Gerber & N-V-M / Deflection (SA-210)', status: 'active', targetPhase: 4, linkedAssetId: 'f2_ch07_shared', hasLesson: true },
      { id: 'f2_truss_analysis', titleFa: 'تحلیل خرپا (گره‌ها، مقاطع ریتر، اعضای صفر)', titleEn: 'Truss Analysis (Joints, Sections & Zero-Force)', status: 'active', targetPhase: 4, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_frame_analysis', titleFa: 'تحلیل قاب معین و قوس سه‌مفصلی (مرتبه اول)', titleEn: 'Determinate Frames & 3-Hinged Arches (1st Order)', status: 'active', targetPhase: 4, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_force_method', titleFa: 'روش نیرو', titleEn: 'Force Method (Consistent Deformation)', status: 'active', targetPhase: 5, linkedAssetId: 'f2_adv_energy', hasLesson: true },
      { id: 'f2_disp_method', titleFa: 'روش تغییرمکان', titleEn: 'Displacement Method', status: 'active', targetPhase: 5, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_slope_deflection', titleFa: 'روش شیب و افت', titleEn: 'Slope-Deflection Method', status: 'active', targetPhase: 5, linkedAssetId: 'f2_calc_slope', hasLesson: true },
      { id: 'f2_moment_dist', titleFa: 'روش توزیع لنگر', titleEn: 'Moment Distribution (Hardy Cross)', status: 'active', targetPhase: 5, linkedAssetId: 'f2_calc_hardy', hasLesson: true },
      { id: 'f2_energy_methods', titleFa: 'روش‌های انرژی (کار مجازی، بار واحد، کاستیلیانو و کمینه پتانسیل)', titleEn: 'Energy Methods (Virtual Work, Unit Load, Castigliano & Potential Energy)', status: 'active', targetPhase: 6, linkedAssetId: 'f2_adv_energy', hasLesson: true },
      { id: 'f2_influence_lines', titleFa: 'خطوط تأثیر، مولر–برسلو و بارهای متحرک پل (SA-206)', titleEn: 'Influence Lines, Müller–Breslau & Moving Load Envelopes (SA-206)', status: 'active', targetPhase: 8, linkedAssetId: 'f2_calc_il', hasLesson: true },
      { id: 'f2_matrix', titleFa: 'تحلیل ماتریسی سازه‌ها (ماتریس عضو، تبدیل مختصات [T] و مونتاژ [K])', titleEn: 'Matrix Structural Analysis (Element [k′], Transform [T] & Assembly [K])', status: 'active', targetPhase: 7, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_stiffness', titleFa: 'روش سختی مستقیم (قیود، فنرها، بازیابی نیرو و بدشرطی عددی)', titleEn: 'Direct Stiffness Method (BCs, Springs, Force Recovery & Conditioning)', status: 'active', targetPhase: 7, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_3d_structures', titleFa: 'سازه‌های سه‌بعدی و خاص (خرپا/قاب 6-DOF، قوس، کابل، برج بلند و سوله)', titleEn: '3D Space & Special Structures (6-DOF Frames, Arches, Cables, Tall & Portals)', status: 'active', targetPhase: 8, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_stability_buckling', titleFa: 'پایداری، کمانش اویلری، طول مؤثر و تحلیل مرتبه دوم P-Δ/P-δ (SA-310)', titleEn: 'Stability, Euler Buckling, K-Factors & 2nd-Order P-Δ/P-δ (SA-310)', status: 'active', targetPhase: 9, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_nonlinear_analysis', titleFa: 'تحلیل غیرخطی، مفصل پلاستیک، بارافزون (Pushover) و نیوتن–رافسون (SA-320)', titleEn: 'Nonlinear Analysis, Plastic Hinges, Pushover & Newton–Raphson (SA-320)', status: 'active', targetPhase: 9, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_structural_dynamics', titleFa: 'تحلیل دینامیکی سازه‌ها: SDOF، میرایی، دوهامل، مودهای MDOF و نیومارک–بتا (SA-401)', titleEn: 'Structural Dynamics: SDOF/MDOF, Damping, Duhamel & Newmark-β (SA-401)', status: 'active', targetPhase: 10, linkedAssetId: 'f2_calc_seismic', hasLesson: true },
      { id: 'f2_seismic_analysis', titleFa: 'تحلیل لرزه‌ای: طیف پاسخ، مشارکت مودها (SRSS/CQC)، پیچش و مرز طراحی (SA-402)', titleEn: 'Seismic Analysis: Spectra, Modal Participation, Torsion & Code Boundaries (SA-402)', status: 'active', targetPhase: 10, linkedAssetId: 'f2_calc_seismic', hasLesson: true },
      { id: 'f2_fem_basics', titleFa: 'مبانی روش اجزای محدود (توابع شکل، گسسته‌سازی و همگرایی مش) (SA-410)', titleEn: 'Finite Element Method Basics: Shape Functions & Mesh Convergence (SA-410)', status: 'active', targetPhase: 11, linkedAssetId: 'f2_adv_fem', hasLesson: true },
      { id: 'f2_software_workflows', titleFa: 'گردش کار نرم‌افزارهای تحلیل سازه (ETABS, SAP2000, OpenSees, ABAQUS) و ممیزی (SA-412)', titleEn: 'Structural Software Workflows (ETABS, SAP2000, OpenSees, ABAQUS) & QA Audit (SA-412)', status: 'active', targetPhase: 11, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_capstone_projects', titleFa: 'پروژه‌های جامع تحلیل سازه (۱۱ پروژه ۱۶۱–۱۷۱)، مقایسه سه‌جانبه و گزارش‌نویسی (SA-420)', titleEn: 'Integrated Structural Capstones (11 Projects 161–171), Cross-Audit & Reporting (SA-420)', status: 'active', targetPhase: 12, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_msc_elasticity', titleFa: 'ارشد STR-501 · تئوری الاستیسیته: تنش و کرنش سه‌بعدی، روابط سازنده و تابع ایری', titleEn: 'MSc STR-501 · Theory of Elasticity: 3D Stress/Strain, Constitutive Law and Airy Function', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_plasticity', titleFa: 'ارشد STR-502 · تئوری پلاستیسیته: معیار تسلیم، قانون جریان و سخت‌شوندگی', titleEn: 'MSc STR-502 · Theory of Plasticity: Yield Criteria, Flow Rule and Hardening', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_continuum', titleFa: 'ارشد STR-503 · مکانیک محیط پیوسته: سینماتیک تغییرشکل بزرگ و تنش‌های کوشی و پیولا', titleEn: 'MSc STR-503 · Continuum Mechanics: Finite Deformation Kinematics and Cauchy/Piola Stresses', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_fracture', titleFa: 'ارشد STR-504 · مکانیک شکست و خستگی پیشرفته: ضریب شدت تنش، چقرمگی و رشد ترک', titleEn: 'MSc STR-504 · Fracture Mechanics & Advanced Fatigue: Stress Intensity, Toughness and Crack Growth', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_fem_foundations', titleFa: 'ارشد FEM-501 · روش اجزای محدود ۱: مبانی، صورت ضعیف و فرمول‌بندی گالرکین', titleEn: 'MSc FEM-501 · Finite Element Method 1: Foundations, Weak Form and Galerkin Formulation', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_fem_bar_beam_frame', titleFa: 'ارشد FEM-502 · روش اجزای محدود ۲: المان‌های میله و خرپا، تیر و قاب و مونتاژ دستی', titleEn: 'MSc FEM-502 · Finite Element Method 2: Bar/Truss, Beam/Frame Elements and Manual Assembly', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_fem_shape_gauss', titleFa: 'ارشد FEM-503 · روش اجزای محدود ۳: توابع شکل، نگاشت ایزوپارامتری و انتگرال‌گیری گاوس', titleEn: 'MSc FEM-503 · Finite Element Method 3: Shape Functions, Isoparametric Mapping and Gauss Integration', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_fem_2d_elements', titleFa: 'ارشد FEM-504 · روش اجزای محدود ۴: المان‌های دوبعدی و سه‌بعدی، تنش و کرنش صفحه‌ای', titleEn: 'MSc FEM-504 · Finite Element Method 4: 2D and 3D Elements, Plane Stress and Plane Strain', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_fem_assembly_bc', titleFa: 'ارشد FEM-505 · روش اجزای محدود ۵: مونتاژ ماتریس سختی، شرایط مرزی و بارهای گرهی سازگار', titleEn: 'MSc FEM-505 · Finite Element Method 5: Stiffness Assembly, Boundary Conditions and Consistent Nodal Loads', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_fem_convergence', titleFa: 'ارشد FEM-506 · روش اجزای محدود ۶: همگرایی، برآورد خطا، قفل‌شوندگی و مش تطبیقی', titleEn: 'MSc FEM-506 · Finite Element Method 6: Convergence, Error Estimation, Locking and Adaptive Meshing', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_fem_dynamic_nonlinear', titleFa: 'ارشد FEM-507 · روش اجزای محدود ۷: تحلیل دینامیکی و غیرخطی و کاربرد در سازه، ژئوتکنیک و آب', titleEn: 'MSc FEM-507 · Finite Element Method 7: Dynamic & Nonlinear Analysis and Structural/Geotechnical/Water Applications', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_reliability', titleFa: 'ارشد STR-505 · قابلیت اعتماد سازه: شاخص ایمنی، FORM و شبیه‌سازی مونت‌کارلو', titleEn: 'MSc STR-505 · Structural Reliability: Safety Index, FORM and Monte Carlo Simulation', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
      { id: 'f2_msc_pbee', titleFa: 'ارشد STR-506 · طراحی عملکردی و مهندسی زلزلهٔ عملکردمحور (PBEE): از شدت لرزه تا خسارت و تصمیم', titleEn: 'MSc STR-506 · Performance-Based Design & PBEE: From Seismic Intensity to Damage and Decisions', status: 'active', targetPhase: 13, linkedAssetId: 'f2_frame2d', hasLesson: true, track: 'msc_graduate' },
    ],
    canonicalAssets: [
      { id: 'f2_frame2d', labelFa: 'تحلیلگر قاب و خرپای دوبعدی (FEM + P-Δ + گزارش)', labelEn: '2D Frame & Truss FEM + P-Δ + Report', badge: 'FEM Primary', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'frame_2d' } },
      { id: 'f2_calc_slope', labelFa: 'آزمایشگاه تحلیل سازه: روش شیب و افت با نشست', labelEn: 'Structural Lab: Slope-Deflection with Settlement', badge: 'Structural Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'structural_lab', structuralMode: 'slope_deflection' } },
      { id: 'f2_calc_hardy', labelFa: 'آزمایشگاه تحلیل سازه: توزیع لنگر هاردی کراس', labelEn: 'Structural Lab: Moment Distribution', badge: 'Structural Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'structural_lab', structuralMode: 'moment_dist' } },
      { id: 'f2_calc_il', labelFa: 'آزمایشگاه تحلیل سازه: خطوط تأثیر و بار زنده', labelEn: 'Structural Lab: Influence Lines & Envelopes', badge: 'Structural Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'structural_lab', structuralMode: 'influence_line' } },
      { id: 'f2_calc_seismic', labelFa: 'آزمایشگاه دینامیک و زلزله: ارتعاش SDOF، مودهای MDOF و طیف (مشترک ابزار ۲۳)', labelEn: 'Dynamics & Seismic Lab: SDOF, MDOF Modes & Spectra (Shared Tool 23)', badge: 'Seismic Lab', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'seismic_lab', seismicMode: 'sdof_vibration' } },
      { id: 'f2_ch11', labelFa: 'فصل ۱۱: تیرهای نامعین استاتیکی (مشترک با دانشکده ۱)', labelEn: 'Ch. 11: Statically Indeterminate Beams (Shared w/ Fac. 1)', badge: 'Shared Ch.11', isPrimaryHome: false, target: { kind: 'chapter', chapterId: 'ch11' } },
      { id: 'f2_ch07_shared', labelFa: 'تعادل تیرها و تحلیلگر ۴۸ تیر کلاسیک (مشترک)', labelEn: 'Beam Equilibrium & 48-Beam Explorer (Shared)', badge: 'Shared Ch.7', isPrimaryHome: false, target: { kind: 'chapter', chapterId: 'ch07' } },
      { id: 'f2_calc_beam', labelFa: 'ماشین‌حساب واکنش و خیز تیرها (۰۹ و ۱۰)', labelEn: 'Beam Reactions & Deflections (09–10)', badge: 'Beam Solvers', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'beam_reactions' } },
      { id: 'f2_adv_energy', labelFa: 'مبحث پیشرفته: کار مجازی و قضیه کاستیلیانو', labelEn: 'Advanced: Virtual Work & Castigliano', badge: 'Adv.02–03', isPrimaryHome: true, target: { kind: 'advanced', topicId: 'energy_methods' } },
      { id: 'f2_adv_fem', labelFa: 'مبحث پیشرفته: ماتریس سختی و مبانی FEM', labelEn: 'Advanced: Stiffness Matrix & FEM Basics', badge: 'Adv.10', isPrimaryHome: true, target: { kind: 'advanced', topicId: 'fem_basics' } },
      { id: 'f2_app_deflections', labelFa: 'جدول فرمول‌های خیز و شیب تیرها (پیوست E)', labelEn: 'Beam Deflection Tables (Appendix E)', badge: 'App.E', isPrimaryHome: false, target: { kind: 'appendix', tab: 'deflections' } },
    ],
  },
  {
    id: 'fac03',
    num: 3,
    code: 'CE-300',
    titleFa: 'مکانیک خاک و مهندسی پی',
    titleEn: 'Soil Mechanics & Foundation Engineering',
    summaryFa:
      'فیزیک و طبقه‌بندی خاک، نفوذپذیری و تراوش، تنش مؤثر، تحکیم، مقاومت برشی، فشار جانبی، دیوار حائل، ظرفیت باربری، نشست و طراحی پی سطحی و عمیق.',
    summaryEn:
      'Soil classification, seepage, effective stress, consolidation, shear strength, earth pressure, retaining walls, bearing capacity, settlement, and shallow/deep foundations.',
    accentColor: 'amber',
    readiness: 'active',
    targetPhase: 4,
    subtopics: [
      { id: 'f3_origin', titleFa: 'منشأ و تشکیل خاک', titleEn: 'Soil Origin & Formation', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true, lessonId: 'f3_phase' },
      { id: 'f3_phase', titleFa: 'مشخصات فیزیکی خاک', titleEn: 'Phase Relationships & Index Properties', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true },
      { id: 'f3_gradation', titleFa: 'دانه‌بندی', titleEn: 'Grain Size Distribution', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true, lessonId: 'f3_classification' },
      { id: 'f3_atterberg', titleFa: 'حدود اتربرگ', titleEn: 'Atterberg Limits', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true, lessonId: 'f3_classification' },
      { id: 'f3_classification', titleFa: 'طبقه‌بندی خاک', titleEn: 'Soil Classification (USCS / AASHTO)', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true },
      { id: 'f3_compaction', titleFa: 'تراکم', titleEn: 'Soil Compaction', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true },
      { id: 'f3_permeability', titleFa: 'نفوذپذیری', titleEn: 'Permeability & Darcy Law', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_eff', hasLesson: true },
      { id: 'f3_seepage', titleFa: 'جریان آب در خاک', titleEn: 'Seepage & Flow Nets', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_eff', hasLesson: true, lessonId: 'f3_permeability' },
      { id: 'f3_effective_stress', titleFa: 'تنش مؤثر', titleEn: 'Effective Stress Principle', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_eff', hasLesson: true },
      { id: 'f3_consolidation', titleFa: 'تحکیم', titleEn: '1D Consolidation', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_cons', hasLesson: true },
      { id: 'f3_shear_strength', titleFa: 'مقاومت برشی خاک', titleEn: 'Shear Strength & Mohr-Coulomb', status: 'shared_tool', targetPhase: 4, linkedAssetId: 'f3_mohr_shared', hasLesson: true },
      { id: 'f3_lab_tests', titleFa: 'آزمایش‌های مکانیک خاک', titleEn: 'Geotechnical Lab Tests', status: 'active', targetPhase: 4, linkedAssetId: 'f3_mohr_shared', hasLesson: true, lessonId: 'f3_shear_strength' },
      { id: 'f3_site_investigation', titleFa: 'شناسایی ژئوتکنیکی، گمانه‌زنی و آزمایش‌های صحرایی (SPT/CPT/VST)', titleEn: 'Site Investigation, Borings & In-Situ Testing (SPT/CPT/VST)', status: 'active', targetPhase: 7, linkedAssetId: 'f3_calc_bc', hasLesson: true },
      { id: 'f3_lateral_pressure', titleFa: 'فشار جانبی خاک', titleEn: 'Lateral Earth Pressure (Rankine / Coulomb)', status: 'active', targetPhase: 8, linkedAssetId: 'f3_calc_lat', hasLesson: true },
      { id: 'f3_retaining_wall', titleFa: 'دیوار حائل', titleEn: 'Retaining Walls', status: 'active', targetPhase: 8, linkedAssetId: 'f3_calc_lat', hasLesson: true, lessonId: 'f3_lateral_pressure' },
      { id: 'f3_excavation', titleFa: 'گودبرداری شهری، میخکوبی، انکراژ و خاک مسلح', titleEn: 'Deep Excavations, Soil Nailing, Tiebacks & MSE', status: 'active', targetPhase: 8, linkedAssetId: 'f3_calc_lat', hasLesson: true },
      { id: 'f3_bearing', titleFa: 'ظرفیت باربری، نشست و پی‌های سطحی و گسترده', titleEn: 'Bearing Capacity & Shallow/Mat Foundations', status: 'active', targetPhase: 9, linkedAssetId: 'f3_calc_bc', hasLesson: true },
      { id: 'f3_settlement', titleFa: 'نشست پی', titleEn: 'Foundation Settlement', status: 'active', targetPhase: 5, linkedAssetId: 'f3_calc_cons', hasLesson: true, lessonId: 'f3_consolidation' },
      { id: 'f3_shallow_fdn', titleFa: 'پی سطحی و گسترده', titleEn: 'Shallow & Mat Foundations', status: 'shared_tool', targetPhase: 9, linkedAssetId: 'f3_rc_flow', hasLesson: true, lessonId: 'f3_bearing' },
      { id: 'f3_deep_fdn', titleFa: 'پی‌های عمیق، شمع‌های تکی و گروه شمع', titleEn: 'Deep Foundations, Single Piles & Pile Groups', status: 'active', targetPhase: 10, linkedAssetId: 'f3_calc_bc', hasLesson: true },
      { id: 'f3_piles', titleFa: 'شمع‌های کوبشی/درجا، اصطکاک منفی و آزمایش بارگذاری', titleEn: 'Driven/Drilled Piles, Downdrag & Load Testing', status: 'active', targetPhase: 10, linkedAssetId: 'f3_calc_bc', hasLesson: true, lessonId: 'f3_deep_fdn' },
      { id: 'f3_slope_stability', titleFa: 'پایداری شیروانی‌ها، لغزش زمین و تثبیت دامنه', titleEn: 'Slope Stability (Infinite, Fellenius, Bishop) & Stabilization', status: 'active', targetPhase: 11, linkedAssetId: 'f3_calc_lat', hasLesson: true },
      { id: 'f3_seismic_liquefaction', titleFa: 'ژئوتکنیک لرزه‌ای، پاسخ ساختگاه و روانگرایی', titleEn: 'Geotechnical Earthquake Engineering & Liquefaction', status: 'active', targetPhase: 11, linkedAssetId: 'f3_calc_eff', hasLesson: true },
      { id: 'f3_improvement', titleFa: 'بهسازی خاک (ستون سنگی، پیش‌بارگذاری، تزریق)', titleEn: 'Ground Improvement (Stone Columns, PVD, Grouting)', status: 'active', targetPhase: 11, linkedAssetId: 'f3_calc_eff', hasLesson: true, lessonId: 'f3_seismic_liquefaction' },
      { id: 'f3_software_capstone', titleFa: 'آزمایشگاه نرم‌افزارهای ژئوتکنیک (PLAXIS, SLOPE/W, SAFE) و ۵ پروژه جامع', titleEn: 'Geotechnical Software Lab (PLAXIS, SLOPE/W, SAFE) & 5 Capstone Projects', status: 'active', targetPhase: 12, linkedAssetId: 'f3_calc_bc', hasLesson: true },
      { id: 'f3_eng_geology', titleFa: 'زمین‌شناسی مهندسی: سنگ، گسل و درزه و نقشهٔ زمین‌شناسی', titleEn: 'Engineering Geology', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true },
      { id: 'f3_geology_rocks_minerals', titleFa: 'کانی‌ها و سنگ‌ها: خانواده‌های آذرین، رسوبی و دگرگونی و شناسایی صحرایی', titleEn: 'Minerals & Rocks: Igneous, Sedimentary & Metamorphic Families and Field Identification', status: 'active', targetPhase: 4, hasLesson: true },
      { id: 'f3_geology_structures_maps', titleFa: 'ساختارهای زمین‌شناسی، نقشه و مقطع: امتداد و شیب، چین، گسل، درزه و RQD', titleEn: 'Geological Structures, Maps & Sections: Strike/Dip, Folds, Faults, Joints & RQD', status: 'active', targetPhase: 4, hasLesson: true },
      { id: 'f3_geology_weathering_soil', titleFa: 'هوازدگی و تشکیل خاک: هوازدگی فیزیکی و شیمیایی، خاک برجا و انتقالی و کانی‌های رسی', titleEn: 'Weathering & Soil Formation: Physical/Chemical Weathering, Residual & Transported Soils, Clay Minerals', status: 'active', targetPhase: 4, hasLesson: true },
      { id: 'f3_geology_groundwater_hazards', titleFa: 'آب زیرزمینی و مخاطرات زمین‌شناسی: زلزله، روانگرایی، فرونشست و زمین‌لغزش', titleEn: 'Groundwater & Geological Hazards: Earthquakes, Liquefaction, Subsidence & Landslides', status: 'active', targetPhase: 4, hasLesson: true },
      { id: 'f3_geology_site_investigation', titleFa: 'بررسی‌های صحرایی و ژئوفیزیک مقدماتی و گزارش زمین‌شناسی مهندسی برای پی، تونل و سد', titleEn: 'Site Investigation & Introductory Geophysics and the Engineering Geology Report for Foundations, Tunnels & Dams', status: 'active', targetPhase: 4, hasLesson: true },
      { id: 'f3_msc_adv_soil_critical', titleFa: 'ارشد GEO-501 · مکانیک خاک پیشرفته و حالت بحرانی: مدل کم‌کلی، مسیر تنش و رفتار زهکشی‌شده و نشده', titleEn: 'MSc GEO-501 · Advanced Soil Mechanics & Critical State: Cam-Clay, Stress Paths and Drained/Undrained Behaviour', status: 'active', targetPhase: 13, linkedAssetId: 'f3_calc_phase', hasLesson: true, track: 'msc_graduate' },
      { id: 'f3_msc_unsaturated', titleFa: 'ارشد GEO-502 · مکانیک خاک غیراشباع: مکش، منحنی نگهداشت آب و خاک‌های فروریزشی و متورم‌شونده', titleEn: 'MSc GEO-502 · Unsaturated Soil Mechanics: Suction, Soil-Water Retention and Collapsible/Expansive Soils', status: 'active', targetPhase: 13, linkedAssetId: 'f3_calc_phase', hasLesson: true, track: 'msc_graduate' },
      { id: 'f3_msc_soil_dynamics', titleFa: 'ارشد GEO-503 · دینامیک خاک: مدول برشی و میرایی، پاسخ ساختگاه و روانگرایی پیشرفته', titleEn: 'MSc GEO-503 · Soil Dynamics: Shear Modulus/Damping, Site Response and Advanced Liquefaction', status: 'active', targetPhase: 13, linkedAssetId: 'f3_calc_phase', hasLesson: true, track: 'msc_graduate' },
      { id: 'f3_msc_ground_improvement', titleFa: 'ارشد GEO-504 · بهسازی زمین: پیش‌بارگذاری و زهکش قائم، ستون سنگی، اختلاط عمیق و تراکم دینامیکی', titleEn: 'MSc GEO-504 · Ground Improvement: Preloading/Vertical Drains, Stone Columns, Deep Mixing and Dynamic Compaction', status: 'active', targetPhase: 13, linkedAssetId: 'f3_calc_phase', hasLesson: true, track: 'msc_graduate' },
      { id: 'f3_msc_tunnel_underground', titleFa: 'ارشد GEO-505 · تونل و فضاهای زیرزمینی: روش‌های حفاری، نگهداری، نشست سطحی و پایش', titleEn: 'MSc GEO-505 · Tunnels & Underground Spaces: Excavation Methods, Support, Surface Settlement and Monitoring', status: 'active', targetPhase: 13, linkedAssetId: 'f3_calc_phase', hasLesson: true, track: 'msc_graduate' },
    ],
    canonicalAssets: [
      { id: 'f3_calc_phase', labelFa: 'آزمایشگاه خاک: روابط فازی و اتربرگ', labelEn: 'Geotech Lab: Phase Relations & USCS', badge: 'Geotech Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'geotech_lab', geotechMode: 'phase_uscs' } },
      { id: 'f3_calc_eff', labelFa: 'آزمایشگاه خاک: تنش مؤثر و گرادیان بحرانی', labelEn: 'Geotech Lab: Effective Stress & i_cr', badge: 'Geotech Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'geotech_lab', geotechMode: 'effective_stress' } },
      { id: 'f3_calc_cons', labelFa: 'آزمایشگاه خاک: تحکیم یک‌بعدی و زمان نشست', labelEn: 'Geotech Lab: 1D Consolidation Settlement', badge: 'Geotech Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'geotech_lab', geotechMode: 'consolidation' } },
      { id: 'f3_calc_lat', labelFa: 'آزمایشگاه خاک: فشار جانبی رانکین دیوار حائل', labelEn: 'Geotech Lab: Rankine Lateral Pressure', badge: 'Geotech Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'geotech_lab', geotechMode: 'lateral_earth' } },
      { id: 'f3_calc_bc', labelFa: 'آزمایشگاه پی: ظرفیت باربری پی سطحی', labelEn: 'Foundation Lab: Bearing Capacity', badge: 'Geotech Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'geotech_lab', geotechMode: 'bearing_capacity' } },
      { id: 'f3_mohr_shared', labelFa: 'دایره مور تنش‌ها (پیش‌نیاز تحلیل گسیختگی مور–کولمب)', labelEn: "Mohr's Stress Circle (Basis for Mohr-Coulomb)", badge: 'Mohr Circle', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'stress_transform' } },
      { id: 'f3_rc_flow', labelFa: 'شبیه‌ساز جریان بار از سازه به پی و بستر خاک (سه‌بعدی)', labelEn: '3D Structure-to-Footing Soil Load Transfer', badge: 'Shared 3D', isPrimaryHome: false, target: { kind: 'animation', sceneId: 'cantilever' } },
    ],
  },
  {
    id: 'fac04',
    num: 4,
    code: 'CE-400',
    titleFa: 'راهسازی و مهندسی حمل‌ونقل',
    titleEn: 'Highway & Transportation Engineering',
    summaryFa:
      'مطالعات مسیر، طراحی هندسی قوس‌های افقی و قائم، دید توقف و سبقت، روسازی انعطاف‌پذیر و صلب، مهندسی ترافیک، زهکشی و عملیات خاکی.',
    summaryEn:
      'Route selection, horizontal & vertical alignment, sight distance, flexible & rigid pavements, traffic engineering, drainage, earthwork, and pavement maintenance.',
    accentColor: 'slate',
    readiness: 'active',
    targetPhase: 5,
    subtopics: [
      { id: 'f4_intro', titleFa: 'مبانی راهسازی', titleEn: 'Highway Engineering Basics', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_horiz', hasLesson: true },
      { id: 'f4_classification', titleFa: 'طبقه‌بندی راه‌ها', titleEn: 'Functional Road Classification', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_horiz', hasLesson: true, lessonId: 'f4_intro' },
      { id: 'f4_route', titleFa: 'مطالعات مسیر', titleEn: 'Route Studies & Alignment', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_earth', hasLesson: true, lessonId: 'f4_intro' },
      { id: 'f4_geometric', titleFa: 'طراحی هندسی راه', titleEn: 'Geometric Design of Highways', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_horiz', hasLesson: true },
      { id: 'f4_curves', titleFa: 'قوس افقی و قائم', titleEn: 'Horizontal & Vertical Curves', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_horiz', hasLesson: true },
      { id: 'f4_grades', titleFa: 'شیب طولی و عرضی', titleEn: 'Longitudinal Grades & Superelevation', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_vert', hasLesson: true, lessonId: 'f4_curves' },
      { id: 'f4_sight', titleFa: 'دید توقف و سبقت', titleEn: 'Stopping & Passing Sight Distance', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_vert', hasLesson: true },
      { id: 'f4_intersections', titleFa: 'تقاطع‌ها، میدان، تبادل غیرهمسطح و کاربران آسیب‌پذیر', titleEn: 'Intersections, Roundabouts, Interchanges & VRUs', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_horiz', hasLesson: true },
      { id: 'f4_flex_pave', titleFa: 'روسازی انعطاف‌پذیر', titleEn: 'Flexible Pavement Design', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_pave', hasLesson: true },
      { id: 'f4_rigid_pave', titleFa: 'روسازی صلب', titleEn: 'Rigid Concrete Pavement', status: 'shared_tool', targetPhase: 5, linkedAssetId: 'f4_frame_pavement', hasLesson: true },
      { id: 'f4_layers', titleFa: 'لایه‌های روسازی', titleEn: 'Pavement Layer Systems', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_pave', hasLesson: true, lessonId: 'f4_flex_pave' },
      { id: 'f4_pave_eval', titleFa: 'طراحی مکانیستیک–تجربی (MEPDG)، خرابی‌ها، بازیافت و بهسازی', titleEn: 'MEPDG, Pavement Distress, Recycling & Rehabilitation', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_pave', hasLesson: true },
      { id: 'f4_materials', titleFa: 'مصالح راهسازی (سنگدانه و رئولوژی قیر PG)', titleEn: 'Highway Materials: Aggregates & PG Bitumen Rheology', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_mat', hasLesson: true },
      { id: 'f4_tests', titleFa: 'آزمایشگاه آسفالت (مارشال/سوپرپیو)، بتن روسازی، CBR و NDT', titleEn: 'HMA Mix Design (Marshall/Superpave), PCC, CBR & NDT Lab', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_mat', hasLesson: true, lessonId: 'f4_mix_lab' },
      { id: 'f4_traffic', titleFa: 'مهندسی ترافیک', titleEn: 'Traffic Flow Theory', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_traf', hasLesson: true },
      { id: 'f4_capacity', titleFa: 'ظرفیت راه و سطح سرویس (LOS)', titleEn: 'Highway Capacity, LOS & Bottlenecks', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_traf', hasLesson: true },
      { id: 'f4_signals', titleFa: 'تقاطع چراغ‌دار، زمان‌بندی وبستر و تأخیر', titleEn: 'Signalized Intersections, Webster & Delay', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_traf', hasLesson: true },
      { id: 'f4_planning', titleFa: 'برنامه‌ریزی حمل‌ونقل و مدل چهارمرحله‌ای (تقاضا، گرانشی، لوجیت، تعادل BPR)', titleEn: 'Transportation Planning & 4-Step Demand Model (Gravity, Logit & Wardrop UE)', status: 'active', targetPhase: 6, linkedAssetId: 'f4_calc_plan', hasLesson: true },
      { id: 'f4_sustainable_plan', titleFa: 'برنامه‌ریزی شهری/منطقه‌ای، توسعه حمل‌ونقل‌محور (TOD)، TDM و سناریوها', titleEn: 'Urban/Regional Planning, Sustainable TOD, Demand Management (TDM) & Scenarios', status: 'active', targetPhase: 6, linkedAssetId: 'f4_calc_plan', hasLesson: true },
      { id: 'f4_safety', titleFa: 'ایمنی راه، تحلیل تصادفات، بیز تجربی (HSM) و نقاط پرخطر', titleEn: 'Road Safety Engineering, Crash Analytics & Empirical Bayes (HSM)', status: 'active', targetPhase: 7, linkedAssetId: 'f4_calc_safe', hasLesson: true },
      { id: 'f4_roadside_rsa', titleFa: 'ممیزی ایمنی راه (RSA)، حاشیه بخشنده، گاردریل، VRU و ایمنی کارگاه', titleEn: 'Road Safety Audits (RSA), Clear Zones, Guardrails, VRU & Work-Zone Safety', status: 'active', targetPhase: 7, linkedAssetId: 'f4_calc_safe', hasLesson: true },
      { id: 'f4_drainage', titleFa: 'زهکشی سطحی و زیرسطحی راه، هیدرولوژی (منطقی/SCS) و قنو مانینگ', titleEn: 'Highway Surface & Subsurface Drainage, Hydrology & Manning Ditches', status: 'active', targetPhase: 8, linkedAssetId: 'f4_calc_drain', hasLesson: true },
      { id: 'f4_culvert_hydrology', titleFa: 'طراحی هیدرولیکی آبرو و کالورت (کنترل ورودی/خروجی)، فرسایش و آب‌شستگی', titleEn: 'Culvert Hydraulics (Inlet/Outlet Control), Riprap Aprons & Scour Control', status: 'active', targetPhase: 8, linkedAssetId: 'f4_calc_drain', hasLesson: true },
      { id: 'f4_earthwork', titleFa: 'ساخت راه، عملیات خاکی، دیاگرام جرم (Mass Haul)، متره و صورت‌وضعیت', titleEn: 'Highway Construction, Earthwork Cut-Fill, Mass Haul & Take-Off', status: 'active', targetPhase: 9, linkedAssetId: 'f4_calc_const', hasLesson: true },
      { id: 'f4_machinery', titleFa: 'ماشین‌آلات راهسازی، بالانس ناوگان و اجرای آسفالت و بتن روسازی', titleEn: 'Construction Equipment, Fleet Balancing, HMA & Slipform PCC Paving', status: 'active', targetPhase: 9, linkedAssetId: 'f4_calc_const', hasLesson: true },
      { id: 'f4_maintenance', titleFa: 'نگهداری و مدیریت دارایی راه (PCI / IRI / FWD)، بازیافت و LCCA', titleEn: 'Pavement Maintenance, PMS Asset Management, In-Place Recycling & LCCA', status: 'active', targetPhase: 9, linkedAssetId: 'f4_calc_const', hasLesson: true },
      { id: 'f4_transit_brt', titleFa: 'حمل‌ونقل عمومی، سامانه BRT، مترو، ظرفیت TCQSM و زمان‌بندی ناوگان', titleEn: 'Public Transit Systems, BRT, Metro, TCQSM Capacity & Fleet Scheduling', status: 'active', targetPhase: 10, linkedAssetId: 'f4_calc_transit', hasLesson: true },
      { id: 'f4_railway_eng', titleFa: 'مهندسی خطوط راه‌آهن، روسازی خط، قوس، بربلندی ریل و لجستیک باری', titleEn: 'Railway Engineering, Track Superstructure, Cant Deficiency & Freight Logistics', status: 'active', targetPhase: 10, linkedAssetId: 'f4_calc_transit', hasLesson: true },
      { id: 'f4_its_smart', titleFa: 'حمل‌ونقل هوشمند (ITS)، حسگرها، کنترل تطبیقی، یادگیری ماشین و V2X', titleEn: 'Intelligent Transportation Systems (ITS), Adaptive Control, ML & V2X', status: 'active', targetPhase: 10, linkedAssetId: 'f4_calc_transit', hasLesson: true },
      { id: 'f4_econ_cba', titleFa: 'اقتصاد حمل‌ونقل، تحلیل هزینه–فایده (B/C، NPV، IRR) و ارزش زمان/تصادف', titleEn: 'Transport Economics, Benefit-Cost Analysis (NPV, B/C, IRR) & Time/Safety Valuation', status: 'active', targetPhase: 11, linkedAssetId: 'f4_calc_econ', hasLesson: true },
      { id: 'f4_env_green', titleFa: 'محیط زیست، صدا و CO₂، ارزیابی EIA، راه سبز (RAP) و تاب‌آوری اقلیمی', titleEn: 'Transport Environment, Noise & Emissions, EIA, Green Highways (RAP) & Climate Resilience', status: 'active', targetPhase: 11, linkedAssetId: 'f4_calc_econ', hasLesson: true },
      { id: 'f4_software_bim', titleFa: 'نرم‌افزارهای مهندسی راه و ترافیک (Civil 3D، OpenRoads، QGIS، SUMO، HCS، Vissim، HDM-4، Python و Excel)', titleEn: 'Highway & Traffic Software Stack (Civil 3D, OpenRoads, QGIS, SUMO, HCS, Vissim, HDM-4, Python & Excel)', status: 'active', targetPhase: 12, linkedAssetId: 'f4_calc_capstone', hasLesson: true },
      { id: 'f4_capstone_labs', titleFa: '۸ آزمایشگاه مجازی تعاملی و ۱۳ پروژه عملی جامع مهندسی راه و حمل‌ونقل', titleEn: '8 Interactive Virtual Labs & 13 Step-by-Step Practical Highway Engineering Capstone Projects', status: 'active', targetPhase: 12, linkedAssetId: 'f4_calc_capstone', hasLesson: true },
      { id: 'f4_msc_airport_pavement', titleFa: 'ارشد HWY-501 · روسازی فرودگاه: بار چرخ هواپیما، PCN و ACN و طراحی لایه‌های باند و تاکسی‌وی', titleEn: 'MSc HWY-501 · Airport Pavement: Aircraft Gear Loads, PCN/ACN and Runway/Taxiway Layer Design', status: 'active', targetPhase: 13, linkedAssetId: 'f4_calc_horiz', hasLesson: true, track: 'msc_graduate' },
      { id: 'f4_msc_fwd_pavement_mgmt', titleFa: 'ارشد HWY-502 · تحلیل برگشتی FWD و مدیریت روسازی پیشرفته: مدول لایه‌ها، عمر باقی‌مانده و بهینه‌سازی بودجه', titleEn: 'MSc HWY-502 · FWD Backcalculation & Advanced Pavement Management: Layer Moduli, Remaining Life and Budget Optimisation', status: 'active', targetPhase: 13, linkedAssetId: 'f4_calc_horiz', hasLesson: true, track: 'msc_graduate' },
      { id: 'f4_msc_travel_demand', titleFa: 'ارشد TRN-501 · مدل‌سازی تقاضای سفر پیشرفته: انتخاب گسسته، مدل فعالیت‌محور و تخصیص تعادلی', titleEn: 'MSc TRN-501 · Advanced Travel-Demand Modelling: Discrete Choice, Activity-Based Models and Equilibrium Assignment', status: 'active', targetPhase: 13, linkedAssetId: 'f4_calc_horiz', hasLesson: true, track: 'msc_graduate' },
      { id: 'f4_msc_traffic_simulation', titleFa: 'ارشد TRN-502 · شبیه‌سازی ترافیک: مدل تعقیب خودرو، ریزشبیه‌سازی تقاطع و کالیبراسیون با دادهٔ واقعی', titleEn: 'MSc TRN-502 · Traffic Simulation: Car-Following Models, Intersection Microsimulation and Real-Data Calibration', status: 'active', targetPhase: 13, linkedAssetId: 'f4_calc_horiz', hasLesson: true, track: 'msc_graduate' },
      { id: 'f4_msc_freight_logistics', titleFa: 'ارشد TRN-503 · حمل‌ونقل بار و لجستیک: زنجیرهٔ تأمین، مسیریابی ناوگان و پایانهٔ چندوجهی', titleEn: 'MSc TRN-503 · Freight Transport & Logistics: Supply Chains, Fleet Routing and Intermodal Terminals', status: 'active', targetPhase: 13, linkedAssetId: 'f4_calc_horiz', hasLesson: true, track: 'msc_graduate' },
      { id: 'f4_msc_road_safety', titleFa: 'ارشد HWY-503 · ایمنی راه پیشرفته: تابع عملکرد ایمنی، بیز تجربی، ممیزی ایمنی و چشم‌انداز صفر', titleEn: 'MSc HWY-503 · Advanced Road Safety: Safety Performance Functions, Empirical Bayes, Road Safety Audit and Vision Zero', status: 'active', targetPhase: 13, linkedAssetId: 'f4_calc_horiz', hasLesson: true, track: 'msc_graduate' },
    ],
    canonicalAssets: [
      { id: 'f4_calc_horiz', labelFa: 'آزمایشگاه راهسازی: طراحی قوس افقی و دوربرگرد', labelEn: 'Highway Lab: Horizontal Curve & Superelevation', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'horizontal_curve' } },
      { id: 'f4_calc_vert', labelFa: 'آزمایشگاه راهسازی: مسافت دید توقف SSD و قوس قائم', labelEn: 'Highway Lab: Stopping Sight Distance & Vertical Curve', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'vertical_sight' } },
      { id: 'f4_calc_pave', labelFa: 'آزمایشگاه روسازی: عدد سازه‌ای AASHTO 93', labelEn: 'Pavement Lab: AASHTO 93 Flexible Structural Number', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'pavement_sn' } },
      { id: 'f4_calc_traf', labelFa: 'آزمایشگاه ترافیک: مدل گرین‌شیلدز، ظرفیت و LOS', labelEn: 'Traffic Lab: Greenshields Flow, Capacity & LOS', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'traffic_flow' } },
      { id: 'f4_calc_earth', labelFa: 'آزمایشگاه راهسازی: عملیات خاکی و رواناب منطقی', labelEn: 'Highway Lab: Earthwork Mass Balance & Runoff', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'earthwork_drainage' } },
      { id: 'f4_calc_mat', labelFa: 'آزمایشگاه مصالح: مارشال (Va/VMA/VFA/Pbe)، شاخص قیر PI و CBR', labelEn: 'Materials Lab: HMA Volumetrics, Bitumen PI & Subgrade CBR', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'materials_lab' } },
      { id: 'f4_calc_plan', labelFa: 'آزمایشگاه برنامه‌ریزی حمل‌ونقل: مدل گرانشی، لوجیت و تعادل شبکه BPR', labelEn: 'Transport Planning Lab: Gravity Distribution, Logit Mode Split & Wardrop BPR', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'planning_demand' } },
      { id: 'f4_calc_safe', labelFa: 'آزمایشگاه ایمنی راه: نرخ تصادف، بیز تجربی HSM، اقدام CMF و تیپر کارگاه', labelEn: 'Road Safety Lab: Crash Rate, Empirical Bayes, CMF & Work-Zone Taper', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'safety_audit' } },
      { id: 'f4_calc_drain', labelFa: 'آزمایشگاه زهکشی و هیدرولوژی راه: روش منطقی، SCS-CN، قنو مانینگ و کالورت', labelEn: 'Highway Hydrology Lab: Kirpich, Rational/SCS Runoff, Ditch & Culvert HW/D', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'drainage_culvert' } },
      { id: 'f4_calc_const', labelFa: 'آزمایشگاه ساخت و نگهداری راه: دیاگرام جرم، ناوگان خاکی، PCI و LCCA', labelEn: 'Construction & PMS Lab: Mass Haul, Fleet Match, PCI & LCCA EUAC', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'construction_maintenance' } },
      { id: 'f4_calc_transit', labelFa: 'آزمایشگاه حمل‌ونقل عمومی، راه‌آهن و ITS: ظرفیت BRT، کسری بربلندی و V2X', labelEn: 'Transit, Rail & ITS Lab: TCQSM Fleet/Capacity, Track Cant & V2X Stream', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'transit_rail_its' } },
      { id: 'f4_calc_econ', labelFa: 'آزمایشگاه اقتصاد حمل‌ونقل، صدا و کربن، راه سبز و تاب‌آوری اقلیمی', labelEn: 'Transport Economics, Noise/CO₂, Green RAP & Climate Resilience Lab', badge: 'Highway Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'econ_env_resilience' } },
      { id: 'f4_calc_capstone', labelFa: 'آزمایشگاه جامع ۱۲گانه پروژه‌های عملی راهسازی، ترافیک، روسازی و حمل‌ونقل', labelEn: 'Integrated 12-Mode Capstone Highway & Transportation Lab Suite', badge: 'Highway Lab', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'horizontal_curve' } },
      { id: 'f4_frame_pavement', labelFa: 'تنش خمشی در دال و تیر صلب زیر بار متمرکز (مرجع پایه)', labelEn: 'Beam/Slab Bending Stress Foundation (Shared Reference)', badge: 'Bending Lab', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'bending_stress' } },
    ],
  },
  {
    id: 'fac05',
    num: 5,
    code: 'CE-500',
    titleFa: 'مهندسی بتن و بتن‌آرمه',
    titleEn: 'Concrete Technology & Reinforced Concrete',
    summaryFa:
      'دو مسیر آموزشی مستقل و هم‌پیوند: (الف) تکنولوژی بتن (سیمان، هیدراتاسیون، سنگ‌دانه، طرح اختلاط، بتن تازه/سخت‌شده، آزمایشگاه، اجرا، دوام، بتن‌های ویژه و QC) و (ب) تحلیل و طراحی سازه‌های بتن‌آرمه (تیر، برش/پیچش، ستون P–M، دال، دیوار برشی، پی، لرزه‌ای، پیش‌تنیده و مقاوم‌سازی).',
    summaryEn:
      'Two independent yet linked learning tracks: (A) Concrete Technology (cement, hydration, aggregates, mix design, fresh/hardened properties, lab testing, execution, durability, special concretes & QC) and (B) RC Analysis & Design (beams, shear/torsion, P–M columns, slabs, walls, footings, seismic, prestressed & retrofit).',
    accentColor: 'emerald',
    readiness: 'active',
    targetPhase: 12,
    subtopics: [
      // Track A — Concrete Technology (existing IDs preserved 100% + Phase 3–7 complete 24-module Track A lessons)
      { id: 'f5_cement_agg', titleFa: 'مبانی بتن، تولید سیمان و تیپ‌های سیمان', titleEn: 'Concrete Fundamentals, Cement & Types', status: 'active', targetPhase: 3, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_hydration_chem', titleFa: 'شیمی سیمان، هیدراتاسیون، گرمازایی و گیرش', titleEn: 'Cement Chemistry, Hydration Heat & Setting', status: 'active', targetPhase: 3, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_aggregates_water', titleFa: 'سنگ‌دانه‌ها، دانه‌بندی ASTM C33، رطوبت SSD و آب اختلاط', titleEn: 'Aggregates, Gradation, SSD Moisture & Water Quality', status: 'active', targetPhase: 3, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_admixtures_scms', titleFa: 'افزودنی‌های شیمیایی (C494/C260) و مکمل‌های سیمانی (SCM)', titleEn: 'Chemical Admixtures & Supplementary Cementitious Materials', status: 'active', targetPhase: 4, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_microstructure_itz', titleFa: 'ریزساختار بتن، تخلخل و ناحیه انتقال سطحی (ITZ)', titleEn: 'Concrete Microstructure, Porosity & ITZ', status: 'active', targetPhase: 5, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_mix_design', titleFa: 'طرح اختلاط کامل بتن (ACI 211.1)، تصحیح رطوبت و بچ آزمایشی', titleEn: 'Complete Concrete Mix Design (ACI 211.1), Moisture & Trial Batch', status: 'active', targetPhase: 4, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_fresh_concrete', titleFa: 'بتن تازه: کارایی، اسلامپ (C143)، جداشدگی، آب‌انداختگی و پمپ‌پذیری', titleEn: 'Fresh Concrete: Workability, Slump, Segregation, Bleeding & Pumping', status: 'active', targetPhase: 4, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_hardened_mech', titleFa: 'بتن سخت‌شده: مقاومت مکانیکی، تنش–کرنش، جمع‌شدگی و خزش', titleEn: 'Hardened Concrete: Strength, Stress–Strain, Shrinkage & Creep', status: 'active', targetPhase: 5, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_concrete_lab_ndt', titleFa: 'آزمایشگاه بتن: نمونه‌برداری، فشار (C39)، مغزه‌گیری (C42) و NDT', titleEn: 'Concrete Lab: Sampling, C39 Compression, C42 Coring & NDT', status: 'active', targetPhase: 5, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_production_weather', titleFa: 'تولید، بچینگ، حمل و بتن‌ریزی در هوای گرم و سرد (ACI 305/306)', titleEn: 'Production, Batching, Transport & Hot/Cold Weather Placement', status: 'active', targetPhase: 6, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_consolidation_curing', titleFa: 'تراکم و ویبره، پرداخت سطح، عمل‌آوری و بلوغ بتن (Maturity)', titleEn: 'Consolidation, Vibration, Finishing, Curing & Maturity', status: 'active', targetPhase: 6, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_qc_statistics', titleFa: 'کنترل کیفیت آماری (ACI 214)، معیار پذیرش (ACI 318) و ایمنی آزمایشگاه', titleEn: 'Statistical QC (ACI 214), Acceptance (ACI 318) & Lab Safety', status: 'active', targetPhase: 6, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_durability_corrosion', titleFa: 'دوام بتن، نفوذ کلرید، کربناسیون، سولفات، ASR، یخبندان و حریق', titleEn: 'Concrete Durability: Chloride, Carbonation, Sulfate, ASR, Freeze–Thaw & Fire', status: 'active', targetPhase: 7, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_cracking_pathology', titleFa: 'ترک‌خوردگی، آسیب‌شناسی مهندسی و ارزیابی سازه‌های بتنی آسیب‌دیده', titleEn: 'Cracking Taxonomy, Forensic Concrete Pathology & Condition Assessment', status: 'active', targetPhase: 7, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_scc_hpc_frc', titleFa: 'بتن خودتراکم (SCC)، بتن توانمند/فوق‌توانمند (HPC/UHPC) و بتن الیافی (FRC)', titleEn: 'Self-Consolidating (SCC), HPC/UHPC & Fiber-Reinforced Concrete (FRC)', status: 'active', targetPhase: 7, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_special_sustainable_conc', titleFa: 'بتن سبک/سنگین، شاتکریت/RCC/حجیم، پیش‌ساخته، کم‌کربن LC3/RCA و چاپ سه‌بعدی', titleEn: 'Lightweight/Heavyweight, Mass/Shotcrete/RCC, Precast, Low-Carbon LC3/RCA & 3DCP', status: 'active', targetPhase: 7, linkedAssetId: 'f5_calc_mix', hasLesson: true, track: 'concrete_tech' },
      { id: 'f5_fresh_hard', titleFa: 'خواص بتن تازه و سخت‌شده', titleEn: 'Fresh & Hardened Concrete Properties', status: 'shared_tool', targetPhase: 5, linkedAssetId: 'f5_mat_table', hasLesson: true, lessonId: 'f5_hardened_mech', track: 'concrete_tech' },
      { id: 'f5_durability', titleFa: 'دوام و آسیب‌شناسی بتن', titleEn: 'Concrete Durability & Pathology', status: 'active', targetPhase: 7, linkedAssetId: 'f5_calc_mix', hasLesson: true, lessonId: 'f5_durability_corrosion', track: 'concrete_tech' },
      { id: 'f5_tests', titleFa: 'آزمایشگاه و کنترل کیفیت بتن', titleEn: 'Concrete Lab Tests & Quality Control', status: 'active', targetPhase: 5, linkedAssetId: 'f5_calc_mix', hasLesson: true, lessonId: 'f5_concrete_lab_ndt', track: 'concrete_tech' },
      { id: 'f5_advanced_conc', titleFa: 'بتن‌های ویژه و فناوری‌های نوین (SCC، FRC، UHPC)', titleEn: 'Special Concretes & Emerging Tech (SCC, FRC, UHPC)', status: 'active', targetPhase: 7, linkedAssetId: 'f5_calc_mix', hasLesson: true, lessonId: 'f5_scc_hpc_frc', track: 'concrete_tech' },
      // Track B — Reinforced Concrete Analysis & Design (existing IDs preserved 100%; Phase 8: RC-01..09,11,13; Phase 9: RC-10,12,14..19)
      { id: 'f5_rebar', titleFa: 'مشخصات میلگرد و چسبندگی', titleEn: 'Reinforcing Steel & Bond Mechanics', status: 'shared_tool', targetPhase: 8, linkedAssetId: 'f5_stress_strain', hasLesson: true, lessonId: 'f5_rc_behavior', track: 'rc_design' },
      { id: 'f5_rc_behavior', titleFa: 'رفتار مرکب بتن‌آرمه، مقطع تبدیل‌یافته و حالات حدی (LRFD)', titleEn: 'Composite RC Flexural Behavior & Limit States (LRFD)', status: 'shared_tool', targetPhase: 8, linkedAssetId: 'f5_rc_studio', hasLesson: true, track: 'rc_design' },
      { id: 'f5_beam_design', titleFa: 'تحلیل و طراحی خمشی تیر (مستطیلی، T و دوبل‌آرماتوره)', titleEn: 'RC Beam Flexural Design (Rect, T-Beam & Doubly Reinforced)', status: 'active', targetPhase: 8, linkedAssetId: 'f5_calc_flex', hasLesson: true, track: 'rc_design' },
      { id: 'f5_shear_torsion', titleFa: 'طراحی برش، خاموت و پیچش ترکیبی', titleEn: 'RC Shear, Stirrups & Combined Torsion Design', status: 'active', targetPhase: 8, linkedAssetId: 'f5_calc_shear', hasLesson: true, track: 'rc_design' },
      { id: 'f5_col_design', titleFa: 'طراحی ستون کوتاه/لاغر، پوش P–M و خمش دومحوره (برسلر)', titleEn: 'Short/Slender RC Columns, P–M Envelope & Bresler Biaxial', status: 'active', targetPhase: 8, linkedAssetId: 'f5_calc_col', hasLesson: true, track: 'rc_design' },
      { id: 'f5_slab_design', titleFa: 'دال یک‌طرفه/دوطرفه (DDM)، دال تخت و برش پانچ', titleEn: 'One/Two-Way Slabs (DDM), Flat Plate & Punching Shear', status: 'active', targetPhase: 8, linkedAssetId: 'f5_calc_flex', hasLesson: true, track: 'rc_design' },
      { id: 'f5_shear_wall', titleFa: 'دیوارهای برشی ویژه، المان مرزی (SBE)، تیر پیوند قطری و برج‌های بتنی', titleEn: 'Special Structural Walls, SBE, Coupling Beams & Tall RC', status: 'active', targetPhase: 9, linkedAssetId: 'f5_calc_col', hasLesson: true, track: 'rc_design' },
      { id: 'f5_seismic_smf', titleFa: 'طراحی لرزه‌ای ظرفیت، قاب خمشی ویژه (SMF)، SCWB و چشمه اتصال', titleEn: 'Seismic Capacity Design, SMF, SCWB & Beam-Column Joints', status: 'active', targetPhase: 9, linkedAssetId: 'f5_calc_col', hasLesson: true, track: 'rc_design' },
      { id: 'f5_precast_tall', titleFa: 'نواحی ناپیوستگی (D-Regions)، کنسول کوتاه STM و سازه‌های پیش‌ساخته', titleEn: 'D-Regions, Corbel STM & Precast Concrete Systems', status: 'active', targetPhase: 9, linkedAssetId: 'f5_calc_shear', hasLesson: true, track: 'rc_design' },
      { id: 'f5_footing', titleFa: 'طراحی سازه‌ای پی‌های بتن‌آرمه (منفرد، نواری، گسترده و سرشمع)', titleEn: 'RC Foundations & Footings (Isolated, Strip, Mat & Pile Caps)', status: 'active', targetPhase: 8, linkedAssetId: 'f5_calc_shear', hasLesson: true, track: 'rc_design' },
      { id: 'f5_anchorage', titleFa: 'طول مهاری، قلاب استاندارد، وصله و جزئیات اجرایی (RC-13)', titleEn: 'Development Length, Hooks, Splices & RC Detailing', status: 'active', targetPhase: 8, linkedAssetId: 'f5_calc_service', hasLesson: true, track: 'rc_design' },
      { id: 'f5_serviceability', titleFa: 'کنترل بهره‌برداری: خیز آنی (برانسون/بیشاف)، خیز بلندمدت و عرض ترک', titleEn: 'Serviceability: Branson/Bischoff Deflection & Crack Control', status: 'active', targetPhase: 8, linkedAssetId: 'f5_calc_service', hasLesson: true, track: 'rc_design' },
      { id: 'f5_detailing', titleFa: 'جزئیات اجرایی آرماتورگذاری، پوشش، پله و مخزن', titleEn: 'RC Reinforcement Detailing, Cover, Stairs & Tanks', status: 'active', targetPhase: 8, linkedAssetId: 'f5_calc_service', hasLesson: true, lessonId: 'f5_anchorage', track: 'rc_design' },
      { id: 'f5_prestressed', titleFa: 'بتن پیش‌تنیده و پس‌کشیده، افت‌ها، متعادل‌سازی بار و پل‌های بتنی', titleEn: 'Prestressed & Post-Tensioned Concrete, Losses & Bridges', status: 'active', targetPhase: 9, linkedAssetId: 'f5_calc_service', hasLesson: true, track: 'rc_design' },
      { id: 'f5_nonlinear_fem_software', titleFa: 'تحلیل غیرخطی، مفصل پلاستیک، پوش‌آور، FEM و ممیزی نرم‌افزارها (RC-20)', titleEn: 'Nonlinear Analysis, Plastic Hinges, Pushover, FEM & Software Audit (RC-20)', status: 'active', targetPhase: 10, linkedAssetId: 'f5_calc_col', hasLesson: true, track: 'rc_design' },
      { id: 'f5_assessment_retrofit_capstone', titleFa: 'ارزیابی سازه موجود، مقاوم‌سازی (FRP/ژاکت) و پروژه‌های جامع ۹ و ۱۰ (RC-21)', titleEn: 'Existing RC Assessment, CFRP/Jacketing Retrofit & Capstone Projects 9–10 (RC-21)', status: 'active', targetPhase: 10, linkedAssetId: 'f5_calc_col', hasLesson: true, track: 'rc_design' },
    ],
    canonicalAssets: [
      { id: 'f5_calc_mix', labelFa: 'آزمایشگاه بتن: طرح اختلاط حجم مطلق ACI 211', labelEn: 'Concrete Lab: ACI 211 Absolute-Volume Mix Design', badge: 'Concrete Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'concrete_lab', concreteMode: 'mix_design' } },
      { id: 'f5_calc_flex', labelFa: 'آزمایشگاه بتن‌آرمه: طراحی خمش تیر با بلوک ویتنی', labelEn: 'RC Lab: Beam Flexural Capacity & Strain Check', badge: 'Concrete Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'concrete_lab', concreteMode: 'rc_beam_flexure' } },
      { id: 'f5_calc_shear', labelFa: 'آزمایشگاه بتن‌آرمه: طراحی خاموت برشی ACI 318', labelEn: 'RC Lab: Stirrup Shear Design & Caps', badge: 'Concrete Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'concrete_lab', concreteMode: 'rc_beam_shear' } },
      { id: 'f5_calc_col', labelFa: 'آزمایشگاه بتن‌آرمه: نقطه اندرکنش ستون P-M', labelEn: 'RC Lab: Column P-M Interaction Point', badge: 'Concrete Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'concrete_lab', concreteMode: 'rc_column_pm' } },
      { id: 'f5_calc_service', labelFa: 'آزمایشگاه بتن‌آرمه: طول مهاری، خیز بلندمدت و پیش‌تنیده', labelEn: 'RC Lab: Anchorage, Creep Deflection & Prestress', badge: 'Concrete Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'concrete_lab', concreteMode: 'rc_anchorage_service' } },
      { id: 'f5_rc_studio', labelFa: 'استودیو سه‌بعدی رفتار خمش، ترک و آرماتور کششی', labelEn: '3D Cantilever & Composite Cracking Visualizer', badge: 'Shared 3D', isPrimaryHome: false, target: { kind: 'animation', sceneId: 'cantilever' } },
      { id: 'f5_stress_strain', labelFa: 'آزمایشگاه منحنی تنش–کرنش فولاد و بتن (فصل ۳)', labelEn: 'Stress-Strain Curve Lab (Shared Ch.3)', badge: 'Shared Ch.3', isPrimaryHome: false, target: { kind: 'chapter', chapterId: 'ch03' } },
      { id: 'f5_mat_table', labelFa: 'جدول خواص مصالح مهندسی (ضمائم)', labelEn: 'Engineering Material Properties Table', badge: 'App. D', isPrimaryHome: false, target: { kind: 'appendix', tab: 'materials' } },
    ],
  },
  {
    id: 'fac06',
    num: 6,
    code: 'CE-600',
    titleFa: 'مهندسی فولاد',
    titleEn: 'Structural Steel Design',
    summaryFa:
      'رفتار فولاد ساختمانی، اعضای کششی و فشاری، کمانش کلی و موضعی، طراحی تیر و ستون و تیرورق، اتصالات پیچی و جوشی، مهاربندها، خستگی و حفاظت.',
    summaryEn:
      'Structural steel mechanics, tension & compression members, global & local buckling, beam/column/plate-girder design, bolted & welded connections, bracing, fatigue & corrosion.',
    accentColor: 'violet',
    readiness: 'active',
    targetPhase: 7,
    subtopics: [
      { id: 'f6_intro_fundamentals', titleFa: 'مبانی سازه‌های فولادی، مسیر بار و نقشه‌خوانی', titleEn: 'Steel Structures Fundamentals, Load Path & Drawings', status: 'active', targetPhase: 3, linkedAssetId: 'f6_frame2d', hasLesson: true },
      { id: 'f6_properties', titleFa: 'خواص فولاد ساختمانی', titleEn: 'Structural Steel Properties', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_materials', hasLesson: true },
      { id: 'f6_stress_strain', titleFa: 'منحنی تنش و کرنش', titleEn: 'Steel Stress-Strain Curve', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_mat_lab', hasLesson: true, lessonId: 'f6_properties' },
      { id: 'f6_sections_geometry', titleFa: 'هندسه مقاطع، خواص سطح مقطع و فشردگی', titleEn: 'Cross-Section Geometry, Properties & Compactness', status: 'active', targetPhase: 4, linkedAssetId: 'f6_shapes', hasLesson: true },
      { id: 'f6_design_philosophy', titleFa: 'فلسفه طراحی، حالات حدی و LRFD در برابر ASD', titleEn: 'Design Philosophy, Limit States & LRFD vs. ASD', status: 'active', targetPhase: 4, linkedAssetId: 'f6_calc_tension', hasLesson: true },
      { id: 'f6_tension', titleFa: 'اعضای کششی', titleEn: 'Tension Members & Net Area', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_calc_tension', hasLesson: true },
      { id: 'f6_compression', titleFa: 'اعضای فشاری', titleEn: 'Compression Members', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_calc_comp', hasLesson: true },
      { id: 'f6_buckling', titleFa: 'کمانش کلی و موضعی', titleEn: 'Global & Local Buckling', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_adv_buckling', hasLesson: true, lessonId: 'f6_compression' },
      { id: 'f6_beams', titleFa: 'طراحی تیر فولادی', titleEn: 'Steel Beam Design', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_calc_ltb', hasLesson: true },
      { id: 'f6_columns', titleFa: 'طراحی ستون و تیرستون فولادی', titleEn: 'Steel Column & Beam-Column Design', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_calc_buckling', hasLesson: true },
      { id: 'f6_plate_girder', titleFa: 'تیرورق', titleEn: 'Plate Girders', status: 'active', targetPhase: 7, linkedAssetId: 'f6_calc_plate', hasLesson: true },
      { id: 'f6_composite_col', titleFa: 'ستون مرکب', titleEn: 'Composite Columns', status: 'active', targetPhase: 7, linkedAssetId: 'f6_calc_plate', hasLesson: true },
      { id: 'f6_bolted', titleFa: 'اتصالات پیچی', titleEn: 'Bolted Connections', status: 'active', targetPhase: 7, linkedAssetId: 'f6_calc_conn', hasLesson: true },
      { id: 'f6_welded', titleFa: 'اتصالات جوشی', titleEn: 'Welded Connections', status: 'active', targetPhase: 7, linkedAssetId: 'f6_calc_conn', hasLesson: true },
      { id: 'f6_frames', titleFa: 'قاب‌های فولادی', titleEn: 'Moment & Braced Steel Frames', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_frame2d', hasLesson: true },
      { id: 'f6_bracing', titleFa: 'مهاربندها', titleEn: 'Bracing Systems (CBF / EBF)', status: 'active', targetPhase: 7, linkedAssetId: 'f6_frame2d', hasLesson: true, lessonId: 'f6_frames' },
      { id: 'f6_stability', titleFa: 'پایداری سازه و تحلیل پیشرفته (P-Δ، غیرخطی و FEM)', titleEn: 'Frame Stability, Second-Order P-Δ, Nonlinear Pushover & Connection FEM', status: 'active', targetPhase: 10, linkedAssetId: 'f6_frame2d', hasLesson: true },
      { id: 'f6_fatigue', titleFa: 'خستگی، شکست و مقاوم‌سازی', titleEn: 'Fatigue, Fracture & Retrofitting', status: 'active', targetPhase: 9, linkedAssetId: 'f6_adv_fatigue', hasLesson: true, lessonId: 'f6_corrosion' },
      { id: 'f6_corrosion', titleFa: 'ساخت، نصب، بازرسی NDT، خوردگی و حریق', titleEn: 'Fabrication, Erection, NDT, Corrosion & Fire Protection', status: 'active', targetPhase: 9, linkedAssetId: 'f6_materials', hasLesson: true },
      { id: 'f6_detailing', titleFa: 'جزئیات اجرایی سازه‌های فولادی', titleEn: 'Steel Detailing', status: 'active', targetPhase: 7, linkedAssetId: 'f6_calc_conn', hasLesson: true },
      { id: 'f6_software_workflow', titleFa: 'نرم‌افزارها، BIM و گردش کار ممیزی دستی', titleEn: 'Design Software, BIM & Independent Hand-Verification Workflow', status: 'active', targetPhase: 11, linkedAssetId: 'f6_frame2d', hasLesson: true },
      { id: 'f6_capstone_projects', titleFa: 'پروژه‌های جامع طراحی سازه‌های فولادی (۱۴ پروژه و دفترچه محاسبات)', titleEn: '14 Capstone Steel Design Projects & Calculation Report', status: 'active', targetPhase: 12, linkedAssetId: 'f6_calc_ltb', hasLesson: true },
    ],
    canonicalAssets: [
      { id: 'f6_calc_tension', labelFa: 'آزمایشگاه فولاد: اعضای کششی و برش بلوکی', labelEn: 'Steel Lab: Tension Member & Block Shear', badge: 'Steel Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'steel_lab', steelMode: 'tension_member' } },
      { id: 'f6_calc_comp', labelFa: 'آزمایشگاه فولاد: کمانش ستون AISC و لاغری بال', labelEn: 'Steel Lab: Compression Column Buckling', badge: 'Steel Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'steel_lab', steelMode: 'compression_member' } },
      { id: 'f6_calc_ltb', labelFa: 'آزمایشگاه فولاد: کمانش جانبی–پیچشی تیر LTB و برش جان', labelEn: 'Steel Lab: Beam LTB (Zone 1/2/3) & Shear', badge: 'Steel Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'steel_lab', steelMode: 'beam_ltb' } },
      { id: 'f6_calc_conn', labelFa: 'آزمایشگاه فولاد: اتصالات پیچی و جوش گوشه', labelEn: 'Steel Lab: Bolted Shear/Bearing & Fillet Weld', badge: 'Steel Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'steel_lab', steelMode: 'bolted_weld' } },
      { id: 'f6_calc_plate', labelFa: 'آزمایشگاه فولاد: تیرورق سخت‌کننده‌دار و ستون مرکب', labelEn: 'Steel Lab: Plate Girder & Composite Column', badge: 'Steel Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'steel_lab', steelMode: 'composite_plate' } },
      { id: 'f6_shapes', labelFa: 'جداول پروفیل‌های فولادی استاندارد (W-Shapes)', labelEn: 'Standard Steel W-Shapes Table (Appendix)', badge: 'App. Steel', isPrimaryHome: true, target: { kind: 'appendix', tab: 'steel_shapes' } },
      { id: 'f6_calc_buckling', labelFa: 'محاسبه‌گر کمانش ستون (اویلر / پارابولای جانسون)', labelEn: 'Column Buckling (Euler / Johnson)', badge: 'Buckling Lab', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'column_buckling' } },
      { id: 'f6_calc_axial', labelFa: 'محاسبه‌گر تنش محوری، سوراخ و اتکایی (۰۱)', labelEn: 'Axial Net-Area & Bearing Stress (01)', badge: 'Axial & Shear', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'axial_stress' } },
      { id: 'f6_adv_buckling', labelFa: 'مبحث پیشرفته کمانش، تمرکز تنش و مرکز برش', labelEn: 'Advanced: Buckling & Shear Center (Open Sections)', badge: 'Shared Adv.', isPrimaryHome: false, target: { kind: 'advanced', topicId: 'shear_center' } },
      { id: 'f6_adv_fatigue', labelFa: 'مبحث پیشرفته خستگی (S-N) و مکانیک شکست (KI)', labelEn: 'Advanced: Fatigue S-N & Fracture KI', badge: 'Shared Adv.', isPrimaryHome: false, target: { kind: 'advanced', topicId: 'fatigue_sn' } },
      { id: 'f6_mat_lab', labelFa: 'آزمایشگاه سه‌بعدی تست کشش فلزات', labelEn: '3D Structural Steel Tensile Studio', badge: 'Shared 3D', isPrimaryHome: false, target: { kind: 'animation', sceneId: 'material_lab' } },
      { id: 'f6_frame2d', labelFa: 'تحلیلگر قاب فولادی مرتبه دوم P-Δ و تشخیص کمانش', labelEn: '2D Frame P-Δ Stability & Buckling Solver', badge: 'Shared FEM', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'frame_2d' } },
      { id: 'f6_materials', labelFa: 'جدول خواص مکانیکی فولاد و آلیاژها', labelEn: 'Steel & Alloy Mechanical Properties', badge: 'Shared App.', isPrimaryHome: false, target: { kind: 'appendix', tab: 'materials' } },
    ],
  },
  {
    id: 'fac07',
    num: 7,
    code: 'CE-700',
    titleFa: 'مهندسی زلزله و دینامیک سازه',
    titleEn: 'Earthquake Engineering & Structural Dynamics',
    summaryFa:
      'لرزه‌شناسی مهندسی، ارتعاش سیستم‌های SDOF و MDOF، طیف پاسخ، تحلیل طیفی و تاریخچه زمانی، رفتار غیرخطی، شکل‌پذیری، جداسازهای لرزه‌ای و بهسازی.',
    summaryEn:
      'Engineering seismology, SDOF/MDOF vibration, response spectra, modal & time-history analysis, inelastic behavior, ductility, base isolation, dampers, and seismic retrofit.',
    accentColor: 'rose',
    readiness: 'active',
    targetPhase: 8,
    subtopics: [
      { id: 'f7_seismology', titleFa: 'مبانی زلزله‌شناسی', titleEn: 'Fundamentals of Seismology', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true },
      { id: 'f7_faults', titleFa: 'گسل‌ها و خطر لرزهای', titleEn: 'Faults & Seismic Hazard Analysis', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, lessonId: 'f7_seismology' },
      { id: 'f7_waves', titleFa: 'امواج لرزهای', titleEn: 'Seismic Waves', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, lessonId: 'f7_seismology' },
      { id: 'f7_dynamics', titleFa: 'دینامیک سازه', titleEn: 'Structural Dynamics', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true },
      { id: 'f7_vibration', titleFa: 'ارتعاش آزاد و اجباری', titleEn: 'Free & Forced Vibration', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, lessonId: 'f7_dynamics' },
      { id: 'f7_sdof', titleFa: 'سیستم یک درجه آزادی', titleEn: 'Single-Degree-of-Freedom (SDOF)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, lessonId: 'f7_dynamics' },
      { id: 'f7_mdof', titleFa: 'سیستم چند درجه آزادی', titleEn: 'Multi-Degree-of-Freedom (MDOF)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_mdof', hasLesson: true },
      { id: 'f7_spectrum', titleFa: 'طیف پاسخ', titleEn: 'Elastic & Inelastic Response Spectra', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_elf', hasLesson: true },
      { id: 'f7_equiv_static', titleFa: 'تحلیل استاتیکی معادل', titleEn: 'Equivalent Lateral Force Method', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_elf', hasLesson: true },
      { id: 'f7_modal_spec', titleFa: 'تحلیل طیفی', titleEn: 'Modal Response Spectrum Analysis', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_mdof', hasLesson: true },
      { id: 'f7_time_history', titleFa: 'تحلیل تاریخچه زمانی', titleEn: 'Linear & Nonlinear Time-History', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_mdof', hasLesson: true, lessonId: 'f7_modal_spec' },
      { id: 'f7_nonlinear', titleFa: 'رفتار غیرخطی', titleEn: 'Nonlinear Inelastic Response', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_duc', hasLesson: true, lessonId: 'f7_ductility' },
      { id: 'f7_ductility', titleFa: 'شکل‌پذیری', titleEn: 'Ductility & Force Reduction Factor (R)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_duc', hasLesson: true },
      { id: 'f7_irregularity', titleFa: 'نامنظمی سازه', titleEn: 'Plan & Vertical Irregularities', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_duc', hasLesson: true },
      { id: 'f7_torsion', titleFa: 'پیچش سازه', titleEn: 'Accidental & Inherent Structural Torsion', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_duc', hasLesson: true, lessonId: 'f7_irregularity' },
      { id: 'f7_isolators', titleFa: 'جداسازهای لرزهای', titleEn: 'Seismic Base Isolation', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_iso', hasLesson: true },
      { id: 'f7_dampers', titleFa: 'میراگرها', titleEn: 'Supplemental Energy Dissipators', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_iso', hasLesson: true, lessonId: 'f7_isolators' },
      { id: 'f7_retrofit', titleFa: 'بهسازی لرزهای', titleEn: 'Seismic Retrofitting', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_duc', hasLesson: true },
      { id: 'f7_vulnerability', titleFa: 'ارزیابی آسیب‌پذیری', titleEn: 'Vulnerability & Fragility Assessment', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_duc', hasLesson: true, lessonId: 'f7_retrofit', track: 'applied_seismic' },
      { id: 'f7_seismic_design', titleFa: 'اصول طراحی لرزهای سازه‌های فولادی و بتنی', titleEn: 'Seismic Design of Steel & RC Buildings', status: 'shared_tool', targetPhase: 8, linkedAssetId: 'f7_frame2d_lateral', hasLesson: true, track: 'applied_seismic' },
      // Main Course: Structural Dynamics and Applications to Earthquake Engineering (Chopra 4th Ed. — Parts I–III + Appendices)
      { id: 'f7_ch01', titleFa: 'فصل ۱: معادلات حرکت، تعریف مسئله و روش‌های حل (+ ضمیمه ۱)', titleEn: 'Ch. 1: Equations of Motion & Solution Methods (+ App. 1)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'chopra_part1' },
      { id: 'f7_ch02', titleFa: 'فصل ۲: ارتعاش آزاد (نامیرا، ویسکوز، انرژی و کولمب)', titleEn: 'Ch. 2: Free Vibration (Undamped, Viscous & Coulomb)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'chopra_part1' },
      { id: 'f7_ch03', titleFa: 'فصل ۳: پاسخ به تحریک هارمونیک و تناوبی (+ ضمیمه ۳)', titleEn: 'Ch. 3: Response to Harmonic & Periodic Excitations (+ App. 3)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'chopra_part1' },
      { id: 'f7_ch04', titleFa: 'فصل ۴: پاسخ به تحریک دلخواه، پله‌ای و پالسی', titleEn: 'Ch. 4: Response to Arbitrary, Step & Pulse Excitations', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'chopra_part1' },
      { id: 'f7_ch05', titleFa: 'فصل ۵: ارزیابی عددی پاسخ دینامیکی SDOF', titleEn: 'Ch. 5: Numerical Evaluation of Dynamic Response (SDOF)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'chopra_part1' },
      { id: 'f7_ch06', titleFa: 'فصل ۶: پاسخ زلزله‌ای سیستم‌های خطی (+ ضمیمه ۶ السنترو)', titleEn: 'Ch. 6: Earthquake Response of Linear Systems (+ App. 6)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_elf', hasLesson: true, track: 'chopra_part1' },
      { id: 'f7_ch07', titleFa: 'فصل ۷: پاسخ زلزله‌ای سیستم‌های غیرخطی و شکل‌پذیری', titleEn: 'Ch. 7: Earthquake Response of Inelastic Systems', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_duc', hasLesson: true, track: 'chopra_part1' },
      { id: 'f7_ch08', titleFa: 'فصل ۸: سیستم‌های تعمیم‌یافته یک درجه آزادی (+ ضمیمه ۸)', titleEn: 'Ch. 8: Generalized SDOF Systems & Rayleigh (+ App. 8)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'chopra_part1' },
      { id: 'f7_ch09', titleFa: 'فصل ۹: معادلات حرکت MDOF، تراکم استاتیکی و پلان نامتقارن', titleEn: 'Ch. 9: MDOF Equations of Motion & Unsymmetric Plan', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_mdof', hasLesson: true, track: 'chopra_part2' },
      { id: 'f7_ch10', titleFa: 'فصل ۱۰: ارتعاش آزاد سیستم‌های MDOF و مقادیر ویژه', titleEn: 'Ch. 10: MDOF Free Vibration & Eigenvalue Methods', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_mdof', hasLesson: true, track: 'chopra_part2' },
      { id: 'f7_ch11', titleFa: 'فصل ۱۱: میرایی در سازه‌ها (کلاسیک ریلی/کاگی و غیرکلاسیک)', titleEn: 'Ch. 11: Damping in Structures', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_mdof', hasLesson: true, track: 'chopra_part2' },
      { id: 'f7_ch12', titleFa: 'فصل ۱۲: تحلیل دینامیکی خطی، TMD، مشارکت و شتاب مود', titleEn: 'Ch. 12: Dynamic Analysis of Linear MDOF Systems & TMD', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_mdof', hasLesson: true, track: 'chopra_part2' },
      { id: 'f7_ch13', titleFa: 'فصل ۱۳: تحلیل زلزله‌ای سیستم‌های خطی (RHA، RSA، SRSS/CQC)', titleEn: 'Ch. 13: Earthquake Analysis of Linear Systems', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_mdof', hasLesson: true, track: 'chopra_part2' },
      { id: 'f7_ch14', titleFa: 'فصل ۱۴: تحلیل سیستم‌های با میرایی غیرکلاسیک (+ ضمیمه ۱۴)', titleEn: 'Ch. 14: Nonclassically Damped Linear Systems (+ App. 14)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_iso', hasLesson: true, track: 'chopra_part2' },
      { id: 'f7_ch15', titleFa: 'فصل ۱۵: کاهش درجات آزادی و بردارهای ریتز', titleEn: 'Ch. 15: Reduction of Degrees of Freedom & Ritz Vectors', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_mdof', hasLesson: true, track: 'chopra_part2' },
      { id: 'f7_ch16', titleFa: 'فصل ۱۶: ارزیابی عددی پاسخ دینامیکی MDOF', titleEn: 'Ch. 16: Numerical Evaluation of Dynamic Response (MDOF)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_mdof', hasLesson: true, track: 'chopra_part2' },
      { id: 'f7_ch17', titleFa: 'فصل ۱۷: سیستم‌های با جرم و الاستیسیته توزیع‌شده', titleEn: 'Ch. 17: Systems with Distributed Mass and Elasticity', status: 'active', targetPhase: 8, linkedAssetId: 'f7_frame2d_lateral', hasLesson: true, track: 'chopra_part2' },
      { id: 'f7_ch18', titleFa: 'فصل ۱۸: مقدمه روش اجزای محدود در دینامیک سازه', titleEn: 'Ch. 18: Introduction to FEM in Structural Dynamics', status: 'active', targetPhase: 8, linkedAssetId: 'f7_frame2d_lateral', hasLesson: true, track: 'chopra_part2' },
      { id: 'f7_ch19', titleFa: 'فصل ۱۹: پاسخ زلزله‌ای ساختمان‌های الاستیک خطی', titleEn: 'Ch. 19: Earthquake Response of Linearly Elastic Buildings', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_mdof', hasLesson: true, track: 'chopra_part3' },
      { id: 'f7_ch20', titleFa: 'فصل ۲۰: تحلیل و پاسخ زلزله‌ای ساختمان‌های غیرالاستیک (MPA)', titleEn: 'Ch. 20: Earthquake Analysis of Inelastic Buildings (MPA)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_duc', hasLesson: true, track: 'chopra_part3' },
      { id: 'f7_ch21', titleFa: 'فصل ۲۱: دینامیک زلزله‌ای ساختمان‌های جداسازی‌شده از پایه', titleEn: 'Ch. 21: Earthquake Dynamics of Base-Isolated Buildings', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_iso', hasLesson: true, track: 'chopra_part3' },
      { id: 'f7_ch22', titleFa: 'فصل ۲۲: دینامیک سازه در آیین‌نامه‌های ساختمانی', titleEn: 'Ch. 22: Structural Dynamics in Building Codes', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_elf', hasLesson: true, track: 'chopra_part3' },
      { id: 'f7_ch23', titleFa: 'فصل ۲۳: دینامیک سازه در دستورالعمل‌های ارزیابی ساختمان', titleEn: 'Ch. 23: Structural Dynamics in Evaluation Guidelines', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_duc', hasLesson: true, track: 'chopra_part3' },
      { id: 'f7_app_a', titleFa: 'ضمیمه A: روش تحلیل پاسخ در حوزه فرکانس (DFT/FFT)', titleEn: 'Appendix A: Frequency-Domain Method (DFT/FFT)', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'chopra_appendices' },
      { id: 'f7_app_b', titleFa: 'ضمیمه B: راهنمای جامع نمادگذاری و واحدها', titleEn: 'Appendix B: Comprehensive Notation Guide', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'chopra_appendices' },
      { id: 'f7_app_c', titleFa: 'ضمیمه C و نمایه: پاسخ مسائل منتخب و واژه‌نامه موضوعی', titleEn: 'Appendix C & Index: Selected Problem Answers', status: 'active', targetPhase: 8, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'chopra_appendices' },
      { id: 'f7_msc_psha_records', titleFa: 'ارشد EQ-501 · تحلیل احتمالاتی خطر لرزه‌ای PSHA، تجزیهٔ خطر و انتخاب و مقیاس‌کردن رکورد', titleEn: 'MSc EQ-501 · Probabilistic Seismic Hazard Analysis, Disaggregation and Record Selection/Scaling', status: 'active', targetPhase: 13, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'msc_graduate' },
      { id: 'f7_msc_ida_fragility', titleFa: 'ارشد EQ-502 · تحلیل دینامیکی فزاینده IDA، منحنی شکنندگی و ارزیابی فروریزش', titleEn: 'MSc EQ-502 · Incremental Dynamic Analysis, Fragility Curves and Collapse Assessment', status: 'active', targetPhase: 13, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'msc_graduate' },
      { id: 'f7_msc_ssi', titleFa: 'ارشد EQ-503 · اندرکنش خاک و سازه SSI: فنر و میرایی پی، افزایش دوره و حرکت ورودی پی', titleEn: 'MSc EQ-503 · Soil–Structure Interaction: Foundation Springs/Damping, Period Elongation and Foundation Input Motion', status: 'active', targetPhase: 13, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'msc_graduate' },
      { id: 'f7_msc_bridge_industrial_retrofit', titleFa: 'ارشد EQ-504 · بهسازی لرزه‌ای پل و سازهٔ صنعتی: ژاکت و FRP، مهاربند و جداسازی و ظرفیت تغییرشکل', titleEn: 'MSc EQ-504 · Seismic Retrofit of Bridges & Industrial Structures: Jacketing/FRP, Bracing, Isolation and Deformation Capacity', status: 'active', targetPhase: 13, linkedAssetId: 'f7_calc_sdof', hasLesson: true, track: 'msc_graduate' },
    ],
    canonicalAssets: [
      { id: 'f7_calc_sdof', labelFa: 'آزمایشگاه زلزله: ارتعاش آزاد و اجباری SDOF و تشدید', labelEn: 'Seismic Lab: SDOF Free/Forced Vibration & Resonance', badge: 'Seismic Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'seismic_lab', seismicMode: 'sdof_vibration' } },
      { id: 'f7_calc_mdof', labelFa: 'آزمایشگاه زلزله: تحلیل مودال ۲طبقه MDOF و ترکیب SRSS', labelEn: 'Seismic Lab: 2-Story MDOF Modal Eigenvalues & SRSS', badge: 'Seismic Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'seismic_lab', seismicMode: 'mdof_modal' } },
      { id: 'f7_calc_elf', labelFa: 'آزمایشگاه زلزله: طیف طرح و تحلیل استاتیکی معادل', labelEn: 'Seismic Lab: Design Spectrum & Equivalent Static ELF', badge: 'Seismic Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'seismic_lab', seismicMode: 'equiv_static' } },
      { id: 'f7_calc_duc', labelFa: 'آزمایشگاه زلزله: شکل‌پذیری μ، Rμ و پیچش اتفاقی پلان', labelEn: 'Seismic Lab: Ductility μ, Rμ & Story Plan Torsion', badge: 'Seismic Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'seismic_lab', seismicMode: 'ductility_torsion' } },
      { id: 'f7_calc_iso', labelFa: 'آزمایشگاه زلزله: جداسازی پایه لرزه‌ای LRB و میرایی معادل', labelEn: 'Seismic Lab: Base Isolation LRB & Equivalent Damping', badge: 'Seismic Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'seismic_lab', seismicMode: 'base_isolation_damping' } },
      { id: 'f7_frame2d_lateral', labelFa: 'تحلیل بار جانبی استاتیکی و P-Δ روی قاب دوبعدی (مشترک)', labelEn: '2D Lateral Load & P-Δ Frame Analysis (Shared)', badge: 'Shared FEM', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'frame_2d' } },
    ],
  },
  {
    id: 'fac08',
    num: 8,
    code: 'CE-800',
    titleFa: 'مهندسی آب و محیط‌زیست',
    titleEn: 'Water Resources & Environmental Engineering',
    summaryFa:
      'مکانیک سیالات، هیدرولیک کانال‌های باز و لوله‌های تحت فشار، هیدرولوژی، سازه‌های هیدرولیکی، منابع آب و تصفیه آب و فاضلاب.',
    summaryEn:
      'Fluid mechanics, open-channel & pipe hydraulics, engineering hydrology, hydraulic structures, water resources, water/wastewater treatment, and environmental engineering.',
    accentColor: 'cyan',
    readiness: 'active',
    targetPhase: 9,
    subtopics: [
      { id: 'f8_water_zero', titleFa: 'فیزیک و شیمی آب از صفر و زبان واحدها', titleEn: 'Water Physics/Chemistry from Zero & Units', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'water_group_a' },
      { id: 'f8_fluids', titleFa: 'مکانیک سیالات', titleEn: 'Fluid Mechanics', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'water_group_a' },
      { id: 'f8_hydraulics', titleFa: 'هیدرولیک', titleEn: 'Hydraulics', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'water_group_b' },
      { id: 'f8_open_channel', titleFa: 'جریان در کانال‌ها', titleEn: 'Open-Channel Flow', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_chan', hasLesson: true, track: 'water_group_b' },
      { id: 'f8_pipe_flow', titleFa: 'جریان در لوله‌ها', titleEn: 'Closed-Conduit Pipe Flow', status: 'shared_tool', targetPhase: 9, linkedAssetId: 'f8_vessel_shared', hasLesson: true, lessonId: 'f8_hydraulics', track: 'water_group_b' },
      { id: 'f8_structures', titleFa: 'سازه‌های هیدرولیکی', titleEn: 'Hydraulic Structures (Weirs, Dams, Spillways)', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_hyd', hasLesson: true, track: 'water_group_b' },
      { id: 'f8_sediment_river', titleFa: 'انتقال رسوب، آب‌شستگی و مهندسی رودخانه', titleEn: 'Sediment Transport, Scour & River Engineering', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_chan', hasLesson: true, track: 'water_group_b' },
      { id: 'f8_hydrology', titleFa: 'هیدرولوژی', titleEn: 'Engineering Hydrology', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_hyd', hasLesson: true, track: 'water_group_c' },
      { id: 'f8_water_res', titleFa: 'منابع آب', titleEn: 'Water Resources Planning', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_hyd', hasLesson: true, lessonId: 'f8_hydrology', track: 'water_group_c' },
      { id: 'f8_groundwater_iwrm', titleFa: 'آب زیرزمینی، هیدرولوژی آماری و منابع آب (IWRM)', titleEn: 'Groundwater Wells, Flood Frequency & IWRM', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_hyd', hasLesson: true, track: 'water_group_c' },
      { id: 'f8_water_ww', titleFa: 'مهندسی آب و فاضلاب', titleEn: 'Water Supply & Sewerage', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_wt', hasLesson: true, lessonId: 'f8_water_treat', track: 'water_group_d' },
      { id: 'f8_water_treat', titleFa: 'تصفیه آب', titleEn: 'Water Treatment Processes', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_wt', hasLesson: true, track: 'water_group_d' },
      { id: 'f8_ww_treat', titleFa: 'تصفیه فاضلاب', titleEn: 'Wastewater Treatment', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_ww', hasLesson: true, track: 'water_group_e' },
      { id: 'f8_env', titleFa: 'مهندسی محیط زیست (مرجع)', titleEn: 'Environmental Engineering Overview', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_ww', hasLesson: true, lessonId: 'f8_ww_treat', track: 'water_group_e' },
      { id: 'f8_env_eco', titleFa: 'کیفیت آب رودخانه، انتقال آلاینده و اکوهیدرولیک', titleEn: 'Stream Water Quality, Solute Transport & Ecohydraulics', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_ww', hasLesson: true, track: 'water_group_f' },
      { id: 'f8_software_capstone', titleFa: 'نرم‌افزارهای تخصصی آب و پروژه‌های جامع', titleEn: 'Water Software Workflows (EPANET, SWMM, HEC-RAS/HMS, QGIS)', status: 'active', targetPhase: 9, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'water_group_g' },
      { id: 'f8_msc_solid_waste', titleFa: 'ارشد ENV-501 · مدیریت پسماند جامد: تولید، بازیافت، کمپوست و دفن بهداشتی', titleEn: 'MSc ENV-501 · Solid Waste Management: Generation, Recycling, Composting and Sanitary Landfill', status: 'active', targetPhase: 13, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'msc_graduate' },
      { id: 'f8_msc_air_pollution', titleFa: 'ارشد ENV-502 · آلودگی هوا و کنترل آن: مدل پلوم گاوسی، ذرات و گازها', titleEn: 'MSc ENV-502 · Air Pollution & Control: Gaussian Plume Model, Particles and Gases', status: 'active', targetPhase: 13, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'msc_graduate' },
      { id: 'f8_msc_advanced_treatment', titleFa: 'ارشد ENV-503 · تصفیهٔ پیشرفتهٔ آب و فاضلاب: غشا، اکسیداسیون و حذف مواد مغذی', titleEn: 'MSc ENV-503 · Advanced Water & Wastewater Treatment: Membranes, Oxidation and Nutrient Removal', status: 'active', targetPhase: 13, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'msc_graduate' },
      { id: 'f8_msc_water_quality_model', titleFa: 'ارشد ENV-504 · مدل‌سازی کیفیت آب: انتقال آلاینده، اکسیژن محلول و واسنجی مدل', titleEn: 'MSc ENV-504 · Water-Quality Modelling: Pollutant Transport, Dissolved Oxygen and Calibration', status: 'active', targetPhase: 13, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'msc_graduate' },
      { id: 'f8_msc_eia', titleFa: 'ارشد ENV-505 · ارزیابی اثرات زیست‌محیطی طرح‌های عمرانی (EIA)', titleEn: 'MSc ENV-505 · Environmental Impact Assessment of Civil Projects (EIA)', status: 'active', targetPhase: 13, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'msc_graduate' },
      { id: 'f8_msc_unsteady_hydraulics', titleFa: 'ارشد WAT-501 · هیدرولیک تحلیلی و جریان ناپایدار: سنت‌ونان، موج سیل و ضربهٔ قوچ', titleEn: 'MSc WAT-501 · Analytical & Unsteady Hydraulics: Saint-Venant, Flood Waves and Water Hammer', status: 'active', targetPhase: 13, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'msc_graduate' },
      { id: 'f8_msc_turbulence_cfd', titleFa: 'ارشد WAT-502 · آشفتگی و CFD در مهندسی آب: مدل‌های RANS، مش و اعتبارسنجی', titleEn: 'MSc WAT-502 · Turbulence & CFD in Water Engineering: RANS Models, Meshing and Validation', status: 'active', targetPhase: 13, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'msc_graduate' },
      { id: 'f8_msc_stochastic_hydrology', titleFa: 'ارشد WAT-503 · هیدرولوژی پیشرفته و تصادفی: تحلیل فرکانس سیل و عدم قطعیت', titleEn: 'MSc WAT-503 · Advanced & Stochastic Hydrology: Flood Frequency and Uncertainty', status: 'active', targetPhase: 13, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'msc_graduate' },
      { id: 'f8_msc_dam_eng', titleFa: 'ارشد WAT-504 · مهندسی سد: سد خاکی و بتنی، سرریز و ایمنی سد', titleEn: 'MSc WAT-504 · Dam Engineering: Earth and Concrete Dams, Spillways and Dam Safety', status: 'active', targetPhase: 13, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'msc_graduate' },
      { id: 'f8_msc_water_optimization', titleFa: 'ارشد WAT-505 · بهینه‌سازی و مدیریت منابع آب: تخصیص، بهره‌برداری مخزن و تصمیم', titleEn: 'MSc WAT-505 · Water-Resources Optimisation & Management: Allocation, Reservoir Operation and Decisions', status: 'active', targetPhase: 13, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'msc_graduate' },
      { id: 'f8_msc_river_eng', titleFa: 'ارشد WAT-506 · مهندسی رودخانه: انتقال رسوب، آبشستگی پل و ساماندهی رودخانه', titleEn: 'MSc WAT-506 · River Engineering: Sediment Transport, Bridge Scour and River Training', status: 'active', targetPhase: 13, linkedAssetId: 'f8_calc_pipe', hasLesson: true, track: 'msc_graduate' },
    ],
    canonicalAssets: [
      { id: 'f8_calc_pipe', labelFa: 'آزمایشگاه آب: هیدرولیک لوله تحت فشار دارسی–ویسباخ و هیزن–ویلیامز', labelEn: 'Water Lab: Pipe Hydraulics Darcy & Hazen-Williams', badge: 'Water & Env Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'water_env_lab', waterMode: 'pipe_hydraulics' } },
      { id: 'f8_calc_chan', labelFa: 'آزمایشگاه آب: جریان کانال باز ذوزنقه‌ای مانینگ و عدد فرود', labelEn: 'Water Lab: Open-Channel Manning & Froude', badge: 'Water & Env Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'water_env_lab', waterMode: 'open_channel' } },
      { id: 'f8_calc_hyd', labelFa: 'آزمایشگاه آب: هیدرولوژی منطقی، کرپیچ و جهش هیدرولیکی بلانژه', labelEn: 'Water Lab: Rational Hydrology & Hydraulic Jump', badge: 'Water & Env Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'water_env_lab', waterMode: 'hydrology_structures' } },
      { id: 'f8_calc_wt', labelFa: 'آزمایشگاه آب: تصفیه‌خانه، بارگذاری سطحی SOR و اختلاط سریع G', labelEn: 'Water Lab: Clarifier SOR & Rapid-Mix Gradient G', badge: 'Water & Env Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'water_env_lab', waterMode: 'water_treatment' } },
      { id: 'f8_calc_ww', labelFa: 'آزمایشگاه محیط زیست: سینتیک BOD و منحنی اکسیژن استریتر–فلپس', labelEn: 'Env Lab: Wastewater BOD & Streeter-Phelps DO Sag', badge: 'Water & Env Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'water_env_lab', waterMode: 'wastewater_bod' } },
      { id: 'f8_calc_gvf', labelFa: 'آزمایشگاه هیدرولیک: منحنی انرژی مخصوص E(y)، عمق بحرانی و پروفیل GVF', labelEn: 'Hydraulics Lab: Specific Energy E(y), Critical Depth & GVF Profiles', badge: 'Water & Env Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'water_env_lab', waterMode: 'gvf_specific_energy' } },
      { id: 'f8_calc_hc', labelFa: 'آزمایشگاه هیدرولیک: شبکه حلقوی هاردی–کراس ۲حلقه و ضربه قوچ ژوکوفسکی', labelEn: 'Hydraulics Lab: 2-Loop Hardy-Cross Network & Joukowsky Water Hammer', badge: 'Water & Env Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'water_env_lab', waterMode: 'hardy_cross_network' } },
      { id: 'f8_vessel_shared', labelFa: 'تحلیل تنش محیطی و طولی در لوله‌ها و مخازن تحت فشار (فصل ۱۴)', labelEn: 'Pipe & Pressure Vessel Hoop/Longitudinal Stress (Ch.14)', badge: 'Pressure Vessel', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'pressure_vessel' } },
    ],
  },
  {
    id: 'fac09',
    num: 9,
    code: 'CE-900',
    titleFa: 'نقشه‌برداری و ژئوماتیک',
    titleEn: 'Surveying & Geomatics Engineering',
    summaryFa:
      'ترازیابی، پیمایش، نقشه‌برداری مسیر و ساختمانی، ژئودزی، تعیین موقعیت ماهواره‌ای GPS/GNSS، فتوگرامتری، GIS و محاسبه حجم عملیات خاکی.',
    summaryEn:
      'Leveling, traversing, route & construction surveying, geodesy, GPS/GNSS positioning, photogrammetry, GIS, and area/earthwork volume calculations.',
    accentColor: 'indigo',
    readiness: 'active',
    targetPhase: 9,
    subtopics: [
      { id: 'f9_basics', titleFa: 'مبانی نقشه‌برداری', titleEn: 'Surveying Fundamentals & Error Theory', status: 'active', targetPhase: 9, linkedAssetId: 'f9_calc_lvl', hasLesson: true },
      { id: 'f9_leveling', titleFa: 'ترازیابی', titleEn: 'Differential & Trigonometric Leveling', status: 'active', targetPhase: 9, linkedAssetId: 'f9_calc_lvl', hasLesson: true },
      { id: 'f9_traversing', titleFa: 'پیمایش', titleEn: 'Traversing & Coordinate Adjustment', status: 'active', targetPhase: 9, linkedAssetId: 'f9_calc_trv', hasLesson: true },
      { id: 'f9_route', titleFa: 'نقشه‌برداری مسیر', titleEn: 'Route & Curve Layout', status: 'active', targetPhase: 9, linkedAssetId: 'f9_calc_rte', hasLesson: true },
      { id: 'f9_building', titleFa: 'نقشه‌برداری ساختمانی', titleEn: 'Construction & As-Built Layout', status: 'active', targetPhase: 9, linkedAssetId: 'f9_calc_rte', hasLesson: true, lessonId: 'f9_route' },
      { id: 'f9_geodetic', titleFa: 'نقشه‌برداری ژئودتیک', titleEn: 'Geodetic Surveying & Map Projections', status: 'active', targetPhase: 9, linkedAssetId: 'f9_calc_gnss', hasLesson: true, lessonId: 'f9_gnss' },
      { id: 'f9_gnss', titleFa: 'GPS و GNSS', titleEn: 'GPS / GNSS & RTK Positioning', status: 'active', targetPhase: 9, linkedAssetId: 'f9_calc_gnss', hasLesson: true },
      { id: 'f9_photogram', titleFa: 'فتوگرامتری', titleEn: 'Photogrammetry & UAV Mapping', status: 'active', targetPhase: 9, linkedAssetId: 'f9_calc_gnss', hasLesson: true },
      { id: 'f9_gis', titleFa: 'GIS', titleEn: 'Geographic Information Systems', status: 'active', targetPhase: 9, linkedAssetId: 'f9_calc_gnss', hasLesson: true, lessonId: 'f9_photogram' },
      { id: 'f9_volumes', titleFa: 'محاسبات مساحت و حجم عملیات خاکی', titleEn: 'Area & Earthwork Volume Calculations', status: 'active', targetPhase: 9, linkedAssetId: 'f9_calc_vol', hasLesson: true },
    ],
    canonicalAssets: [
      { id: 'f9_calc_lvl', labelFa: 'آزمایشگاه نقشه‌برداری: ترازیابی تفاضلی، کنترل خطای بست و تعدیل', labelEn: 'Surveying Lab: Differential Leveling & Closure Check', badge: 'Surveying Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'surveying_lab', surveyingMode: 'diff_leveling' } },
      { id: 'f9_calc_trv', labelFa: 'آزمایشگاه نقشه‌برداری: پیمایش بسته، مختصات و دقت نسبی باودیچ', labelEn: 'Surveying Lab: Closed Traverse & Linear Misclosure', badge: 'Surveying Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'surveying_lab', surveyingMode: 'traverse_coords' } },
      { id: 'f9_calc_rte', labelFa: 'آزمایشگاه نقشه‌برداری: پیاده‌سازی قوس دایره‌ای مسیر و وترها', labelEn: 'Surveying Lab: Route Curve Elements & Stakeout', badge: 'Surveying Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'surveying_lab', surveyingMode: 'route_curves' } },
      { id: 'f9_calc_vol', labelFa: 'آزمایشگاه نقشه‌برداری: حجم عملیات خاکی منشوری و تبدیل BCM/LCM/CCM', labelEn: 'Surveying Lab: Prismoidal Earthwork & Swell/Shrink', badge: 'Surveying Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'surveying_lab', surveyingMode: 'earthwork_volume' } },
      { id: 'f9_calc_gnss', labelFa: 'آزمایشگاه ژئوماتیک: فتوگرامتری پهپادی GSD و خط مبنای GNSS', labelEn: 'Geomatics Lab: UAV Photogrammetry GSD & GNSS RMSE', badge: 'Surveying Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'surveying_lab', surveyingMode: 'gnss_photogram' } },
    ],
  },
  {
    id: 'fac10',
    num: 10,
    code: 'CE-950',
    titleFa: 'مدیریت ساخت و اجرا',
    titleEn: 'Construction Engineering & Management',
    summaryFa:
      'اصول اجرای ساختمان، برنامه‌ریزی و کنترل پروژه (CPM/PERT/EVM)، متره و برآورد، صورت‌وضعیت، مدیریت هزینه و منابع، ایمنی کارگاه و BIM.',
    summaryEn:
      'Building construction practices, scheduling & control (CPM/PERT/EVM), quantity take-off, progress billing, cost & resource management, site safety, QA/QC, and BIM.',
    accentColor: 'amber',
    readiness: 'active',
    targetPhase: 9,
    subtopics: [
      { id: 'f10_execution', titleFa: 'نظام فنی و اجرایی و مبانی مدیریت ساخت', titleEn: 'Construction Lifecycle, Actors & Delivery Models', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_cpm', hasLesson: true },
      { id: 'f10_pm', titleFa: 'مدیریت محدوده، WBS، RACI و مکاتبات', titleEn: 'Project Scope, WBS, RACI & Site Documentation', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_cpm', hasLesson: true },
      { id: 'f10_planning', titleFa: 'شبکه PDM/AON، تقویم، گذرهای CPM و ریسک PERT', titleEn: 'PDM/AON Networks, Calendars, CPM Float & PERT', status: 'active', targetPhase: 10, linkedAssetId: 'f10_calc_cpm', hasLesson: true },
      { id: 'f10_scheduling_baseline', titleFa: 'برنامه مبنا، تسطیح منابع، پیشرفت وزنی و منحنی S', titleEn: 'Schedule Baselines, Resource Leveling & S-Curves', status: 'active', targetPhase: 10, linkedAssetId: 'f10_calc_cpm', hasLesson: true },
      { id: 'f10_control', titleFa: 'ارزش کسب‌شده (EVM)، تحلیل تأخیر AACE و برنامه جبرانی (کارگاه ۶)', titleEn: 'EVM Control, AACE 29R-03 Delay & Crashing (WS 6)', status: 'active', targetPhase: 10, linkedAssetId: 'f10_calc_evm', hasLesson: true },
      { id: 'f10_blueprints', titleFa: 'نقشه‌خوانی هماهنگ و قواعد اندازه‌گیری', titleEn: 'Coordinated Blueprints & Measurement Rules', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_tk', hasLesson: true },
      { id: 'f10_takeoff', titleFa: 'متره خاکی، بتن، قالب‌بندی و BBS', titleEn: 'Earthwork, Concrete, Formwork & Rebar BBS QTO', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_tk', hasLesson: true },
      { id: 'f10_qto_steel', titleFa: 'متره فلزی، نازک‌کاری و کسورات بازشو', titleEn: 'Steel, Finishes, Cladding & Deductions QTO', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_tk', hasLesson: true },
      { id: 'f10_qto_infra', titleFa: 'متره راه، ترانشه آب و تأسیسات MEP', titleEn: 'Civil Infrastructure & MEP Technical QTO', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_tk', hasLesson: true },
      { id: 'f10_est_types', titleFa: 'انواع برآورد، بودجه و کلاس‌های AACE 18R-97', titleEn: 'Estimate Classification (AACE 18R-97 & RICS NRM 1)', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_evm', hasLesson: true },
      { id: 'f10_unit_rate', titleFa: 'تجزیه‌بهای واحد (بخشنامه ۹۶/۱۲۳۲۵۷۹)', titleEn: 'Unit-Rate Breakdown (Circular 96/1232579)', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_tk', hasLesson: true },
      { id: 'f10_overhead_risk', titleFa: 'بالاسری (۱.۳۰/۱.۴۱ و ۱۰٪)، تورنادو و گزارش برآورد', titleEn: 'Overhead Floor, Sensitivity & Risk Reserve', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_evm', hasLesson: true },
      { id: 'f10_pricelist_core', titleFa: 'معماری فهرست‌بهای ایران، مقدمات و قفل سال مبنا', titleEn: 'Price List Architecture, Preambles & Year Locking', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_tk', hasLesson: true },
      { id: 'f10_pricelist_1404', titleFa: 'فهارس ۱۴۰۴ ابنیه، راه، مکانیک و برق (کارگاه ۲)', titleEn: '1404 Building, Highway, Mech & Elec Price Lists (WS 2)', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_tk', hasLesson: true },
      { id: 'f10_pricelist_water', titleFa: 'فهارس ۱۴۰۴ آب، فاضلاب، آبیاری و ردیف‌های ستاره‌دار', titleEn: '1404 Water/Sewer/Irrigation Lists, Diff & Starred Items', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_tk', hasLesson: true },
      { id: 'f10_escalation_core', titleFa: 'تعدیل آحاد بها (۱۰۱/۱۷۳۰۷۳)، دوره مبنا و تفکیک مشمول/غیرمشمول', titleEn: 'Price Escalation Fundamentals (101/173073) & Scope Rules', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_evm', hasLesson: true },
      { id: 'f10_escalation_worksheet', titleFa: 'کاربرگ تعدیل چنددوره‌ای، علی‌الحساب/قطعی و کارگاه ۴', titleEn: 'Auditable Escalation Worksheets & Reconciliation (WS 4)', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_evm', hasLesson: true },
      { id: 'f10_billing', titleFa: 'صورت‌وضعیت موقت، صورت‌جلسات و ماده ۲۹ (±۲۵٪)', titleEn: 'Interim Billing (IPC), Site Minutes & Clause 29 (±25%)', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_tk', hasLesson: true },
      { id: 'f10_billing_final', titleFa: 'روکش مالی، پای‌کار، سپرده ۱۰٪ و قطعی (کارگاه ۵)', titleEn: 'Final Account, Materials on Site & 10% Retention (WS 5)', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_evm', hasLesson: true },
      { id: 'f10_tender_delivery', titleFa: 'روش‌های تحویل، مناقصه دوپاکتی و سلسله‌مراتب اسناد (کارگاه ۷)', titleEn: 'Project Delivery Models, Tendering & Precedence (WS 7)', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_evm', hasLesson: true },
      { id: 'f10_contracts_4311', titleFa: 'شرایط عمومی نشریه ۴۳۱۱ و همسان جدید EPC (۱۴۰۳/۳۷۰۳۰۹)', titleEn: 'Pub. 4311 General Conditions & Updated EPC (1403/370309)', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_evm', hasLesson: true },
      { id: 'f10_fidic_claims', titleFa: 'FIDIC 2017/2022، مدیریت ادعا (EOT) و پروتکل SCL (کارگاه ۸)', titleEn: 'FIDIC 2017/2022, EOT Claims & SCL Delay Protocol (WS 8)', status: 'active', targetPhase: 9, linkedAssetId: 'f10_calc_cpm', hasLesson: true },
      { id: 'f10_cost', titleFa: 'بودجه، جریان نقدی، تعهدات و کنترل انحرافات', titleEn: 'Budgeting, Cash Flow, Commitments & Variances', status: 'active', targetPhase: 12, linkedAssetId: 'f10_calc_evm', hasLesson: true },
      { id: 'f10_value_lcca', titleFa: 'بهره‌وری، هزینه چرخه عمر (LCCA)، مهندسی ارزش و COPQ', titleEn: 'Productivity, LCCA (ISO 15686-5), Value Engineering & COPQ', status: 'active', targetPhase: 12, linkedAssetId: 'f10_calc_evm', hasLesson: true },
      { id: 'f10_resources', titleFa: 'تجهیز کارگاه، لجستیک و بالانس ناوگان ماشین‌آلات', titleEn: 'Site Mobilization, Logistics & Fleet Matching', status: 'active', targetPhase: 11, linkedAssetId: 'f10_calc_eq', hasLesson: true },
      { id: 'f10_execution_methods', titleFa: 'روش‌های اجرا مطابق نشریه ۵۵ (تجدیدنظر سوم) و ۱۰۱ آرا', titleEn: 'Field Execution Methods (Pub. 55 Rev. 3 & 101 ARA)', status: 'active', targetPhase: 11, linkedAssetId: 'f10_calc_hse', hasLesson: true },
      { id: 'f10_risk_mgmt', titleFa: 'مدیریت ریسک (ISO 31000)، ماتریس ۵×۵ و مونت‌کارلو', titleEn: 'Construction Risk (ISO 31000), 5×5 Matrix & Monte Carlo', status: 'active', targetPhase: 12, linkedAssetId: 'f10_calc_cpm', hasLesson: true },
      { id: 'f10_qc', titleFa: 'کیفیت (ISO 9001)، ITP، کنترل آماری بتن ACI 214 و NCR', titleEn: 'Quality (ISO 9001), ITP, Statistical Concrete QC & NCR', status: 'active', targetPhase: 12, linkedAssetId: 'f10_calc_hse', hasLesson: true },
      { id: 'f10_hse', titleFa: 'ایمنی، بهداشت و محیط زیست: مبحث ۱۲ (ویرایش ۵) و OSHA', titleEn: 'Site HSE & Sustainability: Code 12 (Rev. 5) & OSHA TRIR', status: 'active', targetPhase: 12, linkedAssetId: 'f10_calc_hse', hasLesson: true },
      { id: 'f10_equipment', titleFa: 'هماهنگی پیمانکاران جزء، Lean PPC و NCR (کارگاه ۹)', titleEn: 'Subcontractors, Lean Last Planner (PPC) & NCR (WS 9)', status: 'active', targetPhase: 11, linkedAssetId: 'f10_calc_eq', hasLesson: true },
      { id: 'f10_modern', titleFa: 'مبانی BIM، سطوح جزئیات LOD، محیط داده مشترک (ISO 19650) و OpenBIM IFC', titleEn: 'BIM Foundations, LOD 100–500, ISO 19650 CDE & OpenBIM IFC', status: 'active', targetPhase: 13, linkedAssetId: 'f10_calc_tk', hasLesson: true },
      { id: 'f10_bim_4d5d', titleFa: 'تداخل‌سنجی، زمان‌بندی 4D، برآورد 5D و آشتی مقادیر (کارگاه ۱۰)', titleEn: 'Clash Detection, 4D Sequencing, 5D BIM & QTO Audit (WS 10)', status: 'active', targetPhase: 13, linkedAssetId: 'f10_calc_tk', hasLesson: true },
      { id: 'f10_commissioning', titleFa: 'راه‌اندازی (Cx)، نقشه‌های چون‌ساخت و مستندات O&M', titleEn: 'Commissioning (Cx), As-Built & O&M Handover', status: 'active', targetPhase: 11, linkedAssetId: 'f10_calc_hse', hasLesson: true },
      { id: 'f10_handover_dl', titleFa: 'تحویل موقت/قطعی (مواد ۳۹ و ۴۱)، دوره تضمین و NRM 3', titleEn: 'Provisional/Final Handover, DLP & RICS NRM 3 Lifecycle', status: 'active', targetPhase: 11, linkedAssetId: 'f10_calc_evm', hasLesson: true },
      { id: 'f10_masonry', titleFa: 'ساختمان‌های بنایی و مبحث هشتم', titleEn: 'Masonry Buildings & Code Chapter 8', status: 'active', targetPhase: 6, hasLesson: true },
      { id: 'f10_internship', titleFa: 'کارآموزی و کارگاه', titleEn: 'Internship & Site Training', status: 'active', targetPhase: 10, hasLesson: true },
      { id: 'f10_masonry_materials', titleFa: 'مصالح بنایی و ملات: آجر، بلوک، سنگ و دیوار باربر و غیرباربر', titleEn: 'Masonry Materials & Mortar: Brick, Block, Stone, Load-Bearing vs Non-Load-Bearing Walls', status: 'active', targetPhase: 6, hasLesson: true },
      { id: 'f10_masonry_confined_details', titleFa: 'بنایی محصور با کلاف افقی و قائم: جزئیات اجرایی مبحث هشتم', titleEn: 'Confined Masonry with Horizontal & Vertical Ties: Chapter 8 Execution Details', status: 'active', targetPhase: 6, hasLesson: true },
      { id: 'f10_masonry_geometry_limits', titleFa: 'محدودیت‌های هندسی بنایی: لاغری دیوار، بازشوها و دیوار برشی بنایی', titleEn: 'Masonry Geometry Limits: Wall Slenderness, Openings & Masonry Shear Walls', status: 'active', targetPhase: 6, hasLesson: true },
      { id: 'f10_masonry_seismic_retrofit', titleFa: 'رفتار لرزه‌ای و آسیب‌پذیری ساختمان بنایی موجود و اصول بهسازی آن', titleEn: 'Seismic Behaviour, Vulnerability & Retrofit Principles for Existing Masonry Buildings', status: 'active', targetPhase: 6, hasLesson: true },
      { id: 'f10_masonry_design_execution', titleFa: 'طراحی سادهٔ دیوار باربر بنایی و نظارت و اجرای دیوارچینی، کرسی‌چینی و عایق‌کاری', titleEn: 'Simple Load-Bearing Masonry Wall Design & Supervision of Walling, Plinth and Waterproofing', status: 'active', targetPhase: 6, hasLesson: true },
      { id: 'f10_internship_safety', titleFa: 'کارآموزی ۱: آماده‌سازی، انتخاب محل کارآموزی و ایمنی کارگاه (مبحث ۱۲)', titleEn: 'Internship 1: Preparation, Choosing a Placement & Site Safety (Code Chapter 12)', status: 'active', targetPhase: 6, hasLesson: true },
      { id: 'f10_internship_drawings_logs', titleFa: 'کارآموزی ۲: خواندن نقشه در کارگاه، صورت‌جلسه و گزارش روزانه', titleEn: 'Internship 2: Reading Drawings on Site, Minutes & the Daily Report', status: 'active', targetPhase: 6, hasLesson: true },
      { id: 'f10_internship_takeoff_billing', titleFa: 'کارآموزی ۳: متره و برآورد کارگاهی و صورت‌وضعیت مقدماتی', titleEn: 'Internship 3: Site Quantity Takeoff, Estimating & Introductory Interim Billing', status: 'active', targetPhase: 6, hasLesson: true },
      { id: 'f10_internship_qc_tests', titleFa: 'کارآموزی ۴: کنترل کیفیت مصالح و آزمایش‌های کارگاهی (اسلامپ، نمونه‌برداری بتن، تراکم خاک)', titleEn: 'Internship 4: Materials QC & Site Tests (Slump, Concrete Sampling, Soil Compaction)', status: 'active', targetPhase: 6, hasLesson: true },
      { id: 'f10_internship_report_ethics', titleFa: 'کارآموزی ۵: گزارش‌نویسی فنی و دفاع، اخلاق ناظر و مجری و مکاتبات اداری کارگاه', titleEn: 'Internship 5: Technical Report & Defense, Supervisor/Executor Ethics & Site Correspondence', status: 'active', targetPhase: 6, hasLesson: true },
      { id: 'f10_msc_decision_risk', titleFa: 'ارشد CM-501 · تصمیم‌گیری و تحلیل ریسک پروژه: درخت تصمیم، مونت‌کارلو و ارزش اطلاعات', titleEn: 'MSc CM-501 · Project Decision-Making & Risk Analysis: Decision Trees, Monte Carlo and Value of Information', status: 'active', targetPhase: 13, linkedAssetId: 'f10_calc_cpm', hasLesson: true, track: 'msc_graduate' },
      { id: 'f10_msc_supply_chain', titleFa: 'ارشد CM-502 · زنجیرهٔ تأمین ساخت: تدارکات، موجودی کارگاه، پیش‌ساخت و لجستیک مصالح', titleEn: 'MSc CM-502 · Construction Supply Chain: Procurement, Site Inventory, Prefabrication and Materials Logistics', status: 'active', targetPhase: 13, linkedAssetId: 'f10_calc_cpm', hasLesson: true, track: 'msc_graduate' },
      { id: 'f10_msc_project_finance', titleFa: 'ارشد CM-503 · تأمین مالی پروژه و مشارکت عمومی–خصوصی: NPV و IRR، نسبت پوشش بدهی و تخصیص ریسک', titleEn: 'MSc CM-503 · Project Finance & PPP: NPV/IRR, Debt-Service Coverage and Risk Allocation', status: 'active', targetPhase: 13, linkedAssetId: 'f10_calc_cpm', hasLesson: true, track: 'msc_graduate' },
      { id: 'f10_msc_construction_simulation', titleFa: 'ارشد CM-504 · شبیه‌سازی سیستم‌های ساخت: رویداد گسسته، صف ماشین‌آلات و بهینه‌سازی ناوگان خاکبرداری', titleEn: 'MSc CM-504 · Construction Systems Simulation: Discrete Events, Equipment Queues and Earthmoving Fleet Optimisation', status: 'active', targetPhase: 13, linkedAssetId: 'f10_calc_cpm', hasLesson: true, track: 'msc_graduate' },
      { id: 'f10_msc_bim_digital', titleFa: 'ارشد CM-505 · BIM و ساخت دیجیتال: مدل اطلاعات ساختمان، دوقلوی دیجیتال و محیط دادهٔ مشترک', titleEn: 'MSc CM-505 · BIM & Digital Construction: Building Information Modelling, Digital Twins and Common Data Environments', status: 'active', targetPhase: 13, linkedAssetId: 'f10_calc_cpm', hasLesson: true, track: 'msc_graduate' },
    ],
    canonicalAssets: [
      { id: 'f10_calc_cpm', labelFa: 'آزمایشگاه ساخت: زمان‌بندی شبکه‌ای CPM/PERT و احتمال تکمیل', labelEn: 'Construction Lab: CPM Float & PERT Probability', badge: 'Construction Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'construction_lab', constructionMode: 'cpm_pert' } },
      { id: 'f10_calc_evm', labelFa: 'آزمایشگاه ساخت: کنترل پروژه ارزش کسب‌شده CPI، SPI و EAC', labelEn: 'Construction Lab: Earned Value EVM Indices & EAC', badge: 'Construction Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'construction_lab', constructionMode: 'earned_value' } },
      { id: 'f10_calc_tk', labelFa: 'آزمایشگاه ساخت: متره دقیق بتن، قالب‌بندی و میلگرد اسکلت', labelEn: 'Construction Lab: Concrete, Formwork & Rebar Take-Off', badge: 'Construction Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'construction_lab', constructionMode: 'takeoff_concrete' } },
      { id: 'f10_calc_eq', labelFa: 'آزمایشگاه ساخت: بهره‌وری ماشین‌آلات خاکی و بالانس ناوگان', labelEn: 'Construction Lab: Equipment Fleet Productivity & Balance', badge: 'Construction Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'construction_lab', constructionMode: 'equipment_prod' } },
      { id: 'f10_calc_hse', labelFa: 'آزمایشگاه ساخت: ایمنی کارگاه HSE (TRIR) و کنترل کیفیت بتن ACI 214', labelEn: 'Construction Lab: HSE Safety Rates & ACI 214 Concrete QC', badge: 'Construction Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'construction_lab', constructionMode: 'safety_qc' } },
    ],
  },
  {
    id: 'fac11',
    num: 11,
    code: 'CE-990',
    titleFa: 'سازه‌های خاص',
    titleEn: 'Special Structures (Bridges, Tunnels & Tall Buildings)',
    summaryFa:
      'پل‌سازی و طراحی مقدماتی پل، تونل و سازه‌های زیرزمینی، ساختمان‌های بلندمرتبه، سازه‌های صنعتی، دریایی و مهندسی سواحل.',
    summaryEn:
      'Bridge engineering, tunnels & underground structures, tall buildings, industrial facilities, offshore structures, coastal engineering, and special shells/spatial structures.',
    accentColor: 'violet',
    readiness: 'active',
    targetPhase: 10,
    subtopics: [
      { id: 'f11_bridges', titleFa: 'پل‌سازی', titleEn: 'Bridge Engineering Systems', status: 'active', targetPhase: 10, linkedAssetId: 'f11_calc_brg', hasLesson: true },
      { id: 'f11_bridge_design', titleFa: 'طراحی مقدماتی پل', titleEn: 'Preliminary Bridge Design', status: 'active', targetPhase: 10, linkedAssetId: 'f11_calc_brg', hasLesson: true },
      { id: 'f11_tunnels', titleFa: 'تونل', titleEn: 'Tunnel Engineering', status: 'active', targetPhase: 10, linkedAssetId: 'f11_calc_tun', hasLesson: true },
      { id: 'f11_underground', titleFa: 'سازه‌های زیرزمینی', titleEn: 'Underground Structures', status: 'active', targetPhase: 10, hasLesson: true },
      { id: 'f11_tall', titleFa: 'سازه‌های بلند', titleEn: 'Tall Buildings & Lateral Systems', status: 'active', targetPhase: 10, linkedAssetId: 'f11_calc_tall', hasLesson: true },
      { id: 'f11_industrial', titleFa: 'سازه‌های صنعتی', titleEn: 'Industrial Structures & Crane Girders', status: 'active', targetPhase: 10, hasLesson: true },
      { id: 'f11_offshore', titleFa: 'سازه‌های دریایی', titleEn: 'Offshore & Marine Structures', status: 'active', targetPhase: 10, linkedAssetId: 'f11_calc_off', hasLesson: true },
      { id: 'f11_coastal', titleFa: 'مهندسی سواحل', titleEn: 'Coastal Engineering', status: 'active', targetPhase: 10, hasLesson: true },
      { id: 'f11_special', titleFa: 'سازه‌های خاص', titleEn: 'Shells, Domes & Cable/Membrane Structures', status: 'active', targetPhase: 10, linkedAssetId: 'f11_calc_shl', hasLesson: true },
      { id: 'f11_msc_wave_hydro', titleFa: 'ارشد MAR-501 · موج و هیدرودینامیک دریایی: پراکندگی، انرژی موج و طیف دریا', titleEn: 'MSc MAR-501 · Ocean Waves & Marine Hydrodynamics: Dispersion, Wave Energy and Sea Spectra', status: 'active', targetPhase: 13, linkedAssetId: 'f11_calc_brg', hasLesson: true, track: 'msc_graduate' },
      { id: 'f11_msc_platforms', titleFa: 'ارشد MAR-502 · سکوهای ثابت و شناور فراساحلی: جکت، نیمه‌شناور و پاسخ دینامیکی', titleEn: 'MSc MAR-502 · Fixed & Floating Offshore Platforms: Jackets, Semi-Submersibles and Dynamic Response', status: 'active', targetPhase: 13, linkedAssetId: 'f11_calc_brg', hasLesson: true, track: 'msc_graduate' },
      { id: 'f11_msc_quay_breakwater', titleFa: 'ارشد MAR-503 · اسکله و موج‌شکن: دیوار ساحلی، آرمور سنگی و پهلوگیری کشتی', titleEn: 'MSc MAR-503 · Quays & Breakwaters: Seawalls, Rock Armour and Ship Berthing', status: 'active', targetPhase: 13, linkedAssetId: 'f11_calc_brg', hasLesson: true, track: 'msc_graduate' },
      { id: 'f11_msc_port_eng', titleFa: 'ارشد MAR-504 · مهندسی بندر: برنامه‌ریزی، ظرفیت اسکله و بهره‌برداری پایانه', titleEn: 'MSc MAR-504 · Port Engineering: Planning, Berth Capacity and Terminal Operations', status: 'active', targetPhase: 13, linkedAssetId: 'f11_calc_brg', hasLesson: true, track: 'msc_graduate' },
      { id: 'f11_msc_subsea_pipeline', titleFa: 'ارشد MAR-505 · خط لولهٔ دریایی: پایداری روی بستر، دهانهٔ آزاد و نصب', titleEn: 'MSc MAR-505 · Subsea Pipelines: On-Bottom Stability, Free Spans and Installation', status: 'active', targetPhase: 13, linkedAssetId: 'f11_calc_brg', hasLesson: true, track: 'msc_graduate' },
      { id: 'f11_msc_corrosion_cp', titleFa: 'ارشد MAR-506 · خوردگی و حفاظت کاتدی سازه‌های دریایی', titleEn: 'MSc MAR-506 · Corrosion & Cathodic Protection of Marine Structures', status: 'active', targetPhase: 13, linkedAssetId: 'f11_calc_brg', hasLesson: true, track: 'msc_graduate' },
      { id: 'f11_msc_offshore_wind', titleFa: 'ارشد MAR-507 · باد فراساحل: توربین دریایی، پی مونوپایل و بارگذاری ترکیبی', titleEn: 'MSc MAR-507 · Offshore Wind: Marine Turbines, Monopile Foundations and Combined Loading', status: 'active', targetPhase: 13, linkedAssetId: 'f11_calc_brg', hasLesson: true, track: 'msc_graduate' },
      { id: 'f11_msc_coastal_sediment', titleFa: 'ارشد MAR-508 · رسوب ساحلی و مورفولوژی ساحل: انتقال طولی، بودجهٔ رسوب و تغذیهٔ ساحل', titleEn: 'MSc MAR-508 · Coastal Sediment & Morphology: Longshore Transport, Sediment Budget and Beach Nourishment', status: 'active', targetPhase: 13, linkedAssetId: 'f11_calc_brg', hasLesson: true, track: 'msc_graduate' },
    ],
    canonicalAssets: [
      { id: 'f11_calc_brg', labelFa: 'آزمایشگاه سازه‌های خاص: تحلیل پل HL-93، توزیع عرضی و Strength I', labelEn: 'Special Structures Lab: Bridge HL-93 & Strength I', badge: 'Special Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'special_structures_lab', specialMode: 'bridge_girder' } },
      { id: 'f11_calc_tun', labelFa: 'آزمایشگاه سازه‌های خاص: تونل Q-System بارتون و فشار آستر حلقوی', labelEn: 'Special Structures Lab: Tunnel Q-System & Liner', badge: 'Special Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'special_structures_lab', specialMode: 'tunnel_rock_support' } },
      { id: 'f11_calc_tall', labelFa: 'آزمایشگاه سازه‌های خاص: برج‌های بلند، خیز باد و پایداری P-Delta', labelEn: 'Special Structures Lab: Tall Building Drift & P-Delta', badge: 'Special Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'special_structures_lab', specialMode: 'tall_building_wind' } },
      { id: 'f11_calc_off', labelFa: 'آزمایشگاه سازه‌های خاص: مهندسی دریا و سواحل، موج اری و موریسون', labelEn: 'Special Structures Lab: Airy Wave & Morison Pile Force', badge: 'Special Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'special_structures_lab', specialMode: 'offshore_coastal' } },
      { id: 'f11_calc_shl', labelFa: 'آزمایشگاه سازه‌های خاص: گنبد غشایی، کمانش پوسته و کابل سهموی', labelEn: 'Special Structures Lab: Thin Shell Dome & Cable Roof', badge: 'Special Lab', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'special_structures_lab', specialMode: 'shell_cable_spatial' } },
      { id: 'f11_composite_adv', labelFa: 'مبحث پیشرفته: لمینت‌های کامپوزیت و خمش نامتقارن (مشترک)', labelEn: 'Advanced: Composite Laminae & Unsymmetrical Bending', badge: 'Shared Adv.', isPrimaryHome: false, target: { kind: 'advanced', topicId: 'composite_materials' } },
      { id: 'f11_frame2d_bridge', labelFa: 'مدل قاب پل و دهانه پیوسته در تحلیلگر دوبعدی (مشترک)', labelEn: 'Continuous Bridge Frame in 2D FEM Analyzer', badge: 'Shared FEM', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'frame_2d' } },
    ],
  },
  {
    id: 'fac12',
    num: 12,
    code: 'CE-000',
    titleFa: 'دانشکده ریاضیات و محاسبات مهندسی عمران',
    titleEn: 'Mathematics & Computational Civil Engineering',
    summaryFa:
      'مرجع مرکزی ریاضیات دانشگاه عمران از پایه تا تحصیلات تکمیلی: پیش‌نیازها، ریاضی ۱ و ۲، جبر خطی و ماتریس‌ها، معادلات دیفرانسیل، ریاضیات مهندسی، محاسبات عددی، آمار و احتمال، بهینه‌سازی، برنامه‌نویسی علمی و ریاضیات پیشرفته عمران.',
    summaryEn:
      'Central mathematics hub for civil engineering from zero prerequisites to graduate modeling: Calculus I & II, Linear Algebra, ODEs, Engineering Math (Fourier/Laplace/PDE), Numerical Methods, Probability & Statistics, Optimization, Scientific Computing, and Continuum/FEM Foundations.',
    accentColor: 'indigo',
    readiness: 'active',
    targetPhase: 2,
    subtopics: [
      { id: 'f12_a1', titleFa: 'A1 · جبر پایه، توان، رادیکال و لگاریتم', titleEn: 'A1 · Algebra, Exponents & Logarithms', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_a' },
      { id: 'f12_a2', titleFa: 'A2 · معادلات، نامعادلات، مثلثات و هندسه تحلیلی', titleEn: 'A2 · Equations, Inequalities & Trigonometry', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_a' },
      { id: 'f12_a3', titleFa: 'A3 · بردارها، دستگاه مختصات و مفهوم تابع', titleEn: 'A3 · Vectors, Coordinates & Functions', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_a' },
      { id: 'f12_a4', titleFa: 'A4 · تبدیل واحدها، تحلیل ابعادی و تخمین مهندسی', titleEn: 'A4 · Units, Dimensional Analysis & Estimation', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_a' },
      { id: 'f12_b1', titleFa: 'B1 · توابع مهندسی، حد و پیوستگی', titleEn: 'B1 · Engineering Functions, Limits & Continuity', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_b' },
      { id: 'f12_b2', titleFa: 'B2 · مشتق، قواعد مشتق‌گیری و مشتق ضمنی/مراتب بالا', titleEn: 'B2 · Derivatives, Rules & Higher-Order', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_b' },
      { id: 'f12_b3', titleFa: 'B3 · کاربرد مشتق: اکسترمم، بهینه‌سازی و تحلیل نمودار', titleEn: 'B3 · Applications: Extrema & Optimization', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_b' },
      { id: 'f12_b4', titleFa: 'B4 · انتگرال نامعین و روش‌های انتگرال‌گیری', titleEn: 'B4 · Indefinite Integrals & Techniques', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_b' },
      { id: 'f12_b5', titleFa: 'B5 · انتگرال معین، قضیه بنیادی و کاربردهای تجمعی', titleEn: 'B5 · Definite Integrals & Civil Applications', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_b' },
      { id: 'f12_c1', titleFa: 'C1 · مختصات قطبی، منحنی‌ها و توابع چندمتغیره', titleEn: 'C1 · Polar Coordinates & Multivariable Functions', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_c' },
      { id: 'f12_c2', titleFa: 'C2 · مشتق جزئی، جهت‌دار، گرادیان و سطوح تراز', titleEn: 'C2 · Partial Derivatives, Gradient & Contours', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_c' },
      { id: 'f12_c3', titleFa: 'C3 · دیفرانسیل کل، اکسترمم چندمتغیره و ضرایب لاگرانژ', titleEn: 'C3 · Total Differential, Extrema & Lagrange', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_c' },
      { id: 'f12_c4', titleFa: 'C4 · انتگرال دوگانه، سه‌گانه، تغییر متغیر و ژاکوبین', titleEn: 'C4 · Multiple Integrals & Jacobian', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_c' },
      { id: 'f12_c5', titleFa: 'C5 · انتگرال خطی/سطحی، دیورژانس، کرل و گرین/گاوس/استوکس', titleEn: 'C5 · Vector Calculus & Green/Gauss/Stokes', status: 'active', targetPhase: 3, hasLesson: true, track: 'math_track_c' },
      { id: 'f12_d1', titleFa: 'D1 · بردار، ماتریس، جبر ماتریسی و دستگاه معادلات خطی', titleEn: 'D1 · Vectors, Matrices & Linear Systems', status: 'active', targetPhase: 4, hasLesson: true, track: 'math_track_d' },
      { id: 'f12_d2', titleFa: 'D2 · حذف گاوسی، گاوس-ژردن، دترمینان و وارون ماتریس', titleEn: 'D2 · Gaussian Elimination, Determinants & Inverses', status: 'active', targetPhase: 4, hasLesson: true, track: 'math_track_d' },
      { id: 'f12_d3', titleFa: 'D3 · فضای برداری، استقلال خطی، پایه، رتبه و فضای پوچ', titleEn: 'D3 · Vector Spaces, Basis, Rank & Null Space', status: 'active', targetPhase: 4, hasLesson: true, track: 'math_track_d' },
      { id: 'f12_d4', titleFa: 'D4 · مقادیر ویژه، بردارهای ویژه، قطری‌سازی و ماتریس متقارن', titleEn: 'D4 · Eigenvalues, Eigenvectors & Symmetric Matrices', status: 'active', targetPhase: 4, hasLesson: true, track: 'math_track_d' },
      { id: 'f12_d5', titleFa: 'D5 · تجزیه‌های LU، QR، مفاهیم SVD و روش کمترین مربعات', titleEn: 'D5 · LU/QR/SVD Factorizations & Least Squares', status: 'active', targetPhase: 4, hasLesson: true, track: 'math_track_d' },
      { id: 'f12_d6', titleFa: 'D6 · ماتریس‌های سختی، جرم و میرایی در تحلیل سازه، FEM و مودال', titleEn: 'D6 · Stiffness, Mass & Damping Matrices in Civil Systems', status: 'active', targetPhase: 4, hasLesson: true, track: 'math_track_d' },
      { id: 'f12_e1', titleFa: 'E1 · مدل‌سازی با ODE و معادلات مرتبه اول (جدایی‌پذیر، خطی، دقیق)', titleEn: 'E1 · ODE Modeling & First-Order ODEs', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_e' },
      { id: 'f12_e2', titleFa: 'E2 · معادلات دیفرانسیل مرتبه دوم با ضرایب ثابت و تشدید', titleEn: 'E2 · Second-Order ODEs, Damping & Resonance', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_e' },
      { id: 'f12_e3', titleFa: 'E3 · مسائل مقدار اولیه (IVP) و مقدار مرزی (BVP) — تیر و کمانش', titleEn: 'E3 · IVPs & BVPs (Beams & Euler Buckling)', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_e' },
      { id: 'f12_e4', titleFa: 'E4 · دستگاه معادلات دیفرانسیل، فضای حالت و پایداری کیفی', titleEn: 'E4 · Systems of ODEs, State-Space & Stability', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_e' },
      { id: 'f12_e5', titleFa: 'E5 · تبدیل لاپلاس پایه، بار ضربه‌ای/پله‌ای و انتگرال دوهامل', titleEn: 'E5 · Laplace Transforms & Duhamel Convolution', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_e' },
      { id: 'f12_e6', titleFa: 'E6 · کاربردهای یکپارچه ODE در سازه، هیدرولیک، تحکیم و محیط‌زیست', titleEn: 'E6 · Integrated Civil ODE Applications', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_e' },
      { id: 'f12_f1', titleFa: 'F1 · اعداد مختلط، فرمول اویلر و توابع تحلیلی مهندسی', titleEn: 'F1 · Complex Numbers, Euler Formula & Analytic Functions', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_f' },
      { id: 'f12_f2', titleFa: 'F2 · سری‌ها، همگرایی، سری فوریه، پارسوال و پدیده گیبس', titleEn: 'F2 · Infinite Series, Fourier Series & Gibbs Phenomenon', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_f' },
      { id: 'f12_f3', titleFa: 'F3 · تبدیل فوریه، طیف فرکانسی زلزله و لاپلاس پیشرفته', titleEn: 'F3 · Fourier Transform, Seismic Spectra & Advanced Laplace', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_f' },
      { id: 'f12_f4', titleFa: 'F4 · معادلات PDE: انتشار (تحکیم)، موج (خاک) و لاپلاس (نشت)', titleEn: 'F4 · Canonical PDEs: Diffusion, Wave & Laplace', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_f' },
      { id: 'f12_f5', titleFa: 'F5 · جداسازی متغیرها، اشتورم-لیوویل و توابع خاص (بسل و erf)', titleEn: 'F5 · Separation of Variables, Eigenmodes, Bessel & erf', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_f' },
      { id: 'f12_f6', titleFa: 'F6 · کاربردهای پیوسته در ارتعاش برج، موج خاک و آب زیرزمینی', titleEn: 'F6 · Continuum Civil Applications & FEM Benchmarks', status: 'active', targetPhase: 5, hasLesson: true, track: 'math_track_f' },
      { id: 'f12_g1', titleFa: 'G1 · خطا، دقت، خطای گردکردن و برش، پایداری و شرطی‌بودن', titleEn: 'G1 · Rounding vs. Truncation Error, Stability & Conditioning', status: 'active', targetPhase: 6, hasLesson: true, track: 'math_track_g' },
      { id: 'f12_g2', titleFa: 'G2 · حل عددی معادلات غیرخطی: نصف‌کردن، نیوتن-رافسون و سکانت', titleEn: 'G2 · Root-Finding: Bisection, Newton-Raphson & Secant', status: 'active', targetPhase: 6, hasLesson: true, track: 'math_track_g' },
      { id: 'f12_g3', titleFa: 'G3 · درون‌یابی، اسپلاین، مشتق‌گیری و انتگرال‌گیری عددی (سیمپسون و گاوس)', titleEn: 'G3 · Interpolation, Finite Differences & Simpson/Gauss Quadrature', status: 'active', targetPhase: 6, hasLesson: true, track: 'math_track_g' },
      { id: 'f12_g4', titleFa: 'G4 · حل عددی دستگاه‌های خطی، چولسکی نواری و روش‌های تکراری', titleEn: 'G4 · Sparse Direct Solvers, Gauss-Seidel & Iterative Convergence', status: 'active', targetPhase: 6, hasLesson: true, track: 'math_track_g' },
      { id: 'f12_g5', titleFa: 'G5 · حل عددی ODE: اویلر، هون، رانگ-کوتا (RK4) و نیومارک-بتا', titleEn: 'G5 · Numerical ODEs: Euler, Heun, RK4 & Time-Integration', status: 'active', targetPhase: 6, hasLesson: true, track: 'math_track_g' },
      { id: 'f12_g6', titleFa: 'G6 · حل عددی مقدماتی PDE (تفاضل محدود) و اعتبارسنجی نرم‌افزار', titleEn: 'G6 · Finite Difference PDEs (FDM) & Software V&V', status: 'active', targetPhase: 6, hasLesson: true, track: 'math_track_g' },
      { id: 'f12_h1', titleFa: 'H1 · آمار توصیفی، قوانین احتمال و متغیرهای تصادفی گسسته و پیوسته', titleEn: 'H1 · Descriptive Statistics, Probability Laws & Random Variables', status: 'active', targetPhase: 7, hasLesson: true, track: 'math_track_h' },
      { id: 'f12_h2', titleFa: 'H2 · توزیع‌های مهم احتمال، امید ریاضی، واریانس و کوواریانس', titleEn: 'H2 · Normal, Lognormal, Poisson, Gumbel & Covariance', status: 'active', targetPhase: 7, hasLesson: true, track: 'math_track_h' },
      { id: 'f12_h3', titleFa: 'H3 · نمونه‌گیری، توزیع نمونه‌ای، برآورد نقطه‌ای و فاصله اطمینان', titleEn: 'H3 · Sampling, CLT, Point Estimation & Confidence Intervals', status: 'active', targetPhase: 7, hasLesson: true, track: 'math_track_h' },
      { id: 'f12_h4', titleFa: 'H4 · آزمون فرض، رگرسیون کمترین مربعات، همبستگی و تحلیل باقیمانده‌ها', titleEn: 'H4 · Hypothesis Testing, OLS Regression & Residual Diagnostics', status: 'active', targetPhase: 7, hasLesson: true, track: 'math_track_h' },
      { id: 'f12_h5', titleFa: 'H5 · تحلیل سری زمانی مهندسی و شبیه‌سازی مونت‌کارلو', titleEn: 'H5 · Engineering Time Series & Monte Carlo Simulation', status: 'active', targetPhase: 7, hasLesson: true, track: 'math_track_h' },
      { id: 'f12_h6', titleFa: 'H6 · قابلیت اعتماد، شاخص β، تحلیل عدم قطعیت و مبنای LRFD', titleEn: 'H6 · Structural Reliability (β), Uncertainty & LRFD Basis', status: 'active', targetPhase: 7, hasLesson: true, track: 'math_track_h' },
      { id: 'f12_i1', titleFa: 'I1 · مدل‌سازی بهینه‌سازی: تابع هدف، قیود و بهینگی تک/چندمتغیره', titleEn: 'I1 · Optimization Formulation, Objective & Multivariable Optima', status: 'active', targetPhase: 8, hasLesson: true, track: 'math_track_i' },
      { id: 'f12_i2', titleFa: 'I2 · برنامه‌ریزی خطی (LP) و روش سیمپلکس در سطح کاربردی', titleEn: 'I2 · Linear Programming (LP) & Simplex Method', status: 'active', targetPhase: 8, hasLesson: true, track: 'math_track_i' },
      { id: 'f12_i3', titleFa: 'I3 · بهینه‌سازی غیرخطی: نزول گرادیان و روش نیوتن', titleEn: 'I3 · Nonlinear Optimization: Gradient Descent & Newton Methods', status: 'active', targetPhase: 8, hasLesson: true, track: 'math_track_i' },
      { id: 'f12_i4', titleFa: 'I4 · بهینه‌سازی مقید (KKT)، الگوریتم‌های عددی و تحلیل حساسیت', titleEn: 'I4 · Constrained Optimization (KKT), Stopping Criteria & Sensitivity', status: 'active', targetPhase: 8, hasLesson: true, track: 'math_track_i' },
      { id: 'f12_i5', titleFa: 'I5 · کاربردهای یکپارچه بهینه‌سازی در سازه، آب، حمل‌ونقل و ساخت', titleEn: 'I5 · Civil Optimization Case Studies (Structures, Water, Transport)', status: 'active', targetPhase: 8, hasLesson: true, track: 'math_track_i' },
      { id: 'f12_j1', titleFa: 'J1 · تفکر الگوریتمی و انتخاب ابزار محاسباتی متناسب در عمران', titleEn: 'J1 · Algorithmic Thinking & Civil Tool Selection', status: 'active', targetPhase: 6, hasLesson: true, track: 'math_track_j' },
      { id: 'f12_j2', titleFa: 'J2 · محاسبات ماتریسی و ترسیم نمودار علمی با MATLAB و GNU Octave', titleEn: 'J2 · Matrix Computing & Plotting in MATLAB / GNU Octave', status: 'active', targetPhase: 6, hasLesson: true, track: 'math_track_j' },
      { id: 'f12_j3', titleFa: 'J3 · پایتون علمی برای مهندسان عمران: NumPy، SciPy، SymPy و Matplotlib', titleEn: 'J3 · Scientific Python: NumPy, SciPy, SymPy & Matplotlib', status: 'active', targetPhase: 6, hasLesson: true, track: 'math_track_j' },
      { id: 'f12_j4', titleFa: 'J4 · کنترل صحت/واحدها، نرخ همگرایی و مستندسازی بازتولیدپذیر', titleEn: 'J4 · Verification, Unit Checks & Reproducible Documentation', status: 'active', targetPhase: 6, hasLesson: true, track: 'math_track_j' },
      { id: 'f12_k1', titleFa: 'K1 · تانسورها و نمادگذاری اندیسی در مکانیک محیط پیوسته', titleEn: 'K1 · Tensors & Index Notation for Continuum Mechanics', status: 'active', targetPhase: 8, hasLesson: true, track: 'math_track_k' },
      { id: 'f12_k2', titleFa: 'K2 · حساب تغییرات، اصل حداقل انرژی پتانسیل و مبنای کار مجازی', titleEn: 'K2 · Calculus of Variations, Minimum Potential Energy & Virtual Work', status: 'active', targetPhase: 8, hasLesson: true, track: 'math_track_k' },
      { id: 'f12_k3', titleFa: 'K3 · PDE پیشرفته، روش‌های عددی PDE و آنالیز موج و فوریه پیشرفته', titleEn: 'K3 · Advanced PDEs, Numerical Solvers (CFL) & Wave Analysis', status: 'active', targetPhase: 8, hasLesson: true, track: 'math_track_k' },
      { id: 'f12_k4', titleFa: 'K4 · مبانی ریاضی اجزای محدود (شکل ضعیف، گالرکین و همگرایی)', titleEn: 'K4 · Mathematical Foundations of FEM (Weak Form & Galerkin)', status: 'active', targetPhase: 8, hasLesson: true, track: 'math_track_k' },
      { id: 'f12_k5', titleFa: 'K5 · قابلیت اعتماد سازه (FORM/شکنندگی) + مدل‌سازی و تحلیل ابعادی باکینگهام', titleEn: 'K5 · Structural Reliability (FORM/Fragility) & Buckingham Π Modeling', status: 'active', targetPhase: 8, hasLesson: true, track: 'math_track_k' },
      { id: 'f12_msc_probabilistic_uncertainty', titleFa: 'ارشد CORE-501 · مدل‌های احتمالاتی و عدم‌قطعیت: بیز، توزیع‌ها و انتشار عدم‌قطعیت در مهندسی عمران', titleEn: 'MSc CORE-501 · Probabilistic Models & Uncertainty: Bayes, Distributions and Uncertainty Propagation in Civil Engineering', status: 'active', targetPhase: 13, linkedAssetId: 'f12_eq_appendix', hasLesson: true, track: 'msc_graduate' },
      { id: 'f12_msc_ml_civil', titleFa: 'ارشد CORE-502 · یادگیری ماشین و داده‌کاوی در عمران: پیش‌بینی، پایش سلامت سازه و اعتبارسنجی مدل داده‌محور', titleEn: 'MSc CORE-502 · Machine Learning & Data Mining in Civil Engineering: Prediction, Structural Health Monitoring and Model Validation', status: 'active', targetPhase: 13, linkedAssetId: 'f12_eq_appendix', hasLesson: true, track: 'msc_graduate' },
      { id: 'f12_msc_optimization', titleFa: 'ارشد CORE-503 · بهینه‌سازی مهندسی: برنامه‌ریزی خطی و غیرخطی، چندهدفه و الگوریتم‌های فراابتکاری', titleEn: 'MSc CORE-503 · Engineering Optimisation: Linear/Nonlinear and Multi-Objective Programming and Metaheuristics', status: 'active', targetPhase: 13, linkedAssetId: 'f12_eq_appendix', hasLesson: true, track: 'msc_graduate' },
      { id: 'f12_msc_resilience_climate', titleFa: 'ارشد CORE-504 · تاب‌آوری زیرساخت و اقلیم: منحنی عملکرد، سازگاری و طراحی برای مخاطرات آینده', titleEn: 'MSc CORE-504 · Infrastructure Resilience & Climate: Functionality Curves, Adaptation and Future-Hazard Design', status: 'active', targetPhase: 13, linkedAssetId: 'f12_eq_appendix', hasLesson: true, track: 'msc_graduate' },
      { id: 'f12_msc_research_methods', titleFa: 'ارشد CORE-505 · روش تحقیق و سمینار ارشد: طراحی پژوهش، مرور نظام‌مند، آمار نمونه و نگارش علمی', titleEn: 'MSc CORE-505 · MSc Research Methods & Seminar: Research Design, Systematic Review, Sample Statistics and Scientific Writing', status: 'active', targetPhase: 13, linkedAssetId: 'f12_eq_appendix', hasLesson: true, track: 'msc_graduate' },
    ],
    canonicalAssets: [
      { id: 'f12_eq_appendix', labelFa: 'ضمیمه فرمول‌های بنیادی مکانیک و ریاضیات مهندسی (مشترک)', labelEn: 'Fundamental Engineering Equations Appendix (Shared)', badge: 'Shared App.', isPrimaryHome: false, target: { kind: 'appendix', tab: 'equations' } },
      { id: 'f12_frame2d_link', labelFa: 'کاربرد عملی جبر خطی: تحلیلگر ماتریسی قاب دوبعدی (مشترک با fac02)', labelEn: 'Linear Algebra in Action: 2D Frame Matrix Solver (Shared)', badge: 'Shared FEM', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'frame_2d' } },
      { id: 'f12_chopra_link', labelFa: 'کاربرد عملی معادلات دیفرانسیل و فوریه: استودیوی دینامیک چوپرا (مشترک با fac07)', labelEn: 'ODE & Fourier in Action: Chopra Dynamics Studio (Shared)', badge: 'Shared Dyn.', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'chopra_dynamics' } },
    ],
  },
  {
    id: 'fac13',
    num: 13,
    code: 'ENG-000',
    titleFa: 'دانشکده زبان انگلیسی عمومی و تخصصی مهندسی عمران',
    titleEn: 'Faculty of General & Civil Engineering English',
    summaryFa:
      'دانشکده اختصاصی زبان انگلیسی دانشگاه دیجیتال عمران (صرفاً زبان انگلیسی): مسیر علمی CEFR از Pre-A1 تا C2، انگلیسی تخصصی ۷ حوزه مهندسی عمران، واژه‌نامه فنی با IPA و هم‌آیی‌ها، مرور فاصله‌دار SM-2 و آمادگی آزمون کارشناسی ارشد عمران (کد ۱۲۶۴).',
    summaryEn:
      'Dedicated English-only faculty of the Civil Engineering Digital University: structured CEFR Pre-A1 to C2 four-skills progression paired with 7-domain Civil Engineering ESP, IPA-annotated technical glossary, SM-2 spaced repetition, and Iranian Civil M.Sc. (Code 1264) preparation.',
    accentColor: 'indigo',
    readiness: 'active',
    targetPhase: 3,
    subtopics: [
      { id: 'eng_gen_pre_a1_a2', titleFa: 'مسیر ۱ · انگلیسی عمومی پایه (Pre-A1 تا A2)', titleEn: 'Track 1 · Foundational General English (Pre-A1–A2)', status: 'active', targetPhase: 4, hasLesson: true, track: 'eng_general' },
      { id: 'eng_gen_b1_b2', titleFa: 'مسیر ۱ · انگلیسی عمومی و آکادمیک میانه (B1 و B2)', titleEn: 'Track 1 · Intermediate & Academic English (B1–B2)', status: 'active', targetPhase: 4, hasLesson: true, track: 'eng_general' },
      { id: 'eng_gen_c1_c2', titleFa: 'مسیر ۱ · نگارش پژوهشی و خوانش نقادانه (C1 و C2)', titleEn: 'Track 1 · Research Writing & Critical Reading (C1–C2)', status: 'active', targetPhase: 4, hasLesson: true, track: 'eng_general' },
      { id: 'eng_esp_structural', titleFa: 'مسیر ۲ · انگلیسی تخصصی سازه، مقاومت مصالح، بتن، فولاد و زلزله', titleEn: 'Track 2 · Structural, Mechanics, Concrete, Steel & Seismic ESP', status: 'active', targetPhase: 5, hasLesson: true, track: 'eng_esp' },
      { id: 'eng_esp_geotech', titleFa: 'مسیر ۲ · انگلیسی تخصصی مکانیک خاک، پی‌سازی و ژئوتکنیک', titleEn: 'Track 2 · Geotechnical & Foundation Engineering ESP', status: 'active', targetPhase: 5, hasLesson: true, track: 'eng_esp' },
      { id: 'eng_esp_water_env', titleFa: 'مسیر ۲ · انگلیسی تخصصی آب، هیدرولیک و مهندسی محیط زیست', titleEn: 'Track 2 · Water, Hydraulics & Environmental Engineering ESP', status: 'active', targetPhase: 5, hasLesson: true, track: 'eng_esp' },
      { id: 'eng_esp_transport_cem', titleFa: 'مسیر ۲ · انگلیسی تخصصی حمل‌ونقل، راهسازی و مدیریت ساخت', titleEn: 'Track 2 · Transportation & Construction Management ESP', status: 'active', targetPhase: 5, hasLesson: true, track: 'eng_esp' },
      { id: 'eng_esp_math_tech', titleFa: 'مسیر ۲ · زبان انگلیسی ریاضیات مهندسی، واحدها و نمودارها', titleEn: 'Track 2 · Engineering Mathematics & Quantitative English', status: 'active', targetPhase: 5, hasLesson: true, track: 'eng_esp' },
      { id: 'eng_msc_1264', titleFa: 'مسیر ۳ · آمادگی زبان عمومی و تخصصی ارشد عمران (کد ۱۲۶۴)', titleEn: 'Track 3 · Civil Engineering M.Sc. (Code 1264) Prep', status: 'active', targetPhase: 6, hasLesson: true, track: 'eng_msc' },
    ],
    canonicalAssets: [
      {
        id: 'f13_lab_smart_coach',
        labelFa: 'مربی هوشمند محلی زبان و عمران (تحلیل متن، نقد نگارش و تمرین ارائه — رایگان بدون API)',
        labelEn: 'Offline Smart English & Civil Coach (Text Analysis, Writing Review & Speaking)',
        badge: 'Offline Coach',
        isPrimaryHome: true,
        target: { kind: 'english_lab', tab: 'smart_coach' },
      },
      {
        id: 'f13_lab_glossary',
        labelFa: 'آزمایشگاه واژه‌نامه تخصصی ۷ حوزه عمران (۷۰ اصطلاح با IPA، تلفظ US/UK و آزمون واژگان)',
        labelEn: '7-Domain Civil Engineering Glossary Lab (70 Terms · IPA · Audio · Quiz)',
        badge: '70 Terms · IPA',
        isPrimaryHome: true,
        target: { kind: 'english_lab', tab: 'glossary' },
      },
      {
        id: 'f13_lab_srs_review',
        labelFa: 'آزمایشگاه مرور فاصله‌دار هوشمند SM-2، فلش‌کارت و دفترچه اشتباهات',
        labelEn: 'SM-2 Spaced Repetition Flashcard Studio & Mistake Notebook',
        badge: 'SM-2 SRS',
        isPrimaryHome: true,
        target: { kind: 'english_lab', tab: 'review_studio' },
      },
      {
        id: 'f13_lab_msc1264',
        labelFa: 'شبیه‌ساز زمان‌دار آزمون زبان ارشد عمران (کد ۱۲۶۴) با کارنامه و نمره منفی ۳ به ۱',
        labelEn: 'Timed M.Sc. Civil Engineering English Exam Simulator (Code 1264 · 3:1 Penalty)',
        badge: 'M.Sc. 1264',
        isPrimaryHome: true,
        target: { kind: 'english_lab', tab: 'msc_1264' },
      },
      {
        id: 'f13_lab_placement',
        labelFa: 'آزمایشگاه تعیین سطح استاندارد CEFR (آزمون ۱۶سؤالی Pre-A1 تا C2)',
        labelEn: 'CEFR Diagnostic Placement Lab (16-Item Pre-A1 to C2 Assessment)',
        badge: 'CEFR Test',
        isPrimaryHome: true,
        target: { kind: 'english_lab', tab: 'placement' },
      },
      {
        id: 'f13_math_eq_link',
        labelFa: 'ضمیمه فرمول‌ها و نمادهای انگلیسی ریاضیات مهندسی (مشترک)',
        labelEn: 'Engineering Math Symbols & Equations Appendix (Shared)',
        badge: 'Shared Ref.',
        isPrimaryHome: false,
        target: { kind: 'appendix', tab: 'equations' },
      },
    ],
  },
  {
    id: 'fac14',
    num: 14,
    code: 'CE-050',
    titleFa: 'علوم پایه و مکانیک مهندسی',
    titleEn: 'Basic Sciences & Engineering Mechanics',
    summaryFa:
      'دانشکدهٔ علوم پایه و مکانیک مهندسی: فیزیک ۱ و ۲، شیمی عمومی و شیمی مصالح، رسم فنی و نقشه‌کشی ساختمان، دینامیک مهندسی (سینماتیک و سینتیک ذره و جسم صلب و ارتعاش مقدماتی) و دروس عمومی و حرفه‌ای؛ پایهٔ علمی همهٔ دانشکده‌های تخصصی عمران.',
    summaryEn:
      'Basic Sciences & Engineering Mechanics faculty: Physics I & II, general and materials chemistry, technical drawing & building drafting, engineering dynamics (particle and rigid-body kinematics/kinetics and introductory vibration), and general & professional courses — the scientific foundation of every civil specialty faculty.',
    accentColor: 'cyan',
    readiness: 'active',
    targetPhase: 2,
    subtopics: [
      { id: 'f12_physics1', titleFa: 'فیزیک ۱ (۱ از ۵): اندازه‌گیری، بردارها و حرکت یک‌بعدی و دوبعدی', titleEn: 'Physics I (1 of 5): Measurement, Vectors & One- and Two-Dimensional Motion', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_physics1_newton', titleFa: 'فیزیک ۱ (۲ از ۵): قوانین نیوتن، اصطکاک و تعادل', titleEn: 'Physics I (2 of 5): Newton’s Laws, Friction & Equilibrium', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_physics1_energy', titleFa: 'فیزیک ۱ (۳ از ۵): کار، انرژی و توان', titleEn: 'Physics I (3 of 5): Work, Energy & Power', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_physics1_momentum_rotation', titleFa: 'فیزیک ۱ (۴ از ۵): مومنتوم، برخورد، مرکز جرم، دوران و تعادل جسم صلب', titleEn: 'Physics I (4 of 5): Momentum, Collisions, Centre of Mass, Rotation & Rigid-Body Equilibrium', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_physics1_oscillation', titleFa: 'فیزیک ۱ (۵ از ۵): نوسان، موج و صوت در حد نیاز عمران', titleEn: 'Physics I (5 of 5): Oscillation, Waves & Sound for Civil Engineering', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_physics2', titleFa: 'فیزیک ۲ (۱ از ۵): دما، گرما، انبساط حرارتی و انتقال گرما', titleEn: 'Physics II (1 of 5): Temperature, Heat, Thermal Expansion & Heat Transfer', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_physics2_thermo', titleFa: 'فیزیک ۲ (۲ از ۵): قانون گازها و ترمودینامیک مقدماتی', titleEn: 'Physics II (2 of 5): Gas Laws & Introductory Thermodynamics', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_physics2_electrostatics', titleFa: 'فیزیک ۲ (۳ از ۵): بار، میدان و پتانسیل الکتریکی', titleEn: 'Physics II (3 of 5): Electric Charge, Field & Potential', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_physics2_circuits', titleFa: 'فیزیک ۲ (۴ از ۵): جریان، مقاومت و مدار DC و توان الکتریکی', titleEn: 'Physics II (4 of 5): Current, Resistance, DC Circuits & Electric Power', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_physics2_magnetism_optics', titleFa: 'فیزیک ۲ (۵ از ۵): مغناطیس، القا، جریان متناوب و اپتیک مقدماتی', titleEn: 'Physics II (5 of 5): Magnetism, Induction, AC & Introductory Optics', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_chemistry', titleFa: 'شیمی عمومی (۱ از ۵): ساختار اتم، جدول تناوبی و پیوند شیمیایی', titleEn: 'General Chemistry (1 of 5): Atomic Structure, Periodic Table & Chemical Bonding', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_chemistry_stoichiometry', titleFa: 'شیمی عمومی (۲ از ۵): استوکیومتری، محلول و غلظت', titleEn: 'General Chemistry (2 of 5): Stoichiometry, Solutions & Concentration', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_chemistry_acid_base', titleFa: 'شیمی عمومی (۳ از ۵): اسید و باز، pH و بافر', titleEn: 'General Chemistry (3 of 5): Acids, Bases, pH & Buffers', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_chemistry_redox_corrosion', titleFa: 'شیمی عمومی (۴ از ۵): اکسایش–کاهش، خوردگی و حفاظت فولاد', titleEn: 'General Chemistry (4 of 5): Redox, Corrosion & Steel Protection', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f12_chemistry_cement_materials', titleFa: 'شیمی عمومی (۵ از ۵): شیمی سیمان و هیدراتاسیون، آب اختلاط، حملهٔ سولفاتی/کلریدی و آشنایی مصالح', titleEn: 'General Chemistry (5 of 5): Cement Chemistry & Hydration, Mixing Water, Sulfate/Chloride Attack & Materials Introduction', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_technical_drawing', titleFa: 'رسم فنی و نقشه‌کشی ساختمان: نما، برش، مقیاس و نقشه‌خوانی اجرایی', titleEn: 'Technical Drawing & Building Drafting: Views, Sections, Scale & Construction Drawing Reading', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_drawing_standards', titleFa: 'ابزار و استانداردهای رسم فنی: خط، حروف، مقیاس و اندازه‌گذاری', titleEn: 'Drafting Tools & Standards: Linework, Lettering, Scale & Dimensioning', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_drawing_projection', titleFa: 'تصویر قائم، سه‌نما، برش و نیم‌برش: خواندن جسم سه‌بعدی از نقشهٔ دوبعدی', titleEn: 'Orthographic Projection, Three Views, Sections & Half-Sections', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_drawing_architectural', titleFa: 'نقشه‌های معماری: پلان، نما، مقطع، جزئیات و تیپ‌بندی در و پنجره', titleEn: 'Architectural Drawings: Plans, Elevations, Sections, Details & Schedules', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_drawing_structural', titleFa: 'نقشه‌های سازه: پلان تیرریزی و ستون‌گذاری، آرماتوربندی، فونداسیون و جدول میلگرد', titleEn: 'Structural Drawings: Framing & Column Plans, Reinforcement, Foundations & Bar Schedules', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_drawing_practice_cad', titleFa: 'نقشه‌خوانی عملی و کنترل نقشه، تمرین ترسیم گام‌به‌گام و آشنایی با AutoCAD', titleEn: 'Practical Drawing Reading & Checking, Step-by-Step Drafting Exercise & AutoCAD Basics', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f1_dynamics_basics', titleFa: 'دینامیک پایه: سینماتیک و سینتیک ذره و جسم صلب، ضربه و مومنتوم', titleEn: 'Engineering Dynamics Foundations: Particle & Rigid-Body Kinematics/Kinetics, Impulse & Momentum', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f1_dynamics_kinematics', titleFa: 'سینماتیک ذره: حرکت مستقیم‌الخط و پرتابی، مختصات نرمال/مماسی و قطبی، حرکت نسبی', titleEn: 'Particle Kinematics: Rectilinear & Projectile Motion, Normal/Tangential & Polar Coordinates, Relative Motion', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f1_dynamics_kinetics', titleFa: 'سینتیک ذره: قانون دوم نیوتن، اصطکاک دینامیکی و حرکت دایره‌ای', titleEn: 'Particle Kinetics: Newton’s Second Law, Dynamic Friction & Circular Motion', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f1_dynamics_work_energy', titleFa: 'کار و انرژی ذره: اصل کار–انرژی، انرژی پتانسیل، توان و بازده', titleEn: 'Work & Energy of a Particle: Work–Energy Principle, Potential Energy, Power & Efficiency', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f1_dynamics_impulse_momentum', titleFa: 'ضربه و مومنتوم ذره: پایستگی مومنتوم، برخورد و جریان جرم', titleEn: 'Impulse & Momentum of a Particle: Momentum Conservation, Impact & Mass Flow', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f1_dynamics_rigid_body', titleFa: 'سینماتیک و سینتیک جسم صلب: دوران محور ثابت، حرکت صفحه‌ای کلی و غلتش', titleEn: 'Rigid-Body Kinematics & Kinetics: Fixed-Axis Rotation, General Plane Motion & Rolling', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f1_dynamics_vibration_intro', titleFa: 'ارتعاش مقدماتی: نوسان آزاد و اجباری سیستم یک درجه آزادی و پل به دینامیک سازه', titleEn: 'Introductory Vibration: Free & Forced SDOF Oscillation, Bridge to Structural Dynamics', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_general_courses', titleFa: 'دروس عمومی و حرفه‌ای: برنامهٔ تحصیلی، اخلاق مهندسی و مهارت‌های مکمل', titleEn: 'General & Professional Courses: Degree Planning, Engineering Ethics & Complementary Skills', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_general_curriculum_plan', titleFa: 'دروس عمومی و حرفه‌ای ۱: چارت درسی کارشناسی عمران و برنامه‌ریزی ترم‌ها و پیش‌نیازها', titleEn: 'General & Professional 1: Civil BSc Curriculum Chart, Term Planning & Prerequisites', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_general_ethics', titleFa: 'دروس عمومی و حرفه‌ای ۲: اخلاق مهندسی، تعارض منافع و مسئولیت اجتماعی', titleEn: 'General & Professional 2: Engineering Ethics, Conflict of Interest & Social Responsibility', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_general_law_contracts', titleFa: 'دروس عمومی و حرفه‌ای ۳: حقوق مهندسی، قرارداد و نظام مهندسی و پروانهٔ اشتغال (آشنایی)', titleEn: 'General & Professional 3: Engineering Law, Contracts & the Engineering Organization/License (Orientation)', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_general_professional_skills', titleFa: 'دروس عمومی و حرفه‌ای ۴: مهارت‌های حرفه‌ای (گزارش‌نویسی، ارائه، کار تیمی، رزومه و مسیر شغلی)', titleEn: 'General & Professional 4: Professional Skills (Writing, Presenting, Teamwork, Résumé & Career Path)', status: 'active', targetPhase: 2, hasLesson: true },
      { id: 'f10_general_technical_english', titleFa: 'دروس عمومی و حرفه‌ای ۵: زبان تخصصی عمران و مطالعهٔ منابع انگلیسی', titleEn: 'General & Professional 5: Civil Engineering Technical English & Reading English Sources', status: 'active', targetPhase: 2, hasLesson: true },
    ],
    canonicalAssets: [
      { id: 'f14_statics_link', labelFa: 'پیش‌نیاز دینامیک: آزمایشگاه استاتیک و تعادل جسم صلب (مشترک با CE-100)', labelEn: 'Dynamics prerequisite: Statics & Rigid-Body Equilibrium Lab (Shared with CE-100)', badge: 'Shared Lab', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'statics_lab', staticsMode: 'rigid_eq' } },
      { id: 'f14_eq_appendix', labelFa: 'ضمیمه فرمول‌های بنیادی مکانیک و ریاضیات مهندسی (مشترک)', labelEn: 'Fundamental Engineering Equations Appendix (Shared)', badge: 'Shared App.', isPrimaryHome: false, target: { kind: 'appendix', tab: 'equations' } },
    ],
  },
];

export function getFacultyById(id: string | null | undefined): UniversityFaculty {
  return UNIVERSITY_FACULTIES.find((f) => f.id === id) || UNIVERSITY_FACULTIES[0];
}

export function getFacultyStats() {
  const totalFaculties = UNIVERSITY_FACULTIES.length;
  const totalSubtopics = UNIVERSITY_FACULTIES.reduce((s, f) => s + f.subtopics.length, 0);
  const activeSubtopics = UNIVERSITY_FACULTIES.reduce(
    (s, f) => s + f.subtopics.filter((st) => st.status === 'active').length,
    0
  );
  const sharedToolSubtopics = UNIVERSITY_FACULTIES.reduce(
    (s, f) => s + f.subtopics.filter((st) => st.status === 'shared_tool').length,
    0
  );
  return {
    totalFaculties,
    totalSubtopics,
    activeSubtopics,
    sharedToolSubtopics,
    upcomingSubtopics: totalSubtopics - activeSubtopics - sharedToolSubtopics,
  };
}
