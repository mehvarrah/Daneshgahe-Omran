export const CLOUD_STATE_STORAGE_MAP = {
  completed_modules: 'mecmovies_completed_v1',
  saved_modules: 'mecmovies_saved_v1',
  solved_problems: 'mecmovies_solved_problems_v1',
  exam_history: 'mecmovies_exam_history_v1',
  completed_lessons: 'daneshkade_completed_lessons_v1',
  lesson_bookmarks: 'daneshkade_study_bookmarks_v1',
  lesson_notes: 'daneshkade_study_notes_v1',
  last_lesson: 'daneshkade_last_lesson_v1',
  math_mastery: 'daneshkade_math_mastery_v1',
  reader_bookmarks: 'omran_reader_bookmarks_v1',
  journey: 'omran_journey_v1',
  english_state: 'daneshkade_english_state_v1',
  podcast_library: 'omran_podcast_library_v1',
  fluids_assessment: 'daneshkade_fluids_assessment_v1',
  chopra_studio: 'civil_uni_chopra_studio_v1',
  fac10_learning: 'daneshkade_fac10_learning_store_v1',
  frame2d_autosave: 'civil_uni_frame2d_autosave_v1',
  soil_lab_runs: 'omran.soil-lab.v1',
  konkoor_reverse: 'omran_konkoor_reverse_v1',
  arshad_history: 'omran_arshad_1264_history_v1',
} as const;

export type CloudStateKey = keyof typeof CLOUD_STATE_STORAGE_MAP;

export const ALLOWED_CLOUD_STATE_KEYS = Object.keys(
  CLOUD_STATE_STORAGE_MAP
) as CloudStateKey[];

const ALLOWED_CLOUD_STATE_KEY_SET = new Set<string>(ALLOWED_CLOUD_STATE_KEYS);

export function isAllowedCloudStateKey(key: string): key is CloudStateKey {
  return ALLOWED_CLOUD_STATE_KEY_SET.has(key);
}
