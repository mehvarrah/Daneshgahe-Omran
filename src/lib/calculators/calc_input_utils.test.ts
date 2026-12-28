import test from 'node:test';
import assert from 'node:assert/strict';
import { CALCULATORS } from '../../data/calculators_catalog';
import {
  normalizeNumericDigits,
  sanitizeLiveDecimalInput,
  parseCalcNumber,
  resetPreservingSubMode,
  filterCalculators,
  formatCalcReport,
  getLabCategory,
} from './calc_input_utils';
import { calcHighwayLab } from '../civil_calculators/highway_calculator';
import { calcSurveyingLab } from '../civil_calculators/surveying_calculator';
import { calcSpecialStructuresLab } from '../civil_calculators/special_structures_calculator';
import { calcGeotechLab } from '../civil_calculators/geotech_calculator';
import { solveFrame2D } from '../structural/frame2d_engine';

test('calculators catalog has sequential 01..28 numbering with unique IDs and valid categories', () => {
  assert.equal(CALCULATORS.length, 28);
  const ids = new Set<string>();
  CALCULATORS.forEach((c, idx) => {
    assert.ok(!ids.has(c.id), `Duplicate calculator id: ${c.id}`);
    ids.add(c.id);
    const expectedNum = String(idx + 1).padStart(2, '0');
    assert.equal(c.num, expectedNum, `Calculator ${c.id} should be numbered ${expectedNum}, got ${c.num}`);
    assert.ok(getLabCategory(c.id), `Calculator ${c.id} must belong to a category`);
  });
});

test('normalizeNumericDigits and sanitizeLiveDecimalInput preserve decimals, negatives, and Persian/Arabic numerals', () => {
  assert.equal(normalizeNumericDigits('۱۲۵٫۵'), '125.5');
  assert.equal(normalizeNumericDigits('−۴۵.۰۲'), '-45.02');
  assert.equal(normalizeNumericDigits('٠.٠٥'), '0.05');

  assert.equal(sanitizeLiveDecimalInput(''), '');
  assert.equal(sanitizeLiveDecimalInput('-'), '-');
  assert.equal(sanitizeLiveDecimalInput('0.'), '0.');
  assert.equal(sanitizeLiveDecimalInput('0.05'), '0.05');
  assert.equal(sanitizeLiveDecimalInput('۱۲.۳۴.۵۶'), '12.3456');
  assert.equal(sanitizeLiveDecimalInput('−۲۰.۵'), '-20.5');
  assert.equal(sanitizeLiveDecimalInput('1.5e-3'), '1.5e-3');
});

test('parseCalcNumber returns NaN for empty/partial strings and exact numbers for valid inputs', () => {
  assert.ok(Number.isNaN(parseCalcNumber('')));
  assert.ok(Number.isNaN(parseCalcNumber('-')));
  assert.ok(Number.isNaN(parseCalcNumber('.')));
  assert.ok(Number.isNaN(parseCalcNumber('1e-')));
  assert.equal(parseCalcNumber('0.05'), 0.05);
  assert.equal(parseCalcNumber('۱۲۵.۵'), 125.5);
  assert.equal(parseCalcNumber('-40'), -40);
  assert.equal(parseCalcNumber(0), 0);
});

test('resetPreservingSubMode resets numeric parameters while keeping active faculty sub-mode', () => {
  const defaults = { highwayMode: 'horizontal_curve', V_kmh: 90, R_m: 360, uf_kmh: 100 };
  const modified = { highwayMode: 'traffic_flow', V_kmh: 120, R_m: 500, uf_kmh: 75 };
  const reset = resetPreservingSubMode(modified, defaults);
  assert.equal(reset.highwayMode, 'traffic_flow');
  assert.equal(reset.V_kmh, 90);
  assert.equal(reset.uf_kmh, 100);
});

test('lab search handles mixed scripts, Arabic letters and compound terms within the selected discipline', () => {
  const ids = (q: string) => filterCalculators(CALCULATORS, 'all', q).map(c => c.id);
  assert.deepEqual(ids('خاك مكانيك ۲۰'), ['geotech_lab']);
  assert.deepEqual(ids('Foundation پی'), ['geotech_lab']);
  assert.deepEqual(ids('frame_2d'), ['frame_2d']);
  assert.deepEqual(ids('خرپای دو بعدی'), ['frame_2d']);
  assert.deepEqual(filterCalculators(CALCULATORS, 'structures', 'خاک'), []);
});

test('filterCalculators supports category filtering, Persian/English text, and Persian digits', () => {
  const all = filterCalculators(CALCULATORS, 'all', '');
  assert.equal(all.length, 28);

  const structures = filterCalculators(CALCULATORS, 'structures', '');
  assert.ok(structures.some((c) => c.id === 'frame_2d'));
  assert.ok(structures.some((c) => c.id === 'chopra_dynamics'));
  assert.ok(!structures.some((c) => c.id === 'axial_stress'));

  const mohr = filterCalculators(CALCULATORS, 'all', 'مور');
  assert.equal(mohr.length, 1);
  assert.equal(mohr[0].id, 'stress_transform');

  const byPersianNum = filterCalculators(CALCULATORS, 'all', '۱۱');
  assert.ok(byPersianNum.some((c) => c.num === '11'));
});

test('formatCalcReport generates clean SI summary without raw LaTeX dollar delimiters', () => {
  const report = formatCalcReport(
    CALCULATORS[0],
    {
      ok: true,
      results: [
        { id: 's', labelFa: 'تنش نرمال $\\sigma$', labelEn: 'Normal Stress $\\sigma$', value: 125, unit: 'MPa', decimals: 2 },
      ],
      steps: [],
      warningsFa: ['نکته $K_t$ بررسی شود.'],
      warningsEn: ['Check $K_t$.'],
    },
    'fa'
  );
  assert.ok(report.includes('125.00 MPa'));
  assert.ok(!report.includes('$'));
  assert.ok(report.includes('01.'));
});

test('parseCalcNumber and sanitizeLiveDecimalInput support ASCII & Persian/Arabic thousands separators and reject malformed groupings', () => {
  assert.equal(parseCalcNumber('1,250.5'), 1250.5);
  assert.equal(parseCalcNumber('1,250,000'), 1250000);
  assert.equal(parseCalcNumber('-12,345.67'), -12345.67);
  assert.equal(parseCalcNumber('۱٬۲۵۰٫۵'), 1250.5);
  assert.equal(parseCalcNumber('۱٬۲۵۰٬۰۰۰'), 1250000);
  assert.equal(parseCalcNumber('1 250.5'), 1250.5);
  assert.equal(parseCalcNumber('12,5'), 12.5);
  assert.equal(parseCalcNumber('۱۲،۵'), 12.5);
  assert.equal(parseCalcNumber('0,125'), 0.125);
  assert.ok(Number.isNaN(parseCalcNumber('1,2,3')));
  assert.ok(Number.isNaN(parseCalcNumber('1,23.5')));

  assert.equal(sanitizeLiveDecimalInput('1,250.5'), '1250.5');
  assert.equal(sanitizeLiveDecimalInput('۱٬۲۵۰٫۵'), '1250.5');
  assert.equal(sanitizeLiveDecimalInput('۱۲،۵'), '12.5');
});

test('civil calculators explicitly reject unknown modes instead of falling through to the last mode', () => {
  const badMode = 'non_existent_mode' as never;
  assert.equal(calcHighwayLab(badMode, {}).ok, false);
  assert.equal(calcSurveyingLab(badMode, {}).ok, false);
  assert.equal(calcSpecialStructuresLab(badMode, {}).ok, false);
  assert.equal(calcGeotechLab(badMode, {}).ok, false);
});

test('solveFrame2D safely returns ok: false when model or nodes/members arrays are missing or malformed', () => {
  assert.equal(solveFrame2D(undefined as never).ok, false);
  assert.equal(solveFrame2D({} as never).ok, false);
  assert.equal(solveFrame2D({ nodes: [], members: undefined } as never).ok, false);
  assert.equal(solveFrame2D({ nodes: [undefined, undefined], members: [undefined] } as never).ok, false);
});
