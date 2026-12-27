export type Fac11LearningPathId =
  | 'bridges_underground'
  | 'tall_long_span'
  | 'offshore_coastal';

export interface Fac11LearningPath {
  id: Fac11LearningPathId;
  order: number;
  titleFa: string;
  titleEn: string;
  groupLabelFa: string;
  groupLabelEn: string;
  summaryFa: string;
  summaryEn: string;
  subtopicIds: readonly string[];
}

/**
 * Canonical 3-path learning structure for Faculty 11 (Special Structures, CE-990).
 * Keeps all existing subtopics (incl. the 8-lesson MSc marine series) reachable while organizing them into clear thematic tracks.
 */
export const FAC11_LEARNING_PATHS: readonly Fac11LearningPath[] = [
  {
    id: 'bridges_underground',
    order: 1,
    titleFa: 'پل و زیرزمین',
    titleEn: 'Bridges & Underground',
    groupLabelFa: 'مسیر ۱ · پل و زیرزمین',
    groupLabelEn: 'Path 1 · Bridges & Underground',
    summaryFa:
      'عبور بارهای متحرک روی دهانه‌های باز، طراحی عرشه و شاه‌تیر پل‌ها، و پایدارسازی تونل‌ها و فضاهای زیرزمینی در توده سنگ و خاک.',
    summaryEn:
      'Moving traffic loads across open spans, bridge deck & girder design, and tunnel & underground cavern support in rock and soil.',
    subtopicIds: ['f11_bridges', 'f11_bridge_design', 'f11_tunnels', 'f11_underground'],
  },
  {
    id: 'tall_long_span',
    order: 2,
    titleFa: 'ارتفاع و دهانه‌های بزرگ',
    titleEn: 'Tall & Long-Span',
    groupLabelFa: 'مسیر ۲ · ارتفاع و دهانه‌های بزرگ',
    groupLabelEn: 'Path 2 · Tall & Long-Span',
    summaryFa:
      'ساختمان‌های بلند در برابر باد و رانش جانبی، سوله‌ها و تیرهای حمال جرثقیل صنعتی، و پوسته‌های نازک و سقف‌های کابلی دهانه‌بلند.',
    summaryEn:
      'Tall buildings under wind and drift limits, industrial crane girders and halls, and thin shells & cable-suspended long-span roofs.',
    subtopicIds: ['f11_tall', 'f11_industrial', 'f11_special'],
  },
  {
    id: 'offshore_coastal',
    order: 3,
    titleFa: 'دریا و ساحل',
    titleEn: 'Offshore & Coastal',
    groupLabelFa: 'مسیر ۳ · دریا و ساحل',
    groupLabelEn: 'Path 3 · Offshore & Coastal',
    summaryFa:
      'امواج دریا، معادله پراکندگی خطی و نیروی هیدرودینامیکی موریسون روی شمع‌های فراساحلی، اسکله‌ها و سازه‌های حفاظتی سواحل.',
    summaryEn:
      'Ocean wave mechanics, linear dispersion and Morison hydrodynamic pile forces, piers, breakwaters, and coastal protection.',
    subtopicIds: ['f11_offshore', 'f11_coastal', 'f11_msc_wave_hydro', 'f11_msc_platforms', 'f11_msc_quay_breakwater', 'f11_msc_port_eng', 'f11_msc_subsea_pipeline', 'f11_msc_corrosion_cp', 'f11_msc_offshore_wind', 'f11_msc_coastal_sediment'],
  },
] as const;

export const FAC11_SUBTOPIC_PATH_MAP: Readonly<Record<string, Fac11LearningPath>> =
  FAC11_LEARNING_PATHS.reduce<Record<string, Fac11LearningPath>>((acc, path) => {
    for (const subId of path.subtopicIds) {
      acc[subId] = path;
    }
    return acc;
  }, {});
