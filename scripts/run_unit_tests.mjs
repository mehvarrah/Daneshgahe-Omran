import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');

function collectTestFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectTestFiles(fullPath, out);
    } else if (/\.test\.tsx?$/.test(entry.name)) {
      out.push(path.relative(ROOT, fullPath));
    }
  }
  return out;
}

const testFiles = collectTestFiles(SRC_DIR).sort();
if (testFiles.length === 0) {
  console.error('No *.test.ts or *.test.tsx files found under src/.');
  process.exit(1);
}

const localTsxBin = path.join(
  ROOT,
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'tsx.cmd' : 'tsx'
);

const command = fs.existsSync(localTsxBin)
  ? localTsxBin
  : process.platform === 'win32'
    ? 'npx.cmd'
    : 'npx';

const args = fs.existsSync(localTsxBin)
  ? ['--test', ...testFiles]
  : ['--yes', 'tsx', '--test', ...testFiles];

const result = spawnSync(command, args, {
  cwd: ROOT,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

process.exit(result.status ?? 1);
