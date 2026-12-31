// Local coordination only. Run from the repository root with Node.js.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';

const dir = 'docs/handoffs';
const usage = 'node scripts/agent_sync.mjs [status [paths...] | start <agent> <topic-slug> <paths...> | check]';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

function cleanPath(input) {
  const path = posix.normalize(input.trim().replaceAll('\\', '/')).replace(/\/$/, '');
  if (!path || path === '.' || path === '..' || path.startsWith('../') ||
      path.startsWith('/') || /[:,*?\r\n]/.test(path)) {
    throw new Error('Use literal repository-relative files or directories: ' + input);
  }
  return path;
}

function readNote(file) {
  if (!/^\d{4}-\d{2}-\d{2}-\d{6}-[a-z0-9]+(?:-[a-z0-9]+)+\.md$/.test(file)) {
    throw new Error('Expected YYYY-MM-DD-HHMMSS-agent-topic.md: ' + file);
  }
  const lines = readFileSync(dir + '/' + file, 'utf8').split(/\r?\n/);
  function field(key) {
    const prefix = '- ' + key + ':';
    const matches = lines.filter(line => line.startsWith(prefix));
    const value = matches[0]?.slice(prefix.length).trim();
    if (matches.length !== 1 || !value) throw new Error(file + ': expected one ' + key + ' line');
    return value;
  }
  const status = field('Status');
  if (!['active', 'blocked', 'done'].includes(status)) throw new Error(file + ': unknown status ' + status);
  const paths = field('Paths').split(',').map(p => cleanPath(p.trim()));
  field('Agent');
  field('Base');
  const result = field('Result');
  const checks = field('Checks');
  const next = field('Next');
  if (status !== 'active' && [result, checks, next].includes('Pending')) {
    throw new Error(file + ': complete Result, Checks and Next');
  }
  return { file, status, paths, next };
}

function overlaps(a, b) {
  return a.some(x => b.some(y => x === y || x.startsWith(y + '/') || y.startsWith(x + '/')));
}

function main([command = 'status', ...args]) {
  if (!['status', 'start', 'check'].includes(command) || (command === 'check' && args.length)) {
    throw new Error(usage);
  }
  const start = command === 'start';
  const [agent, topic] = args;
  const paths = args.slice(start ? 2 : 0).map(cleanPath);
  if (start && (!paths.length || ![agent, topic].every(s => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)))) {
    throw new Error(usage + '\nUse lowercase slugs for agent and topic.');
  }

  // A partial edit in another record must not hide valid records.
  const records = [];
  for (const file of readdirSync(dir).sort().reverse()) {
    if (!file.endsWith('.md') || file === 'README.md') continue;
    try {
      records.push(readNote(file));
    } catch (error) {
      console.error(error.message);
      if (command === 'check') process.exitCode = 1;
    }
  }
  if (command === 'check') {
    console.log('Valid handoffs:', records.length);
    return;
  }
  const open = records.filter(r => r.status !== 'done');
  console.log('Open in this checkout:', open.length);
  for (const note of open) {
    const targets = paths.length ? paths : open.filter(other => other !== note).flatMap(other => other.paths);
    const warning = overlaps(note.paths, targets) ? 'OVERLAP ' : '';
    console.log(warning + note.status, note.file, note.paths.join(', '), '→', note.next);
  }
  if (!start) {
    console.log('Recent completed work by start date:');
    for (const note of records.filter(r => r.status === 'done' &&
      (!paths.length || overlaps(r.paths, paths))).slice(0, 5)) console.log(note.file);
    return;
  }

  const stamp = new Date().toISOString().slice(0, 19).replace('T', '-').replaceAll(':', '');
  const file = dir + '/' + stamp + '-' + agent + '-' + topic + '.md';
  const branch = git('branch', '--show-current') || 'detached';
  const base = git('rev-parse', '--short', 'HEAD');
  const lines = [
    '# ' + topic.replaceAll('-', ' '), '',
    '- Status: active',
    '- Agent: ' + agent,
    '- Base: ' + branch + ' @ ' + base,
    '- Paths: ' + paths.join(', '),
    '- Result: Pending',
    '- Checks: Pending',
    '- Next: Pending', '',
  ];
  writeFileSync(file, lines.join('\n'), { flag: 'wx' });
  console.log('Created', file);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
