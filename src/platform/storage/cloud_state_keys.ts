/**
 * Canonical registry mapping the entire university's localStorage state to Cloud SQL `user_state` keys.
 * Kept strictly import-free so both browser modules and Express `server.ts` share one source of truth.
 */

export const CLOUD_STATE_STORAGE_MAP = {
  // Core platform & mechanics modules (fac01 / fac02)
  completed_modules: 'mecmovies_completed_v1',
  saved_modules: 'mecmovies_saved_v1',
  solved_problems: 'mecmovies_solved_problems_v1',
  solved_bank: 'mecmovies_solved_bank_v1',
  exam_history: 'mecmovies_exam_history_v1',
  lang_mode: 'mecmovies_lang_mode_v1',
  theme_mode: 'mecmovies_theme_v1',
  guest_avatar: 'omran_guest_profile_avatar_v1',

  // Shared university study progress (all faculties)
  completed_lessons: 'daneshkade_completed_lessons_v1',
  lesson_bookmarks: 'daneshkade_study_bookmarks_v1',
  lesson_notes: 'daneshkade_study_notes_v1',
  last_lesson: 'daneshkade_last_lesson_v1',
  math_mastery: 'daneshkade_math_mastery_v1',

  // Reader & study preferences
  reader_bookmarks: 'omran_reader_bookmarks_v1',
  reader_progress: 'omran_reader_progress_v1',
  reader_settings: 'omran_reader_settings_v1',
  study_prefs: 'omran_study_prefs_v1',
  notif_state: 'omran_local_notif_state_v1:guest',

  // Learning Journey & practice studios
  journey: 'omran_journey_v1',
  journey_mastery: 'omran_journey_mastery_v1',
  journey_planner: 'omran_journey_planner_v1',
  journey_city: 'omran_journey_city_v1',
  journey_motivation: 'omran_journey_motivation_v1',
  journey_focus: 'omran_journey_focus_v1',
  journey_bookmarks: 'omran_journey_bookmarks_v1',
  journey_arshad_bridge: 'omran_journey_arshad_bridge_v1',
  journey_study: 'omran_journey_study_v1',
  journey_study_v2: 'omran_journey_study_v2:guest',
  journey_placement: 'omran_journey_placement_v1',
  journey_audio_flash: 'omran_audio_flash_v1',
  journey_quick_practice: 'omran_quick_practice_v1',
  journey_speed_rounds: 'omran_speed_rounds_v1',
  journey_backup_meta: 'omran_journey_backup_meta_v1',

  // Arshad, Konkoor & custom exams
  arshad_history: 'omran_arshad_1264_history_v1',
  arshad_timed: 'omran_arshad_timed_v2',
  arshad_audit_notes: 'omran_arshad_audit_notes_v1',
  arshad_mock_history: 'omran_arshad_mock_sim_history_v1',
  arshad_mock_seen: 'omran_arshad_mock_sim_seen_v1',
  arshad_submissions: 'omran_arshad_submissions_v1',
  custom_exam_draft: 'omran_custom_exam_draft_v1',
  custom_exam_report: 'omran_custom_exam_report_v1',
  konkoor_reverse: 'omran_konkoor_reverse_v1',
  konkoor_reverse_quiz_draft: 'omran_konkoor_reverse_quiz_draft_v1',

  // English, podcasts, fluids, structural & soil labs
  english_state: 'daneshkade_english_state_v1',
  podcast_library: 'omran_podcast_library_v1',
  fluids_assessment: 'daneshkade_fluids_assessment_v1',
  chopra_studio: 'civil_uni_chopra_studio_v1',
  chopra_flashcards: 'civil_uni_chopra_flashcards_v1',
  chopra_exam_scores: 'civil_uni_chopra_exam_scores_v1',
  frame2d_autosave: 'civil_uni_frame2d_autosave_v1',
  soil_lab_runs: 'omran.soil-lab.v1',

  // Faculty-specific stores (Geotech, Highway, Construction, Special Structures)
  fac03_bookmarks: 'daneshkade_fac03_bookmarks',
  fac03_notes: 'daneshkade_fac03_notes',
  fac03_last_lesson: 'daneshkade_fac03_last_lesson',
  fac04_bookmarks: 'daneshkade_fac04_bookmarks',
  fac04_notes: 'daneshkade_fac04_notes',
  fac04_last_lesson: 'daneshkade_fac04_last_lesson',
  fac10_learning: 'daneshkade_fac10_learning_store_v1',
  fac10_active_role: 'daneshkade_fac10_active_role_v1',
  fac10_assistant: 'daneshkade_fac10_assistant_v1',
  fac10_completed_workshops: 'daneshkade_fac10_completed_workshops_v1',
  fac10_portfolio: 'daneshkade_fac10_portfolio_v1',
  fac10_reviewed_sources: 'daneshkade_fac10_reviewed_sources_v1',
  fac10_software_proficiency: 'daneshkade_fac10_software_proficiency_v1',
  fac11_capstone: 'fac11_capstone_brief_v1',
} as const;

export type StaticCloudStateKey = keyof typeof CLOUD_STATE_STORAGE_MAP;

/**
 * Dynamic bucket keys storing dictionaries of `{ [localStorageKey]: rawStringValue }`
 * so every per-chapter, per-lesson, per-exam, and future university key syncs to Cloud SQL.
 */
export const CLOUD_DYNAMIC_BUCKET_KEYS = [
  'chopra_reading_parts',
  'lesson_note_drafts',
  'arshad_1264_drafts',
  'english_voices',
  'university_extra_state',
] as const;

export type DynamicCloudBucketKey = (typeof CLOUD_DYNAMIC_BUCKET_KEYS)[number];
export type CloudStateKey = StaticCloudStateKey | DynamicCloudBucketKey;

export const STATIC_CLOUD_STATE_KEYS = Object.keys(
  CLOUD_STATE_STORAGE_MAP
) as StaticCloudStateKey[];

export const ALLOWED_CLOUD_STATE_KEYS: CloudStateKey[] = [
  ...STATIC_CLOUD_STATE_KEYS,
  ...CLOUD_DYNAMIC_BUCKET_KEYS,
];

/**
 * Keys whose localStorage values are raw plain strings rather than JSON-encoded objects/arrays.
 */
export const CLOUD_STRING_STATE_KEYS: ReadonlySet<StaticCloudStateKey> = new Set<StaticCloudStateKey>([
  'lang_mode',
  'theme_mode',
  'guest_avatar',
  'fac03_last_lesson',
  'fac04_last_lesson',
  'fac10_active_role',
]);

/**
 * String-array keys that can safely be union-merged when hydrating a browser with no prior sync mark.
 */
export const CLOUD_UNION_ARRAY_KEYS: ReadonlySet<StaticCloudStateKey> = new Set<StaticCloudStateKey>([
  'completed_modules',
  'saved_modules',
  'solved_problems',
  'solved_bank',
  'completed_lessons',
  'lesson_bookmarks',
  'fac03_bookmarks',
  'fac04_bookmarks',
  'fac10_completed_workshops',
  'fac10_reviewed_sources',
]);

const ALLOWED_CLOUD_STATE_KEY_SET = new Set<string>(ALLOWED_CLOUD_STATE_KEYS);
const DYNAMIC_CLOUD_BUCKET_KEY_SET = new Set<string>(CLOUD_DYNAMIC_BUCKET_KEYS);

export const CLOUD_STATE_STORAGE_KEY_SET: ReadonlySet<string> = new Set<string>(
  Object.values(CLOUD_STATE_STORAGE_MAP)
);

export const CLOUD_LOCAL_CHANGED_EVENT = 'omran:cloud-local-changed';

const UNIVERSITY_STORAGE_PREFIXES = [
  'mecmovies_',
  'daneshkade_',
  'omran_',
  'omran.',
  'civil_uni_',
  'chopra:',
  'fac0',
  'fac1',
] as const;

const IGNORED_STORAGE_KEYS = new Set<string>([
  'omran_cloud_synced_at_v1',
  'omran_csrf',
  'omran_chunk_reload_ts',
  'omran_journey_legacy_transferred_v1',
  'omran_sync_active_owner_v1',
  'omran_sync_meta_v1',
  'omran_sync_queue_v1',
  'omran_pending_sync_backup_v1',
  'omran_exam_roadmap_sel_v1',
  '__mec_storage_probe__',
]);

const IGNORED_STORAGE_PREFIXES = [
  'omran_journey_user_v1::',
  'omran_journey_ops_v1::',
  'omran_journey_meta_v1::',
  'omran_sync_',
] as const;

export function isAllowedCloudStateKey(key: string): key is CloudStateKey {
  return ALLOWED_CLOUD_STATE_KEY_SET.has(key);
}

export function isDynamicCloudBucketKey(key: string): key is DynamicCloudBucketKey {
  return DYNAMIC_CLOUD_BUCKET_KEY_SET.has(key);
}

export function isCloudStringStateKey(key: StaticCloudStateKey): boolean {
  return CLOUD_STRING_STATE_KEYS.has(key);
}

export function isIgnoredLocalStorageKey(storageKey: string): boolean {
  if (!storageKey || storageKey.length > 200) return true;
  if (IGNORED_STORAGE_KEYS.has(storageKey)) return true;
  if (storageKey.includes('::')) return true;
  for (const prefix of IGNORED_STORAGE_PREFIXES) {
    if (storageKey.startsWith(prefix)) return true;
  }
  return false;
}

/**
 * Classifies a dynamic (non-static) university storage key into its Cloud SQL bucket.
 * Returns null if the key is not university-owned or should remain device-local.
 */
export function classifyDynamicStorageKey(storageKey: string): DynamicCloudBucketKey | null {
  if (CLOUD_STATE_STORAGE_KEY_SET.has(storageKey)) return null;
  if (isIgnoredLocalStorageKey(storageKey)) return null;
  if (storageKey.startsWith('chopra:reading-part:v1:')) return 'chopra_reading_parts';
  if (storageKey.startsWith('daneshkade_study_note_draft_v1:')) return 'lesson_note_drafts';
  if (storageKey.startsWith('omran_arshad_1264_draft_v1_')) return 'arshad_1264_drafts';
  if (storageKey.startsWith('omran_english_voice_')) return 'english_voices';
  for (const prefix of UNIVERSITY_STORAGE_PREFIXES) {
    if (storageKey.startsWith(prefix)) return 'university_extra_state';
  }
  return null;
}

export function isCloudSyncedStorageKey(storageKey: string): boolean {
  if (isIgnoredLocalStorageKey(storageKey)) return false;
  if (CLOUD_STATE_STORAGE_KEY_SET.has(storageKey)) return true;
  return classifyDynamicStorageKey(storageKey) !== null;
}
