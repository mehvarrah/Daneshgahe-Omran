import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./agent_sync.mjs', import.meta.url));

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'omran-handoffs-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const records = join(cwd, 'docs/handoffs');
  mkdirSync(records, { recursive: true });
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });
  const note = (agent, status, paths) => {
    const file = join(records, '2026-01-01-090000-' + agent + '-sample.md');
    writeFileSync(file, [
      '- Status: ' + status, '- Agent: ' + agent, '- Base: main @ abc1234', '- Paths: ' + paths,
      '- Result: Reproduced', '- Checks: Unit', '- Next: Test mobile',
    ].join('\n'));
    return file;
  };
  return { cwd, records, run, note };
}

test('separate task records capture Git baseline and preserve earlier work', t => {
  const { cwd, records, run } = fixture(t);
  for (const args of [['init', '-b', 'main'], ['-c', 'user.name=Test', '-c', 'user.email=test@example.org',
    '-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '-m', 'fixture']]) {
    const git = spawnSync('git', args, { cwd, encoding: 'utf8' });
    assert.equal(git.status, 0, git.stderr);
  }
  const first = run('start', 'codex', 'test-lesson', 'src/lib');
  assert.equal(first.status, 0, first.stderr);
  const file = join(records, readdirSync(records)[0]);
  const before = readFileSync(file, 'utf8');
  assert.match(before, /- Base: main @ [a-f0-9]+/);
  const second = run('start', 'gemini', 'second', 'src/lib/routing');
  assert.match(second.stdout, /OVERLAP active/);
  assert.equal(readdirSync(records).length, 2);
  assert.equal(readFileSync(file, 'utf8'), before);
  assert.equal(run('check').status, 0);
});

test('flags parent and child paths, ignores similar prefixes and completed records', t => {
  const { note, run } = fixture(t);
  note('one', 'blocked', 'src/lib, docs/file.md');
  note('two', 'done', 'src/lib/old');
  assert.match(run('status', './src/lib/routing/').stdout, /OVERLAP blocked/);
  assert.match(run('status', 'docs').stdout, /OVERLAP blocked/);
  assert.doesNotMatch(run('status', 'src/library').stdout, /OVERLAP|two-sample/);
  note('three', 'active', 'src/lib/routing');
  assert.equal(run().stdout.match(/OVERLAP/g).length, 2);
});

test('validation reports unfinished handoffs without hiding other tasks', t => {
  const { note, run } = fixture(t);
  const file = note('one', 'done', 'docs');
  note('two', 'active', 'src');
  writeFileSync(file, readFileSync(file, 'utf8').replace('Test mobile', 'Pending'));
  assert.equal(run('check').status, 1);
  assert.match(run().stdout, /two-sample/);
  assert.equal(run('start', 'codex', 'bad', '../outside').status, 1);
});
