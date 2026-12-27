/** Run from the repo root with:
 * node_modules/.bin/tsx --import ./scripts/node_asset_loader.mjs scripts/verify_formula_coverage.ts
 * FACULTY=1 adds a table and sources. REVIEW=1 lists arithmetic discrepancies for context review.\n * DETAIL=1 emits JSON lines. FAST=1 skips KaTeX. Counts are by faculty and normalized TeX,
 * across static exports, not dynamically built JSX, and do not certify scientific correctness.
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expressionToLatex, splitFormulaClauses } from '../src/lib/math/katex_latex_engine';
import {
  parseFormulaAst,
  buildHighlightedFormulaTex,
} from '../src/lib/formula_intelligence/formula_ast_parser';
import {
  detectFormulaDomain,
  resolveSymbolExplanation,
} from '../src/lib/formula_intelligence/context_and_explanation';
import { analyzeFormulaDimensions } from '../src/lib/formula_intelligence/dimensional_analysis';
import { resolveQuickCalculators } from '../src/lib/formula_intelligence/quick_calculator';
import { renderSafeStaticKatex } from '../src/lib/formula_intelligence/prose_math_formatter';

import { benchmarks, passesBenchmark } from '../src/lib/formula_intelligence/faculty_benchmarks';
import { lessonFunction, lessonMatrix } from '../src/lib/formula_intelligence/numerical_methods';

const checked = new Set<string>();
const checkedModels = new Set<string>();
const byFaculty: Record<string, Record<string, number>> = {};
const examples = new Map<string, { facultyId: string; tex: string }>();
function add(raw: string, facultyId: string, inline: boolean) {
  for (const clause of inline ? [raw] : splitFormulaClauses(raw)) {
    const tex = expressionToLatex(clause, inline);
    if (tex) examples.set(facultyId + '|' + tex, { facultyId, tex });
  }
}
function inspect(value: unknown, key: string, facultyId: string, seen: WeakSet<object>) {
  if (typeof value === 'string') {
    if (
      /^(?:[a-zA-Z]*latex|formulaTex|equationTex|expr|formula|equation|formulas|equations)$/i.test(key) &&
      !value.includes('$')
    ) {
      add(value, facultyId, false);
    }
    for (const match of value.matchAll(/(\${1,2})([^$\n]+?)\1/g)) add(match[2], facultyId, true);
  } else if (value && typeof value === 'object' && !seen.has(value)) {
    seen.add(value);
    if (Array.isArray(value)) for (const item of value) inspect(item, key, facultyId, seen);
    else for (const [name, item] of Object.entries(value)) inspect(item, name, facultyId, seen);
  }
}
const root = join(process.cwd(), 'src/data');
for (const file of readdirSync(root, { recursive: true, encoding: 'utf8' }).sort()) {
  if (!file.endsWith('.ts') || file.endsWith('.test.ts')) continue;
  const faculty = file.match(/fac\d\d/)?.[0] ?? 'common';
  inspect(await import(pathToFileURL(join(root, file)).href), '', faculty, new WeakSet());
}
const counters: Record<string, number> = { unrendered: 0, highlightErrors: 0, invalidDefault: 0 };
const count = (name: string) => {
  counters[name] = (counters[name] ?? 0) + 1;
};
for (const { facultyId, tex } of examples.values()) {
  const ctx = { facultyId, fullTex: tex };
  const parsed = parseFormulaAst(tex);
  const domain = detectFormulaDomain(parsed, ctx);
  const dimensions = analyzeFormulaDimensions(parsed, ctx);
  const options = resolveQuickCalculators(parsed, domain, ctx);
  const calc = options[0];
  const imported = lessonMatrix(tex) || lessonFunction(tex);
  if (imported) count('numericImports');
  if (imported || calc) count('withNumericModel');
  if (options.some((c) => c.inputs.length)) count('withInverseControls');
  if (options.some((c) => c.steps)) count('withArithmeticTrace');
  const references = benchmarks.filter((b) => b.faculty === facultyId && options.some((c) => c.id === b.id));
  const row = (byFaculty[facultyId] ??= {
    total: 0,
    numeric: 0,
    inverse: 0,
    benchmarks: 0,
    recomputed: 0,
    review: 0,
    consistent: 0,
    mismatch: 0,
    incomplete: 0,
    expression_only: 0,
  });
  row.total++;
  if (dimensions.arithmetic) {
    row.recomputed++;
    count('workedSteps');
    if (dimensions.arithmetic.possibleFrom) count('possibleConversions');
    if (!dimensions.arithmetic.withinRounding) {
      row.review++;
      count('reviewWorkedSteps');
      if (process.env.REVIEW) console.log(JSON.stringify({facultyId,tex,...dimensions.arithmetic}));
    }
  }
  row[dimensions.status]++;
  if (calc || imported) row.numeric++;
  if (options.some((c) => c.inputs.length)) row.inverse++;
  if (references.length) {
    row.benchmarks++;
    count('withFacultyBenchmark');
  }
  for(const reference of references) {
    const definition = options.find((c) => c.id === reference.id)!;
    if (!passesBenchmark(definition, reference)) throw Error('Benchmark failed: ' + facultyId + ' ' + tex);
    checked.add(facultyId);
    checkedModels.add(facultyId + '/' + reference.id);
  }
  if (options.length > 1) count('multipleCalculators');
  count(facultyId);
  count(dimensions.status);
  count(calc?.mode ?? 'noCalc');
  if (!parsed.uniqueSymbols.length) count('noSymbol');
  for (const calc of options) {
    count('totalCalculators');
    const output = calc.evaluate(Object.fromEntries(calc.inputs.map((f) => [f.key, f.defaultValue])));
    if (output.valid && !Number.isFinite(output.value)) throw Error('Non-finite result ' + tex);
    if (!output.valid) {
      count('invalidDefault');
      console.error('DEFAULT', calc.equationTex);
    }
  }
  let hasUnit = false,
    hasTerm = false;
  for (const s of parsed.uniqueSymbols) {
    const explanation = resolveSymbolExplanation(s, parsed, ctx);
    count(explanation.verificationStatus);
    if (explanation.reference === 'unit') {
      count('unitLabels');
      hasUnit = true;
    }
    if (explanation.reference === 'course') {
      count('courseTerms');
      hasTerm = true;
    }
  }
  if (hasUnit) count('withUnitLabels');
  if (hasTerm) count('withCourseTerms');
  if (process.env.DETAIL)
    console.log(
      JSON.stringify([
        facultyId,
        tex,
        calc?.id,
        parsed.uniqueSymbols.map((s) => s.groupKey),
        dimensions.status,
      ])
    );
  if (!process.env.FAST) {
    if (!renderSafeStaticKatex(tex)) {
      count('unrendered');
      console.error('RAW', tex);
      continue;
    }
    for (const sym of parsed.uniqueSymbols)
      if (!renderSafeStaticKatex(buildHighlightedFormulaTex(parsed, sym.groupKey))) {
        count('highlightErrors');
        console.error('HL', sym.tex, tex);
      }
  }
}
if (process.env.FACULTY) {
  console.table(byFaculty);
  for (const ref of benchmarks) console.log(ref.faculty, ref.id, ref.source);
}
console.log(JSON.stringify({ total: examples.size, ...counters, benchmarkFaculties: [...checked].sort(), benchmarkModels: checkedModels.size }));
for (const ref of benchmarks)
  if (!checkedModels.has(ref.faculty + '/' + ref.id))
    throw Error('Missing course benchmark ' + ref.faculty + '/' + ref.id);

const missing = Array.from({ length: 13 }, (_, i) => 'fac' + String(i + 1).padStart(2, '0')).filter(
  (id) => !counters[id]
);
if (missing.length) console.error('Missing faculties', missing);
if (missing.length || counters.unrendered || counters.highlightErrors || counters.invalidDefault)
  process.exitCode = 1;
