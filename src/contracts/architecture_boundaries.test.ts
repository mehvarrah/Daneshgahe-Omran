import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');
const IMPORT_RE = /(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;

function walkCode(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkCode(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

function resolveImport(fromFile: string, spec: string): string | null {
  let base: string;
  if (spec.startsWith('@/')) {
    base = path.join(SRC_DIR, spec.slice(2));
  } else if (spec.startsWith('.')) {
    base = path.resolve(path.dirname(fromFile), spec);
  } else {
    return null;
  }

  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.mjs`,
    `${base}.json`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
  ]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return path.relative(ROOT, candidate).replace(/\\/g, '/');
    }
  }
  return null;
}

function buildImportGraph(): Map<string, string[]> {
  const graph = new Map<string, string[]>();
  for (const absFile of walkCode(SRC_DIR)) {
    const relFile = path.relative(ROOT, absFile).replace(/\\/g, '/');
    const content = fs.readFileSync(absFile, 'utf8');
    const deps: string[] = [];
    IMPORT_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = IMPORT_RE.exec(content)) !== null) {
      const target = resolveImport(absFile, m[1]);
      if (target && target.startsWith('src/')) {
        deps.push(target);
      }
    }
    graph.set(relFile, deps);
  }
  return graph;
}

test('Architecture Guard: src/ contains zero circular dependencies', () => {
  const graph = buildImportGraph();
  const visited = new Set<string>();
  const stack = new Set<string>();
  const cycles: string[] = [];

  function dfs(node: string, trail: string[]) {
    visited.add(node);
    stack.add(node);
    for (const next of graph.get(node) ?? []) {
      if (!visited.has(next)) {
        dfs(next, [...trail, next]);
      } else if (stack.has(next)) {
        const startIdx = trail.indexOf(next);
        cycles.push([...trail.slice(startIdx), next].join(' -> '));
      }
    }
    stack.delete(node);
  }

  for (const node of graph.keys()) {
    if (!visited.has(node)) dfs(node, [node]);
  }

  assert.deepEqual(cycles, [], `Circular dependencies detected:\n${cycles.join('\n')}`);
});

test('Architecture Guard: layer dependency directions are strictly respected (contracts, data, lib)', () => {
  const graph = buildImportGraph();
  const violations: string[] = [];

  for (const [srcFile, deps] of graph.entries()) {
    if (srcFile.endsWith('.test.ts') || srcFile.endsWith('.test.tsx')) continue;

    for (const target of deps) {
      if (srcFile.startsWith('src/contracts/') && !target.startsWith('src/contracts/')) {
        violations.push(`contracts must stay leaf-only: ${srcFile} -> ${target}`);
      }
      if (
        srcFile.startsWith('src/platform/') &&
        (target.startsWith('src/app/') ||
          target.startsWith('src/components/') ||
          target.startsWith('src/data/') ||
          target.startsWith('src/lib/'))
      ) {
        violations.push(`platform must not import app, components, data, or lib: ${srcFile} -> ${target}`);
      }
      if (
        srcFile.startsWith('src/lib/') &&
        (target.startsWith('src/components/') || target.startsWith('src/app/'))
      ) {
        violations.push(`lib must not import components or app: ${srcFile} -> ${target}`);
      }
      if (
        srcFile.startsWith('src/data/') &&
        (target.startsWith('src/components/') ||
          target.startsWith('src/lib/') ||
          target.startsWith('src/app/'))
      ) {
        violations.push(`data must not import components, lib, or app: ${srcFile} -> ${target}`);
      }
      if (srcFile.startsWith('src/components/') && target.startsWith('src/app/')) {
        violations.push(`components must not import app shell: ${srcFile} -> ${target}`);
      }
    }
  }

  assert.deepEqual(violations, [], `Layer violations detected:\n${violations.join('\n')}`);
});

test('Architecture Guard: no orphan src/utils catch-all directory exists', () => {
  assert.equal(
    fs.existsSync(path.join(SRC_DIR, 'utils')),
    false,
    'src/utils must not be reintroduced; place domain logic in src/lib and runtime utilities in src/platform'
  );
});

test('Architecture Guard: faculty-scoped data files live under src/data/faculties/facXX/, not flat in src/data/', () => {
  const dataDir = path.join(SRC_DIR, 'data');
  const rootFiles = fs
    .readdirSync(dataDir, { withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => e.name);

  const misplaced = rootFiles.filter((name) => /^(fac\d{2}_|chopra_)/.test(name));
  assert.deepEqual(
    misplaced,
    [],
    `Faculty-specific data files must live in src/data/faculties/facXX/, found flat in src/data/: ${misplaced.join(', ')}`
  );

  const facultiesDir = path.join(dataDir, 'faculties');
  assert.equal(fs.existsSync(facultiesDir), true, 'src/data/faculties/ directory must exist');
  for (let i = 1; i <= 13; i++) {
    const code = `fac${String(i).padStart(2, '0')}`;
    const folder = path.join(facultiesDir, code);
    assert.equal(fs.existsSync(folder), true, `Missing faculty data directory: src/data/faculties/${code}`);
  }
});

test('Architecture Guard: domain engines live inside src/lib/<domain>/ subdirectories, not flat in src/lib/', () => {
  const libDir = path.join(SRC_DIR, 'lib');
  const rootFiles = fs
    .readdirSync(libDir, { withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => e.name);

  const misplaced = rootFiles.filter((name) =>
    /^(chopra_|steel_|concrete_|english_|fac10_|math_|fluid_|frame2d_)/.test(name)
  );
  assert.deepEqual(
    misplaced,
    [],
    `Domain engine files must live in src/lib/<domain>/, found flat in src/lib/: ${misplaced.join(', ')}`
  );

  for (const domain of [
    'chopra',
    'civil_calculators',
    'concrete',
    'construction',
    'english',
    'fluids',
    'formula_intelligence',
    'math',
    'mechanics',
    'steel',
    'steel_connections_3d',
    'structural',
  ]) {
    assert.equal(
      fs.existsSync(path.join(libDir, domain)),
      true,
      `Missing expected domain directory: src/lib/${domain}`
    );
  }
});


