import type { CalcMeta, CalculatorId } from '../../data/calculators_catalog';
import type { CalcOutput } from '../mechanics/mechanics_calculators';
import { matchesSearchTokens, tokenizeSearchQuery } from '../../platform/i18n/search_normalize';

export type LabCategoryId = 'all' | 'mechanics' | 'structures' | 'geo_infra' | 'mgmt_special';

export interface LabCategoryMeta {
  id: LabCategoryId;
  fa: string;
  en: string;
}

export const LAB_CATEGORIES: LabCategoryMeta[] = [
  { id: 'all', fa: 'همه ابزارها', en: 'All Tools' },
  { id: 'mechanics', fa: 'استاتیک و مقاومت مصالح', en: 'Statics & Mechanics' },
  { id: 'structures', fa: 'سازه، بتن، فولاد و زلزله', en: 'Structures, RC, Steel & Seismic' },
  { id: 'geo_infra', fa: 'خاک، راه و آب', en: 'Geotech, Highway & Water' },
  { id: 'mgmt_special', fa: 'نقشه‌برداری، ساخت و خاص', en: 'Surveying, Construction & Special' },
];

const CALC_CATEGORY_MAP: Record<CalculatorId, Exclude<LabCategoryId, 'all'>> = {
  axial_stress: 'mechanics',
  strain: 'mechanics',
  axial_deform: 'mechanics',
  torsion_angle: 'mechanics',
  torsion_shear: 'mechanics',
  section_inertia: 'mechanics',
  bending_stress: 'mechanics',
  transverse_shear: 'mechanics',
  beam_reactions: 'mechanics',
  beam_deflection: 'mechanics',
  stress_transform: 'mechanics',
  pressure_vessel: 'mechanics',
  combined_load: 'mechanics',
  factor_safety: 'mechanics',
  column_buckling: 'mechanics',
  statics_lab: 'mechanics',
  frame_2d: 'structures',
  chopra_dynamics: 'structures',
  structural_lab: 'structures',
  concrete_lab: 'structures',
  steel_lab: 'structures',
  seismic_lab: 'structures',
  geotech_lab: 'geo_infra',
  highway_lab: 'geo_infra',
  water_env_lab: 'geo_infra',
  surveying_lab: 'mgmt_special',
  construction_lab: 'mgmt_special',
  special_structures_lab: 'mgmt_special',
};

export function getLabCategory(id: CalculatorId): Exclude<LabCategoryId, 'all'> {
  return CALC_CATEGORY_MAP[id] ?? 'mechanics';
}

/**
 * Keys that represent active sub-mode selectors inside calculators.
 * Preserved during "Reset" so resetting parameters does not kick the user back to Mode 1.
 */
export const MODE_SELECTOR_KEYS: ReadonlySet<string> = new Set([
  'mode_axial',
  'mode',
  'shape',
  'shearGeom',
  'beamType',
  'caseId',
  'vesselType',
  'staticsMode',
  'structuralMode',
  'geotechMode',
  'highwayMode',
  'concreteMode',
  'steelMode',
  'seismicMode',
  'waterMode',
  'surveyingMode',
  'constructionMode',
  'specialMode',
]);

/**
 * Normalizes Persian (۰-۹) and Arabic-Indic (٠-٩) numerals, Arabic decimal separator (٫),
 * Arabic thousands separator (٬), and typographic minus signs (−, –) into clean ASCII characters.
 */
export function normalizeNumericDigits(raw: string): string {
  return raw
    .replace(/[۰-۹]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/٫/g, '.')
    .replace(/٬/g, ',')
    .replace(/[−–—]/g, '-');
}

const STRICT_THOUSANDS_RE = /^[+-]?[1-9]\d{0,2}(?:,\d{3})+(?:\.\d*)?(?:[eE][+-]?\d+)?$/;
const SPACE_THOUSANDS_RE = /^[+-]?[1-9]\d{0,2}(?:[ \u00A0\u2009\u202F]\d{3})+(?:\.\d*)?(?:[eE][+-]?\d+)?$/;

/**
 * Normalizes valid thousands separators (e.g. "1,250.5", "۱٬۲۵۰٫۵", "1 250.5") and
 * unambiguous single-comma decimal notation (e.g. "12,5", "0,125", "۱۲،۵") without
 * silently accepting malformed comma groupings like "1,2,3".
 */
function normalizeNumberSeparators(asciiTrimmed: string): string {
  if (SPACE_THOUSANDS_RE.test(asciiTrimmed)) {
    return asciiTrimmed.replace(/[ \u00A0\u2009\u202F]/g, '');
  }
  const unifiedComma = asciiTrimmed.replace(/،/g, ',');
  if (!unifiedComma.includes(',')) return unifiedComma;

  if (STRICT_THOUSANDS_RE.test(unifiedComma)) {
    return unifiedComma.replace(/,/g, '');
  }

  // Single comma with no decimal point and not matching thousands grouping (e.g. "12,5", "0,125")
  const commaCount = (unifiedComma.match(/,/g) ?? []).length;
  if (commaCount === 1 && !unifiedComma.includes('.')) {
    return unifiedComma.replace(',', '.');
  }

  return unifiedComma;
}

/**
 * Sanitizes live user typing for decimal/signed engineering fields while keeping
 * intermediate states like "", "-", ".", "-.", "0.", "0.0", "1e-" intact so typing never jumps.
 */
export function sanitizeLiveDecimalInput(raw: string): string {
  const trimmed = normalizeNumericDigits(raw).trim();
  const normalized = normalizeNumberSeparators(trimmed).replace(/\s+/g, '');
  if (normalized === '') return '';

  // Allow optional leading sign, digits, single decimal dot, and optional scientific exponent.
  let out = '';
  let hasDot = false;
  let hasExp = false;

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (ch >= '0' && ch <= '9') {
      out += ch;
    } else if (ch === '-' || ch === '+') {
      if (out.length === 0 || (hasExp && (out.endsWith('e') || out.endsWith('E')))) {
        out += ch;
      }
    } else if (ch === '.' && !hasDot && !hasExp) {
      hasDot = true;
      out += ch;
    } else if ((ch === 'e' || ch === 'E') && !hasExp && out.length > 0 && out !== '-' && out !== '+' && out !== '.') {
      hasExp = true;
      out += 'e';
    }
  }
  return out;
}

/**
 * Strictly parses a stored calculator input into a finite number, or NaN if empty/incomplete/invalid.
 */
export function parseCalcNumber(raw: number | string | undefined): number {
  if (raw === undefined || raw === null) return Number.NaN;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : Number.NaN;
  const cleaned = normalizeNumberSeparators(normalizeNumericDigits(raw).trim());
  if (
    cleaned === '' ||
    cleaned === '-' ||
    cleaned === '+' ||
    cleaned === '.' ||
    cleaned === '-.' ||
    cleaned === '+.' ||
    cleaned.endsWith('e') ||
    cleaned.endsWith('E') ||
    cleaned.endsWith('e-') ||
    cleaned.endsWith('e+')
  ) {
    return Number.NaN;
  }
  const v = Number(cleaned);
  return Number.isFinite(v) ? v : Number.NaN;
}

/**
 * Resets a calculator's inputs back to catalog defaults while preserving the user's currently active sub-mode.
 */
export function resetPreservingSubMode(
  currentInputs: Record<string, number | string>,
  defaults: Record<string, number | string>
): Record<string, number | string> {
  const next: Record<string, number | string> = { ...defaults };
  for (const key of Object.keys(defaults)) {
    if (MODE_SELECTOR_KEYS.has(key) && currentInputs[key] !== undefined && currentInputs[key] !== '') {
      next[key] = currentInputs[key];
    }
  }
  return next;
}

/**
 * Filters calculators by discipline category and bilingual search query (supports Persian/Arabic digits).
 */
export function filterCalculators(
  calculators: CalcMeta[],
  category: LabCategoryId,
  query: string
): CalcMeta[] {
  const tokens = tokenizeSearchQuery(query);
  return calculators.filter((c) => {
    if (category !== 'all' && getLabCategory(c.id) !== category) {
      return false;
    }
    return !tokens.length || matchesSearchTokens(tokens, [c.num, c.fa, c.en, c.chapterRef, c.id]);
  });
}

/**
 * Builds a clean plain-text SI engineering summary for clipboard copy / homework reports.
 */
export function formatCalcReport(
  meta: CalcMeta,
  output: CalcOutput,
  uiLang: 'fa' | 'en'
): string {
  const title = uiLang === 'fa' ? `${meta.num}. ${meta.fa} (${meta.chapterRef})` : `${meta.num}. ${meta.en} (${meta.chapterRef})`;
  const lines: string[] = [
    uiLang === 'fa' ? `=== گزارش محاسباتی دانشگاه عمران ===` : `=== Civil Engineering University · SI Report ===`,
    title,
    '',
  ];

  if (!output.ok) {
    lines.push(uiLang === 'fa' ? `خطا: ${output.errorFa}` : `Error: ${output.errorEn}`);
    return lines.join('\n');
  }

  lines.push(uiLang === 'fa' ? 'نتایج محاسبه (SI):' : 'Computed SI Results:');
  for (const r of output.results) {
    const label = (uiLang === 'fa' ? r.labelFa : r.labelEn).replace(/\$/g, '');
    const valStr = Number.isFinite(r.value) ? r.value.toFixed(r.decimals ?? 2) : '—';
    lines.push(`• ${label}: ${valStr}${r.unit ? ` ${r.unit}` : ''}`);
  }

  const warnings = uiLang === 'fa' ? output.warningsFa : output.warningsEn;
  if (warnings.length > 0) {
    lines.push('');
    lines.push(uiLang === 'fa' ? 'هشدارها و نکات آیین‌نامه‌ای:' : 'Engineering Notes & Warnings:');
    for (const w of warnings) {
      lines.push(`! ${w.replace(/\$/g, '')}`);
    }
  }

  return lines.join('\n');
}
