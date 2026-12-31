// Read-only. Compare the explicit backend suite lists against test files on disk.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative, sep } from 'node:path';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const { scripts } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const disk = new Set();
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules') walk(path);
    if (entry.isFile() && /\.test\.tsx?$/.test(entry.name)) disk.add(relative(root, path).split(sep).join('/'));
  }
}
walk(join(root, 'backend'));
const listed = new Set();
for (const suite of ['test:backend', 'test:backend:pg']) {
  const paths = scripts[suite]?.match(/backend\/[\w./-]+\.test\.tsx?\b/g);
  if (!paths) throw new Error('Review suite definition before counting files: ' + suite);
  console.log(suite, paths.length, 'explicit test files');
  for (const path of paths) {
    listed.add(path);
    if (!disk.has(path)) {
      console.error('Missing test file:', path);
      process.exitCode = 1;
    }
  }
}
const extra = [...disk].filter(path => !listed.has(path)).sort();
console.log('Outside both explicit lists:', extra.length);
for (const path of extra) console.log(path);
