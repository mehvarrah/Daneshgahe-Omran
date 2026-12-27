import type { Pair } from '../journey';

export type BridgeTopologyId = 'beam_only' | 'king_post' | 'pratt_truss';
export type BridgeSupportConfigId = 'pin_roller' | 'pin_pin' | 'roller_roller' | 'pin_free';
export type BridgeDeckProfileId = 'IPE160' | 'IPE200' | 'IPE240' | 'IPE300';
export type BridgeChordProfileId = 'BOX120' | 'IPE160' | 'IPE200';

export interface BridgeDesignConfig {
  topology: BridgeTopologyId;
  supportConfig: BridgeSupportConfigId;
  trussHeight_m: number; // 1.2 | 1.8 | 2.4
  deckProfileId: BridgeDeckProfileId;
  chordProfileId: BridgeChordProfileId;
}

export const DEFAULT_BRIDGE_DESIGN: BridgeDesignConfig = {
  topology: 'beam_only',
  supportConfig: 'pin_roller',
  trussHeight_m: 1.8,
  deckProfileId: 'IPE160',
  chordProfileId: 'BOX120',
};

export interface BridgeCapstoneSpec {
  id: string;
  span_m: number;
  bayCount: number;
  pedestrianUdl_kNm: number;
  midspanPointLoad_kN: number;
  steelDensity_kgm3: number;
  steelE_GPa: number;
  steelFy_MPa: number;
  maxDeflection_mm: number; // L / 400 = 30 mm
  maxSteelMass_kg: number; // material budget for 2D girder plane
  maxStressUtilizationPct: number; // 75% of fy = 180 MPa elastic educational ceiling
  title: Pair;
  brief: Pair;
  assumptions: readonly Pair[];
  safetyDisclaimer: Pair;
}

export const BRIDGE_CAPSTONE_SPEC: BridgeCapstoneSpec = {
  id: 'capstone_pedestrian_bridge',
  span_m: 12,
  bayCount: 4,
  pedestrianUdl_kNm: 5.0,
  midspanPointLoad_kN: 10.0,
  steelDensity_kgm3: 7850,
  steelE_GPa: 200,
  steelFy_MPa: 240,
  maxDeflection_mm: 30.0,
  maxSteelMass_kg: 1100,
  maxStressUtilizationPct: 75,
  title: [
    'چالش پایانی ۱: طراحی پل عابر پیاده ۱۲ متری',
    'Capstone Challenge 1: 12 m Pedestrian Bridge Design',
  ],
  brief: [
    'یک پل عابر فولادی با دهانهٔ ۱۲ متر طراحی کن که زیر بار گستردهٔ ۵ kN/m و بار خدماتی ۱۰ kN در وسط دهانه پایدار بماند، تغییرمکانش از ۳۰ میلی‌متر (L/400) کمتر باشد، تنش الاستیک از ۷۵٪ تسلیم (۱۸۰ MPa) نگذرد و جرم فولاد از ۱٬۱۰۰ کیلوگرم بیشتر نشود.',
    'Engineer a 12 m steel pedestrian bridge under 5.0 kN/m uniform live load plus a 10 kN midspan point load that stays stable, keeps deflection <= 30 mm (L/400), elastic stress <= 75% fy (180 MPa), and steel mass <= 1,100 kg.',
  ],
  assumptions: [
    [
      'تحلیل خطی الاستیک مرتبهٔ اول با موتور ۲بعدی مستقیم سختی (2D Frame DSM) انجام می‌شود.',
      'First-order linear elastic analysis via the existing 2D Direct Stiffness Method (DSM) engine.',
    ],
    [
      'مصالح فولاد همسانگرد خطی با E = 200 GPa، fy = 240 MPa و چگالی 7850 kg/m³ فرض شده است.',
      'Homogeneous linear-elastic steel assumed: E = 200 GPa, fy = 240 MPa, density 7850 kg/m³.',
    ],
    [
      'بار زندهٔ عابر w = 5.0 kN/m روی عرشه (به سمت پایین -Y) و بار متمرکز P = 10 kN در میانهٔ دهانه (x = 6 m) اعمال می‌شود.',
      'Downward (-Y) pedestrian live load w = 5.0 kN/m on deck plus P = 10 kN point load at midspan (x = 6 m).',
    ],
    [
      'کمانش اعضا، لرزش گام عابران، خستگی، طراحی اتصالات و طراحی پی در این مدل آموزشی لحاظ نشده‌اند.',
      'Member buckling, footfall vibration, fatigue, connection detailing, and foundation design are outside this 2D educational model.',
    ],
  ],
  safetyDisclaimer: [
    'توجه مهندسی: قبولی در این چالش یک دستاورد آموزشی در تحلیل خطی دوبعدی است و به‌هیچ‌وجه تأیید ایمنی اجرایی، کنترل آیین‌نامه‌ای یا مجوز ساخت واقعی محسوب نمی‌شود.',
    'Engineering Disclaimer: Passing this challenge is an educational 2D linear-analysis milestone only — it is NOT a real-world construction safety approval or code-compliant design.',
  ],
};

export interface BridgeOptionMeta<T extends string> {
  id: T;
  label: Pair;
  hint: Pair;
}

export const BRIDGE_TOPOLOGY_OPTIONS: readonly BridgeOptionMeta<BridgeTopologyId>[] = [
  {
    id: 'beam_only',
    label: ['تیر سادهٔ عرشه', 'Simple Deck Beam'],
    hint: ['فقط تیر افقی بدون خرپا — سبک ولی با خیز زیاد در دهانهٔ ۱۲ متر', 'Horizontal deck beam only — light, but high deflection over 12 m'],
  },
  {
    id: 'king_post',
    label: ['تیر مهارشدهٔ میانی', 'King-Post Braced Frame'],
    hint: ['یک دکل میانی و دو مهار مایل به تکیه‌گاه‌ها برای کاهش خیز وسط دهانه', 'Central post and two inclined stays to reduce midspan sag'],
  },
  {
    id: 'pratt_truss',
    label: ['خرپای فولادی پرت (۴ دهانه)', '4-Panel Steel Pratt Truss'],
    hint: ['ساختار مثلثی کارآمد با اعضای قطری کششی — تعادل بهینهٔ خیز و وزن', 'Efficient triangulated truss with tension diagonals — balanced stiffness & mass'],
  },
];

export const BRIDGE_SUPPORT_OPTIONS: readonly BridgeOptionMeta<BridgeSupportConfigId>[] = [
  {
    id: 'pin_roller',
    label: ['مفصل + غلتک (معین)', 'Pin + Roller (Determinate)'],
    hint: ['پایدار، بدون تنش حرارتی اضافی — انتخاب استاندارد پل عابر', 'Stable with free thermal expansion — standard pedestrian bridge supports'],
  },
  {
    id: 'pin_pin',
    label: ['مفصل + مفصل (نامعین)', 'Pin + Pin (Indeterminate)'],
    hint: ['مقاوم‌تر در خیز، ولی نیروی افقی تکیه‌گاهی ایجاد می‌کند', 'Stiffer deflection via arch thrust, creates horizontal reactions'],
  },
  {
    id: 'roller_roller',
    label: ['غلتک + غلتک (آزمون ناپایداری)', 'Roller + Roller (Unstable Test)'],
    hint: ['بدون قید افقی — مکانیزم حرکت جانبی (برای آزمایش واکنش موتور تحلیل)', 'No horizontal restraint — lateral mechanism (tests unstable handling)'],
  },
  {
    id: 'pin_free',
    label: ['مفصل + آزاد (آزمون مکانیزم)', 'Pin + Free (Mechanism Test)'],
    hint: ['تکیه‌گاه سمت راست آزاد است — چرخش جسم صلب و ناپایداری', 'Right end unsupported — rigid-body rotation mechanism'],
  },
];

export const BRIDGE_HEIGHT_OPTIONS: readonly number[] = [1.2, 1.8, 2.4];

export interface BridgeSectionMeta<T extends string> {
  id: T;
  label: string;
  A_cm2: number;
  I_cm4: number;
  h_mm: number;
}

export const BRIDGE_DECK_SECTIONS: readonly BridgeSectionMeta<BridgeDeckProfileId>[] = [
  { id: 'IPE160', label: 'IPE 160', A_cm2: 20.1, I_cm4: 869, h_mm: 160 },
  { id: 'IPE200', label: 'IPE 200', A_cm2: 28.5, I_cm4: 1940, h_mm: 200 },
  { id: 'IPE240', label: 'IPE 240', A_cm2: 39.1, I_cm4: 3890, h_mm: 240 },
  { id: 'IPE300', label: 'IPE 300', A_cm2: 53.8, I_cm4: 8360, h_mm: 300 },
];

export const BRIDGE_CHORD_SECTIONS: readonly BridgeSectionMeta<BridgeChordProfileId>[] = [
  { id: 'BOX120', label: 'Box 120×120×6', A_cm2: 26.8, I_cm4: 575, h_mm: 120 },
  { id: 'IPE160', label: 'IPE 160', A_cm2: 20.1, I_cm4: 869, h_mm: 160 },
  { id: 'IPE200', label: 'IPE 200', A_cm2: 28.5, I_cm4: 1940, h_mm: 200 },
];

export type CityLandmarkId =
  | 'city_bridge'
  | 'city_foundation'
  | 'city_frame'
  | 'city_tower'
  | 'city_dam'
  | 'city_roads'
  | 'city_retrofit';

export type CityDisciplineId =
  | 'steel'
  | 'geotech'
  | 'analysis'
  | 'concrete'
  | 'water'
  | 'roads'
  | 'seismic';

export interface CityLandmarkSpec {
  id: CityLandmarkId;
  discipline: CityDisciplineId;
  disciplineLabel: Pair;
  title: Pair;
  structureLabel: Pair;
  unlockRequirement: Pair;
  accentColor: string;
  /** Isometric SVG anchor coordinates (viewBox 0 0 720 420) */
  isoX: number;
  isoY: number;
  /** Route action when clicking "Return to related practice" */
  practiceAction:
    | { kind: 'capstone' }
    | { kind: 'interactive_lab'; exerciseId: string }
    | { kind: 'mission'; missionId: string };
  /** Mission IDs or skill IDs whose verified pass unlocks this landmark */
  unlockMissionPrefixes: readonly string[];
  unlockSkillId?: string;
  isFirstDeliverable?: boolean;
}

export const PERSONAL_CITY_LANDMARKS: readonly CityLandmarkSpec[] = [
  {
    id: 'city_bridge',
    discipline: 'steel',
    disciplineLabel: ['فولاد', 'Steel'],
    title: ['پل عابر پیاده ۱۲ متری', '12 m Steel Pedestrian Bridge'],
    structureLabel: ['پل فولادی', 'Steel Bridge'],
    unlockRequirement: [
      'با قبولی و ذخیرهٔ «چالش پایانی پل عابر» (تحلیل واقعی 2D Frame) باز می‌شود.',
      'Unlocked by passing and saving the 12 m Pedestrian Bridge Capstone (real 2D Frame solver).',
    ],
    accentColor: '#0066D6',
    isoX: 360,
    isoY: 210,
    practiceAction: { kind: 'capstone' },
    unlockMissionPrefixes: [],
    isFirstDeliverable: true,
  },
  {
    id: 'city_foundation',
    discipline: 'geotech',
    disciplineLabel: ['خاک و پی', 'Geotech'],
    title: ['پی گسترده و گودبرداری ایمن', 'Mat Foundation & Shoring'],
    structureLabel: ['پی', 'Foundation'],
    unlockRequirement: [
      'با تکمیل آزمایشگاه الک USCS یا یک مأموریت مکانیک خاک باز می‌شود.',
      'Unlocked by completing the USCS Sieve lab or a Geotech mission.',
    ],
    accentColor: '#B45309',
    isoX: 190,
    isoY: 224,
    practiceAction: { kind: 'interactive_lab', exerciseId: 'ex_sieve_selection' },
    unlockMissionPrefixes: ['soil_', 'geo_', 'f3_'],
    unlockSkillId: 'skill_geotech_effective_stress',
  },
  {
    id: 'city_frame',
    discipline: 'analysis',
    disciplineLabel: ['تحلیل سازه', 'Structural Analysis'],
    title: ['اسکلت قاب خمشی فولادی', 'Moment-Resisting Frame'],
    structureLabel: ['اسکلت', 'Structural Frame'],
    unlockRequirement: [
      'با تکمیل آزمایشگاه تیر ۶ متری یا یک مأموریت استاتیک و تحلیل باز می‌شود.',
      'Unlocked by completing the 6 m Beam lab or a Statics/Analysis mission.',
    ],
    accentColor: '#0284C7',
    isoX: 264,
    isoY: 146,
    practiceAction: { kind: 'interactive_lab', exerciseId: 'ex_statics_beam_6m' },
    unlockMissionPrefixes: ['f1_equilibrium', 'beam_', 'truss_', 'frame_', 'f2_'],
    unlockSkillId: 'skill_statics_equilibrium',
  },
  {
    id: 'city_tower',
    discipline: 'concrete',
    disciplineLabel: ['بتن‌آرمه', 'Concrete'],
    title: ['برج بتن‌آرمه دانشگاه', 'Reinforced Concrete Tower'],
    structureLabel: ['برج بتنی', 'Concrete Tower'],
    unlockRequirement: [
      'با تکمیل مأموریت «طرح اختلاط بتن» یا مأموریت‌های بتن‌آرمه باز می‌شود.',
      'Unlocked by completing the Concrete Mix Design or RC missions.',
    ],
    accentColor: '#475569',
    isoX: 456,
    isoY: 140,
    practiceAction: { kind: 'mission', missionId: 'f5_mix_design' },
    unlockMissionPrefixes: ['f5_', 'rc_', 'conc_'],
    unlockSkillId: 'skill_stress_units',
  },
  {
    id: 'city_dam',
    discipline: 'water',
    disciplineLabel: ['مهندسی آب', 'Water & Hydraulics'],
    title: ['سد وزنی و سرریز', 'Gravity Dam & Spillway'],
    structureLabel: ['سد', 'Dam'],
    unlockRequirement: [
      'با تکمیل یک مأموریت هیدرولیک/آب یا آزمایشگاه انتخاب معادلهٔ مهندسی باز می‌شود.',
      'Unlocked by completing a Hydraulics/Water mission or Formula Builder lab.',
    ],
    accentColor: '#0891B2',
    isoX: 536,
    isoY: 218,
    practiceAction: { kind: 'interactive_lab', exerciseId: 'ex_formula_builder' },
    unlockMissionPrefixes: ['hydro_', 'pipe_', 'water_', 'fluid_', 'f8_'],
  },
  {
    id: 'city_roads',
    discipline: 'roads',
    disciplineLabel: ['راه‌سازی', 'Roads & Transport'],
    title: ['شبکهٔ راه و تقاطع غیرهمسطح', 'Highway & Interchange Network'],
    structureLabel: ['شبکهٔ راه', 'Road Network'],
    unlockRequirement: [
      'با تکمیل یک مأموریت راه‌سازی/حمل‌ونقل یا آزمایشگاه تصمیم اجرایی باز می‌شود.',
      'Unlocked by completing a Roads/Transport mission or Field Decision lab.',
    ],
    accentColor: '#4F46E5',
    isoX: 270,
    isoY: 286,
    practiceAction: { kind: 'interactive_lab', exerciseId: 'ex_execution_decision' },
    unlockMissionPrefixes: ['road_', 'hwy_', 'traffic_', 'f4_'],
  },
  {
    id: 'city_retrofit',
    discipline: 'seismic',
    disciplineLabel: ['زلزله و دینامیک', 'Seismic'],
    title: ['ساختمان مقاوم‌سازی‌شده لرزه‌ای', 'Seismically Retrofitted Building'],
    structureLabel: ['مقاوم‌سازی', 'Seismic Retrofit'],
    unlockRequirement: [
      'با تکمیل یک مأموریت زلزله/دینامیک یا آزمایشگاه پیش‌بینی تغییرشکل باز می‌شود.',
      'Unlocked by completing a Seismic/Dynamics mission or Deflection lab.',
    ],
    accentColor: '#059669',
    isoX: 452,
    isoY: 286,
    practiceAction: { kind: 'interactive_lab', exerciseId: 'ex_deflection_prediction' },
    unlockMissionPrefixes: ['sdof_', 'seismic_', 'quake_', 'dyn_', 'f7_'],
  },
];
